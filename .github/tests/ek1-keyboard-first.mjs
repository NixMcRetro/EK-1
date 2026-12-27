/* SPDX-License-Identifier: GPL-3.0-or-later */
import assert from 'node:assert/strict';
import {recoverIfVisible} from './ek1-audio-recovery.mjs';
import {chromium,firefox,webkit} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdirSync,readFileSync} from 'node:fs';
import {testSoundFont} from './ek1-sf2-fixture.mjs';
import '../../midi.js';
mkdirSync('artifacts',{recursive:true});
const bytes=Buffer.from(EK1MIDI.encodeTake(Array.from({length:24},(_,i)=>({midi:60+i%4,t:i*.6,length:.5,tone:0}))));
for(const [name,type] of Object.entries({chromium,firefox,webkit})){
 const browser=await type.launch({headless:true,...(name==='chromium'?{args:['--autoplay-policy=no-user-gesture-required']}:name==='firefox'?{firefoxUserPrefs:{'media.autoplay.default':0,'media.autoplay.blocking_policy':0}}:{})});
 try{
  for(const width of [1280,390]){
   const page=await browser.newPage({viewport:{width,height:900},colorScheme:width===390?'dark':'light',acceptDownloads:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(pathToFileURL(resolve('index.html')).href);
   const checkLayout=async()=>{
    const dimensions=await page.evaluate(()=>{const el=document.querySelector('.faceplate'),r=el.getBoundingClientRect();return {page:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth,face:el.clientWidth,scroll:el.scrollWidth,outside:[...el.querySelectorAll('*')].filter(x=>{const b=x.getBoundingClientRect();return b.width&&b.right>r.right+2;}).map(x=>x.id||x.className||x.tagName).slice(0,15)};});
    assert(dimensions.page<=dimensions.viewport+2,'page overflow '+name+' '+width+' '+JSON.stringify(dimensions));
    assert(dimensions.scroll<=dimensions.face+2,'faceplate overflow '+name+' '+width+' '+JSON.stringify(dimensions));
   };
   const screenshot=async state=>{await page.screenshot({path:'artifacts/phase12-'+name+'-'+width+'-'+state+'.png',fullPage:true});await checkLayout();};
   assert.equal(await page.locator('.utility-panel[open]').count(),0);
   for(const id of ['openBank','openMidi','playMidi','record','exportTake']){assert.equal(await page.locator('.instrument #'+id).count(),1);assert(await page.locator('#'+id).isVisible());}
   assert.equal(await page.locator('#melodyOff').innerText(),'MELODY ON');
   await page.locator('#melodyOff').click();assert.equal(await page.locator('#melodyOff').innerText(),'MELODY OFF');assert(await page.evaluate(()=>EK1.state.melodyOff));
   await page.locator('#melodyOff').click();assert.equal(await page.locator('#melodyOff').innerText(),'MELODY ON');assert(!(await page.evaluate(()=>EK1.state.melodyOff)));
   await screenshot('idle');
   async function choose(button,file){const chooser=page.waitForEvent('filechooser');await page.locator(button).click();await (await chooser).setFiles(file);}
   const bank=async()=>{await choose('#openBank',{name:'Custom-SoundFont-with-a-very-long-name-for-the-performance-surface.sf2',mimeType:'application/octet-stream',buffer:testSoundFont()});await page.waitForFunction(()=>EK1.state.soundfont&&!EK1.state.bankLoading);assert.equal(await page.evaluate(()=>EK1.state.engine),'soundfont');};
   const midi=async()=>{await choose('#openMidi',{name:'Imported-MIDI-with-a-very-long-filename-for-playing-along.mid',mimeType:'audio/midi',buffer:bytes});await page.waitForFunction(()=>EK1.state.midiNotes===24);};
   if(width===1280){await bank();await midi();}else{await midi();await bank();}
   assert.match(await page.locator('#bankStatus').innerText(),/Custom-SoundFont/);assert.match(await page.locator('#midiStatus').innerText(),/Imported-MIDI/);
   await page.locator('#playMidi').click();await page.waitForFunction(()=>EK1.state.transport==='midi');
  assert(await page.evaluate(()=>document.activeElement!==document.querySelector('.keyboard-scroll')));
   assert.equal(await page.locator('#playMidi').innerText(),'STOP MIDI');
   // A transport flag alone is not evidence of audible playback. Require actual
   // score advancement and analyser output before capturing the playing state.
   const recovery=page.locator('#audioRecovery');
   await recoverIfVisible(recovery);
   await page.waitForFunction(()=>EK1.state.midiPosition>.15&&EK1.outputRms()>.0001,null,{timeout:15000});
   await recovery.waitFor({state:'hidden'});
   await page.waitForFunction(()=>document.querySelector('#displayMain').textContent.startsWith('Imported-MIDI'));
   const before=await page.evaluate(()=>EK1.state.audioTime);
   await page.waitForFunction(t=>EK1.state.audioTime>t+.05,before);
   await page.locator('.keyboard-scroll').focus();
   await page.keyboard.down('q');await page.waitForFunction(()=>document.querySelector('[data-midi="72"]').classList.contains('pressed'));await page.keyboard.up('q');
   assert.equal(await page.evaluate(()=>EK1.state.engine),'soundfont');assert.equal(await page.evaluate(()=>EK1.state.transport),'midi');
   await screenshot('playing');
   await page.locator('#pause').click();await page.waitForFunction(()=>EK1.state.paused&&document.querySelector('#displaySub').textContent.startsWith('PAUSED'));await screenshot('paused');
   await page.locator('#playMidi').click();assert.equal(await page.evaluate(()=>EK1.state.transport),'stopped');
   await page.locator('[data-panel="midi-options"] > summary').click();
   assert(await page.locator('#midiOverride').isVisible());assert(await page.locator('#midiLegend').isVisible());
   const downloaded=page.waitForEvent('download');await page.locator('#saveMidi').click();assert.deepEqual(readFileSync(await (await downloaded).path()),bytes);
   await page.locator('[data-panel="sound-options"] > summary').click();assert(await page.locator('#closeBank').isVisible());assert(await page.locator('#effect-reverb').isVisible());
   await page.locator('[data-panel="song-builder"] > summary').click();await page.locator('[data-panel="notes"] > summary').click();assert(await page.locator('#composeRows').isVisible());await checkLayout();
   await page.locator('[data-panel="playing-help"] > summary').click();assert(await page.locator('.play-hint').isVisible());
   assert.deepEqual(errors,[]);await page.close();
   console.log('PASS',name,width,'keyboard-first layout, file chooser both orders, melody toggle, play along, pause, original MIDI copy and advanced tools');
  }
 }finally{await browser.close();}
}
