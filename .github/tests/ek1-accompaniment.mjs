/* SPDX-License-Identifier: GPL-3.0-or-later */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {testSoundFont} from './ek1-sf2-fixture.mjs';
const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
let phase='initialisation', readings=[];
try{
 // Observe the real application audio context without resuming it or altering its output.
 await page.addInitScript(()=>{
   const Audio=window.AudioContext||window.webkitAudioContext;
   const createAnalyser=Audio.prototype.createAnalyser;
   Audio.prototype.createAnalyser=function(...args){window.__ek1TestAudioContext=this;return createAnalyser.apply(this,args);};
 });
 await page.goto(pathToFileURL(resolve('index.html')).href);
 assert.equal(await page.locator('#backingVolume').inputValue(),'100');
 assert.equal(await page.evaluate(()=>EK1Levels.SAMPLE_GAIN),1);
 async function waitAudio(seconds){
   const before=await page.evaluate(()=>EK1.state.audioTime);
   await page.waitForFunction(t=>window.__ek1TestAudioContext?.state==='running'&&EK1.state.audioTime>=t,before+seconds,{timeout:10000,polling:20});
 }
 async function level(label){
   phase=label;readings=[];
   let sum=0,peak=0;
   // Measure 24 distinct audio-clock intervals, not 24 wall-clock delays.
   // No signal-dependent retries: silence still fails the original assertions.
   for(let i=0;i<24;i++){
     await waitAudio(.05);
     const a=await page.evaluate(()=>({time:EK1.state.audioTime,rms:EK1.outputRms(),peak:EK1.outputPeak()}));
     readings.push(a);sum+=a.rms**2;peak=Math.max(peak,a.peak);
     assert(peak<=.3502,'default output ceiling '+peak);
   }
   return {rms:Math.sqrt(sum/24),peak};
 }
 async function setBacking(v){await page.locator('#backingVolume').evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event('input',{bubbles:true}));},v);}
 for(const sampled of [false,true]){
   if(sampled){await page.locator('#bankFile').setInputFiles({name:'fixture.sf2',mimeType:'application/octet-stream',buffer:testSoundFont()});await page.waitForFunction(()=>EK1.state.soundfont&&!EK1.state.bankLoading);}
   await setBacking(80);
   const engine=sampled?'SoundFont':'Classic';
   phase=engine+' rhythm readiness';readings=[];
   await page.locator('#startRhythm').click();
   await page.waitForFunction(e=>EK1.state.transport==='rhythm'&&EK1.state.accompanimentEngine===e&&!EK1.state.paused,sampled?'soundfont':'classic',{timeout:10000});
   await waitAudio(.05);
   await page.locator('#accomp').click();
   await page.waitForFunction(()=>EK1.state.autoChord,null,{timeout:10000});
   await page.locator('.keyboard-scroll').focus();
   await page.keyboard.press('[');
   await page.waitForFunction(()=>EK1.state.keyboardOctave===-1,null,{timeout:10000});
   await page.keyboard.down('v');
   await page.waitForFunction(()=>document.querySelector('#displayMain').textContent.startsWith('AUTO CHORD ')&&document.querySelector('#displaySub').textContent==='PLAY HIGHER KEYS FOR THE MELODY',null,{timeout:10000});
   await waitAudio(.22);
   await page.keyboard.up('v');await page.keyboard.press(']');
   await page.waitForFunction(()=>EK1.state.keyboardOctave===0,null,{timeout:10000});
   if(sampled)await page.waitForFunction(()=>EK1.state.sampleChordKeys>0&&EK1.state.sampleBassKeys>0,null,{timeout:10000});
   const normal=await level(engine+' normal accompaniment');assert(normal.rms>.0001);
   await setBacking(0);await waitAudio(.65);const muted=await level(engine+' muted backing');assert(muted.rms<normal.rms*.12,'backing mute '+JSON.stringify({normal,muted}));
   await page.locator('.keyboard-scroll').focus();await page.keyboard.down('q');const live=await level(engine+' live melody');await page.keyboard.up('q');assert(live.rms>.0001,'melody unaffected by backing mute');
   await setBacking(80);await page.locator('#pause').click();await page.waitForFunction(()=>EK1.state.paused);await page.locator('#pause').click();await page.waitForFunction(()=>!EK1.state.paused);
   await page.locator('#stop').click();await page.waitForFunction(()=>EK1.state.sampleKeys===0&&EK1.state.transport==='stopped');
   await page.locator('#accomp').click();
   await page.locator('#tone').selectOption(sampled?'sf-0':'0');
   await page.locator('#playDemo').click();
   await page.waitForFunction(()=>EK1.state.transport==='demo'&&!EK1.state.paused,null,{timeout:10000});
   const demo=await level(engine+' demo');assert(demo.rms>.0001);
   await page.locator('#melodyOff').click();await setBacking(0);await waitAudio(.7);const quiet=await level(engine+' muted demo');assert(quiet.rms<demo.rms*.12,'demo backing mute '+JSON.stringify({demo,quiet}));
   await page.locator('#stop').click();await page.locator('#melodyOff').click();
   console.log(sampled?'SoundFont':'Classic',JSON.stringify({normal,muted,live,demo,quiet}));
 }
 assert.deepEqual(errors,[]);
}catch(error){
 const diagnostic=await page.evaluate(()=>({
   contextState:window.__ek1TestAudioContext?.state??null,
   state:window.EK1?.state??null,
   displayMain:document.querySelector('#displayMain')?.textContent,
   displaySub:document.querySelector('#displaySub')?.textContent,
   visibility:document.visibilityState,
   focused:document.activeElement?.id
 })).catch(e=>({diagnosticError:String(e)}));
 console.error('Accompaniment failure',JSON.stringify({phase,readings,diagnostic,errors}));
 throw error;
}finally{await browser.close();}
