/* SPDX-License-Identifier: GPL-3.0-or-later */
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import '../../midi.js';

// Estimate the same FFT-bin peak from one complete, unsmoothed output
// frame. The Hann window reduces edge leakage; search every non-DC bin,
// not a target-frequency band. No retries or pitch-dependent sample selection.
function peakPitch(samples,sampleRate){
 const n=samples.length,windowed=samples.map((v,i)=>v*(.5-.5*Math.cos(2*Math.PI*i/(n-1))));
 let peak=1,maxPower=-Infinity;
 for(let k=1;k<n/2;k++){
  const angle=2*Math.PI*k/n,c=Math.cos(angle),s=Math.sin(angle);
  let cos=1,sin=0,re=0,im=0;
  for(const v of windowed){
   re+=v*cos;im+=v*sin;
   const nextCos=cos*c-sin*s;sin=sin*c+cos*s;cos=nextCos;
  }
  const power=re*re+im*im;
  if(power>maxPower){peak=k;maxPower=power;}
 }
 return peak*sampleRate/n;
}
// Guard the measurement itself against a change that accepts the observed
// out-of-tolerance bin or picks the expected pitch regardless of the signal.
for(const rate of [44100,48000]){
 const tone=f=>Array.from({length:2048},(_,i)=>.1*Math.sin(2*Math.PI*f*i/rate));
 assert(Math.abs(peakPitch(tone(440),rate)-440)<30,'440 Hz fixture');
 assert(Math.abs(peakPitch(tone(400),rate)-440)>=30,'400 Hz fixture must fail pitch tolerance');
}

// Instrument the native Web Audio calls, without modifying app code or
// substituting a fake clock. Measure real audio-clock onset/release requests
// and confirm the actual analyser output contains the expected fundamental.
for(const [name,type] of Object.entries({chromium,webkit})){
 const browser=await type.launch({headless:true,...(name==='chromium'?{args:['--autoplay-policy=no-user-gesture-required']}: {})});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const Audio=window.AudioContext||window.webkitAudioContext;
   const starts=[],stops=[];let meter;
   const createOsc=Audio.prototype.createOscillator,createAnalyser=Audio.prototype.createAnalyser;
   Audio.prototype.createOscillator=function(){
    const osc=createOsc.call(this),id=starts.length;
    let frequency;const set=osc.frequency.setValueAtTime.bind(osc.frequency);
    osc.frequency.setValueAtTime=(value,time)=>{frequency=value;return set(value,time);};
    const start=osc.start.bind(osc),stop=osc.stop.bind(osc);
    let entry;
    osc.start=(at=0)=>{entry={id,at,frequency:frequency??osc.frequency.value,scheduledFrequency:frequency!==undefined};starts.push(entry);return start(at);};
    osc.stop=(at=0)=>{stops.push({...entry,stop:at});return stop(at);};
    return osc;
   };
   Audio.prototype.createAnalyser=function(){const a=createAnalyser.call(this);if(!meter)meter=a;return a;};
   window.__timing={starts,stops,clear(){starts.length=stops.length=0;},sample(){
    if(!meter||meter.context.state!=='running')return false;
    // The output stage creates an unscheduled .32 Hz chorus LFO at startup.
    // Anchor to the first explicitly scheduled oscillator, irrespective of pitch.
    const firstNote=starts.find(n=>n.scheduledFrequency);
    if(!firstNote)return false;
    const {currentTime,sampleRate}=meter.context,onset=firstNote.at;
    // A held score note can precede a complete rendered analyser frame.
    // Allow four render quanta for output-stage latency and frame alignment.
    const elapsed=currentTime-onset;
    if(elapsed<(meter.fftSize+512)/sampleRate)return false;
    const samples=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(samples);
    return {samples:Array.from(samples),sampleRate,onset,currentTime,elapsed,scheduledFrequency:firstNote.frequency,
     held:EK1.state.scoreHeld,transport:EK1.state.transport};
   }};
  });
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await page.locator('[data-panel="midi-options"] > summary').click();
  const change=async bpm=>page.locator('#tempo').evaluate((el,bpm)=>{el.value=String(bpm);el.dispatchEvent(new Event('input',{bubbles:true}));},bpm);
  await page.locator('#midiLoop').uncheck();await page.locator('#midiReturn').uncheck();
  // Delay first note so the selected tempo applies before any onset.
  const events=Array.from({length:12},(_,i)=>({midi:69,t:.6+i*.25,length:.12,tone:0}));
  const bytes=EK1MIDI.encodeTake(events);
  await page.locator('#midiFile').setInputFiles({name:'timing.mid',mimeType:'audio/midi',buffer:Buffer.from(bytes)});
  await page.waitForFunction(()=>EK1.state.midiNotes===12);
  const readings=[];
  for(const bpm of [120,180,60]){
   await page.evaluate(()=>__timing.clear());
   await page.locator('#playMidi').click();await page.waitForFunction(()=>EK1.state.transport==='midi');
   await change(bpm);
   // Capture once at a fixed audio-clock readiness boundary, regardless
   // of RMS or pitch. A missed first-note window or silence still fails.
   const handle=await page.waitForFunction(()=>__timing.sample(),null,{timeout:10000,polling:5});
   const {samples,...frame}=await handle.jsonValue();await handle.dispose();
   const rms=Math.sqrt(samples.reduce((sum,n)=>sum+n*n,0)/samples.length);
   const pitch=peakPitch(samples,frame.sampleRate);
   const diagnostic=JSON.stringify({browser:name,bpm,...frame,rms,pitch});
   assert(frame.transport==='midi'&&frame.held===1&&frame.elapsed<.25*120/bpm,'First-note measurement window '+diagnostic);
   assert(rms>.003,'Rendered audio RMS '+diagnostic);
   // FFT resolution remains roughly 22-24 Hz with the 2048-point analyser.
   assert(Math.abs(pitch-440)<30,'Rendered fundamental '+diagnostic);
   await page.waitForFunction(()=>EK1.state.transport==='stopped',null,{timeout:15000});
   const measured=await page.evaluate(()=>({starts:__timing.starts.filter(n=>Math.abs(n.frequency-440)<.01),stops:__timing.stops.filter(n=>Math.abs(n.frequency-440)<.01)}));
   assert.equal(measured.starts.length,12,'no missed or duplicated notes');
   assert.equal(measured.stops.length,12,'one release per note');
   const interval=.25*120/bpm,expectedGate=.12*120/bpm;
   const jitter=Math.max(...measured.starts.map((n,i)=>Math.abs(n.at-measured.starts[0].at-i*interval)));
   // Classic piano release is .25s, plus the .025s oscillator disposal tail.
   const gateError=Math.max(...measured.stops.map((n,i)=>Math.abs(n.stop-measured.starts[i].at-.275-expectedGate)));
   assert(jitter<.045,'onset timing error '+jitter);
   assert(gateError<.045,'gate timing error '+gateError);
   readings.push({bpm,pitchHz:pitch,rms,measurementElapsedMs:frame.elapsed*1000,maxOnsetErrorMs:jitter*1000,maxGateErrorMs:gateError*1000});
  }
  assert.deepEqual(errors,[]);
  console.log('PASS',name,'actual Classic audio pitch and audio-clock scheduling',JSON.stringify(readings));
 }finally{await browser.close();}
}
