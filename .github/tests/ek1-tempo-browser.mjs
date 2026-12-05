/* SPDX-License-Identifier: GPL-3.0-or-later */
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
mkdirSync('artifacts',{recursive:true});
import {chromium,webkit} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {testSoundFont} from './ek1-sf2-fixture.mjs';
import '../../midi.js';
const track=e=>[77,84,114,107,0,0,0,e.length,...e];
const end=[0,255,47,0];
// 120 BPM for two beats, then 60 BPM for three beats; a sustained
// note crosses the tempo change. Second note occupies the final beat.
const bytes=Uint8Array.from([77,84,104,100,0,0,0,6,0,1,0,2,1,224,
 ...track([0,255,81,3,7,161,32,0x87,0x40,255,81,3,15,66,64,...end]),
 ...track([0,0x90,60,100,0x8f,0,0x80,60,0,0,0x90,64,100,0x83,0x60,0x80,64,0,...end])]);
assert.equal(EK1MIDI.parse(bytes).duration,4);
for(const [name,type] of Object.entries({chromium,webkit})){
 const browser=await type.launch({headless:true,...(name==='chromium'?{args:['--autoplay-policy=no-user-gesture-required']}: {})});
 try{
  const page=await browser.newPage({acceptDownloads:true});const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(resolve('index.html')).href);
 await page.locator('[data-panel="sound-options"] > summary').click();
 await page.locator('[data-panel="midi-options"] > summary').click();
  const state=()=>page.evaluate(()=>EK1.state);
  const setTempo=async bpm=>page.locator('#tempo').evaluate((el,bpm)=>{el.value=String(bpm);el.dispatchEvent(new Event('input',{bubbles:true}));},bpm);
  await page.locator('#demoLoop').uncheck();
  for(const mode of ['classic','fm','soundfont']){
   if(mode==='soundfont'){
    await page.locator('#bankFile').setInputFiles({name:'fixture.sf2',mimeType:'application/octet-stream',buffer:testSoundFont()});
    await page.waitForFunction(()=>EK1.state.soundfont&&!EK1.state.bankLoading);
   }
   await page.locator('#tone').selectOption(mode==='classic'?'0':mode==='fm'?'fm-2':'sf-0');
   await page.locator('#playDemo').click();
   await page.waitForFunction(()=>EK1.state.scorePosition>.15&&EK1.state.scoreHeld>0);
   assert.equal(await page.locator('#tempoValue').textContent(),'122 BPM');
   const first=await state();await setTempo(180);
   const changed=await state();assert(Math.abs(changed.tempoRate-180/122)<1e-8);
   assert(changed.scorePosition>=first.scorePosition&&changed.scorePosition-first.scorePosition<.4);
   await page.waitForFunction(p=>EK1.state.scorePosition>p+.5,changed.scorePosition);
   const later=await state();assert(Math.abs((later.scorePosition-changed.scorePosition)/(later.audioTime-changed.audioTime)-180/122)<.05);
   assert.match(await page.locator('#displaySub').textContent(),/180 BPM/);
   await page.locator('#stop').click();
   assert.equal((await state()).scoreHeld,0);
   assert.equal(await page.locator('#tempoValue').textContent(),'116 BPM');
  }
  await page.locator('#midiFile').setInputFiles({name:'long-tempo-map-fixture.mid',mimeType:'audio/midi',buffer:Buffer.from(bytes)});
  await page.waitForFunction(()=>EK1.state.midiNotes===2);
  await page.locator('#midiReturn').uncheck();
  await page.locator('#midiLoop').check();
  for(const mode of ['soundfont','fm','classic']){
   if(mode==='classic'){await page.locator('#closeBank').click();await page.waitForFunction(()=>!EK1.state.soundfont);}
   await page.locator('#tone').selectOption(mode==='soundfont'?'sf-0':mode==='fm'?'fm-2':'0');
   await page.locator('#midiOverride').selectOption('all');
   await page.locator('#playMidi').click();
   await page.waitForFunction(()=>EK1.state.scorePosition>.1&&EK1.state.scoreHeld===1);
   await setTempo(180);
   await page.waitForFunction(()=>EK1.state.scorePosition>=1.05&&EK1.state.scoreHeld===1);
   assert.equal(Math.round((await state()).effectiveBpm),90);
   assert.equal(await page.locator('#displayMain').textContent(),'long-tempo-map-fixture');
   assert.match(await page.locator('#displaySub').textContent(),/90 BPM/);
   if(mode==='soundfont')await page.locator('.display').screenshot({path:'artifacts/ek1-tempo-'+name+'-playing.png'});
   await page.locator('#pause').click();await page.waitForFunction(()=>EK1.state.paused&&document.querySelector('#displaySub').textContent.startsWith('PAUSED - MIDI '));
   assert.equal(await page.locator('#displayMain').textContent(),'long-tempo-map-fixture');
   assert.match(await page.locator('#displaySub').textContent(),/90 BPM/);
   const before=await state();await setTempo(60);
   await page.waitForTimeout(250);const frozen=await state();
   assert.equal(frozen.scorePosition,before.scorePosition);assert.equal(frozen.tempoRate,1);assert.equal(frozen.scoreHeld,1);
   assert.match(await page.locator('#displaySub').textContent(),/60 BPM/);
   if(mode==='soundfont'){
     await page.setViewportSize({width:390,height:900});
     await page.locator('.display').screenshot({path:'artifacts/ek1-tempo-'+name+'-paused-mobile.png'});
     await page.setViewportSize({width:1280,height:900});
   }
   await page.locator('#pause').click();await page.waitForFunction(()=>!EK1.state.paused);
   await page.waitForFunction(()=>EK1.state.scorePosition>3.05&&EK1.state.scoreHeld===1);
   await page.waitForFunction(()=>EK1.state.midiRepeats===1);
   assert.equal(Math.round((await state()).effectiveBpm),120);
   await page.locator('#stop').click();
   assert.equal((await state()).scoreHeld,0);assert.equal((await state()).sampleKeys,0);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS',name,'tempo map, Classic/FM/SoundFont demos and MIDI, continuous rate, held notes, pause, loop, LCD and stop');
 }finally{await browser.close();}
}
