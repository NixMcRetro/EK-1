/* SPDX-License-Identifier: GPL-3.0-or-later */
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {chromium,webkit} from 'playwright';
import {testSoundFont} from './ek1-sf2-fixture.mjs';

for (const [name,type] of Object.entries({chromium,webkit})) {
  const browser=await type.launch();
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:name==='webkit'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      // Linux WebKit's mobile emulation can dispatch touch events without
      // reporting the physical iPhone's maxTouchPoints. Explicitly model it
      // when neither native touch capability signal is exposed.
      if (!navigator.maxTouchPoints && !matchMedia('(any-pointer: coarse)').matches) {
        Object.defineProperty(navigator,'maxTouchPoints',{configurable:true,value:5});
      }
      const Audio=window.AudioContext||window.webkitAudioContext;
      const resume=Audio.prototype.resume;
      const analyser=Audio.prototype.createAnalyser;
      Audio.prototype.createAnalyser=function(...args){window.__audioContext=this;return analyser.apply(this,args);};
      window.__rejectOnce=true;
      Audio.prototype.resume=function(...args){
        window.__audioContext=this;
        if(window.__rejectOnce){window.__rejectOnce=false;return Promise.reject(new DOMException('Blocked','NotAllowedError'));}
        return resume.apply(this,args);
      };
    });
    await page.goto(pathToFileURL(resolve('index.html')).href);
    await page.waitForFunction(()=>!!window.EK1);
    const unlock=page.locator('#audioRecovery');
    assert.equal(await unlock.isVisible(),true,name+': touch devices must offer Enable Audio before the first gesture');
    const keysTop = () => page.locator('#keys').evaluate(el=>el.getBoundingClientRect().top+window.scrollY);
    const initialTop = await keysTop();
    const target = await unlock.boundingBox();
    assert.ok(target.width>=44 && target.height>=44, 'Touch target size');
    await unlock.tap();
    await page.waitForFunction(()=>!!window.__audioContext);
    // The first real context may already be running on permissive desktop builds.
    // Explicitly suspend it below to verify deterministic blocked recovery.
    await page.evaluate(async()=>{await window.__audioContext.suspend();window.__rejectOnce=true;});
    await unlock.waitFor({state:'visible'});
    await unlock.tap();
    await page.waitForFunction(()=>document.querySelector('#displayMain').textContent==='AUDIO BLOCKED');
    await unlock.tap();
    await page.waitForFunction(()=>window.__audioContext.state==='running');
    await unlock.waitFor({state:'hidden'});
    assert.ok(Math.abs(await keysTop()-initialTop)<=1, 'Enabling audio keeps keys in place');
    const before=await page.evaluate(()=>EK1.state.audioTime);
    await page.waitForFunction(t=>EK1.state.audioTime>t+.05,before);
    // Each actual engine must advance the audio clock and produce non-zero output.
    const checkDemo=async(engine)=>{
      await page.locator('#playDemo').tap();
      await page.waitForFunction(e=>EK1.state.transport==='demo'&&EK1.state.demoLeadEngine===e,engine);
      await page.waitForFunction(()=>EK1.outputRms()>.0001,null,{timeout:12000});
      await page.locator('#stop').tap();
    };
    await page.locator('#tone').selectOption('0');
    await checkDemo('classic');
    await page.locator('#tone').selectOption('fm-2');
    await checkDemo('fm');
    await page.locator('#bankFile').setInputFiles({name:'fixture.sf2',mimeType:'application/octet-stream',buffer:testSoundFont()});
    await page.waitForFunction(()=>EK1.state.soundfont&&!EK1.state.bankLoading,null,{timeout:30000});
    await checkDemo('soundfont');
    await page.locator('#playDemo').tap();
    await page.locator('#pause').tap();
    await page.waitForFunction(()=>EK1.state.paused);
    assert.equal(await unlock.isVisible(),false,'Intentional pause must not show interruption recovery');
    await page.locator('#stop').tap();
    assert.deepEqual(errors,[]);
    console.log('PASS '+name+' touch audio unlock, blocked resume, live Classic/FM/SoundFont and intentional pause');
  }finally{await browser.close();}
}
