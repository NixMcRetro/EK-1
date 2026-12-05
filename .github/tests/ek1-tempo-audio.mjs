/* SPDX-License-Identifier: GPL-3.0-or-later */
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import '../../midi.js';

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
    osc.start=(at=0)=>{entry={id,at,frequency:frequency??osc.frequency.value};starts.push(entry);return start(at);};
    osc.stop=(at=0)=>{stops.push({...entry,stop:at});return stop(at);};
    return osc;
   };
   Audio.prototype.createAnalyser=function(){const a=createAnalyser.call(this);if(!meter)meter=a;return a;};
   window.__timing={starts,stops,clear(){starts.length=stops.length=0;},pitch(){
    if(!meter)return 0;
    const bins=new Float32Array(meter.frequencyBinCount);meter.getFloatFrequencyData(bins);
    let peak=1;for(let i=2;i<bins.length;i++)if(bins[i]>bins[peak])peak=i;
    return peak*meter.context.sampleRate/meter.fftSize;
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
   await page.waitForFunction(()=>EK1.outputRms()>.003&&EK1.state.scoreHeld===1);
   const pitch=await page.evaluate(()=>__timing.pitch());
   // FFT resolution is roughly 22-24 Hz with the instrument's 2048-point analyser.
   assert(Math.abs(pitch-440)<30,'Rendered fundamental '+pitch);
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
   readings.push({bpm,pitchHz:pitch,maxOnsetErrorMs:jitter*1000,maxGateErrorMs:gateError*1000});
  }
  assert.deepEqual(errors,[]);
  console.log('PASS',name,'actual Classic audio pitch and audio-clock scheduling',JSON.stringify(readings));
 }finally{await browser.close();}
}
