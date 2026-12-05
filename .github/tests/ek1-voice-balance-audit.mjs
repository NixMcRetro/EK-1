/* SPDX-License-Identifier: GPL-3.0-or-later */
// Diagnostic audit, not a normalisation target or a release criterion for musical balance.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {chromium} from 'playwright';
import {testSoundFont} from './ek1-sf2-fixture.mjs';
const browser=await chromium.launch({headless:true});
const rows=[], errors=[];
mkdirSync('artifacts',{recursive:true});
const db=x=>Math.round(2000*Math.log10(Math.max(x,1e-12)))/100;
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await page.waitForFunction(()=>!!window.EK1);
  const unlock=page.locator('#audioRecovery');
  assert(await unlock.isVisible(),'Touch unlock must be visible before activation');
  await page.screenshot({path:'artifacts/ek1-audit-touch-before.png',fullPage:true});
  await unlock.tap();
  await page.waitForFunction(()=>EK1.state.audioTime>0);
  await unlock.waitFor({state:'hidden'});
  await page.screenshot({path:'artifacts/ek1-audit-touch-after.png',fullPage:true});
  const options=await page.locator('#tone option').evaluateAll(els=>els.map(e=>({id:e.value,name:e.textContent.trim()})));
  assert.equal(options.length,20);
  assert.equal(await page.locator('#volume').inputValue(),'50');
  async function measure(id,name,keys,master=50){
    await page.locator('#volume').evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event('input',{bubbles:true}));},master);
    await page.locator('#tone').selectOption(id);
    await page.locator('.keyboard-scroll').focus();
    await page.waitForTimeout(100);
    for(const key of keys)await page.keyboard.down(key);
    let readings;
    try{
      readings=await page.evaluate(async()=>{
        const samples=[];
        for(let i=0;i<12;i++){
          await new Promise(r=>setTimeout(r,50));
          samples.push({rms:EK1.outputRms(),peak:EK1.outputPeak()});
        }
        return samples;
      });
    }finally{for(const key of keys)await page.keyboard.up(key);}
    await page.waitForTimeout(1100);
    const rms=Math.sqrt(readings.reduce((a,b)=>a+b.rms**2,0)/readings.length);
    const peak=Math.max(...readings.map(r=>r.peak));
    const row={id,name,keys,master,rms,peak,rms_dbfs:db(rms),peak_dbfs:db(peak),readings};
    rows.push(row);
    console.log('VOICE_BALANCE',JSON.stringify(row));
    assert(Number.isFinite(rms)&&rms>.0001,'Silent or invalid output: '+name);
    assert(peak<=.35*master/100+.001,'Sample peak ceiling exceeded: '+name);
  }
  for(const {id,name} of options){
    for(const key of ['z','q','u'])await measure(id,name,[key]);
    await measure(id,name,['q','e','t'],100);
  }
  // Three deliberately different input levels of the same original generated fixture,
  // not a claim that this represents the tonal range of real-world SoundFonts.
  for(const scale of [.25,1,2.5]){
    const buffer=Buffer.from(testSoundFont()),offset=buffer.indexOf('smpl');
    assert(offset>=0);
    const length=buffer.readUInt32LE(offset+4);
    assert(length%2===0&&offset+8+length<=buffer.length);
    for(let i=offset+8;i<offset+8+length;i+=2)buffer.writeInt16LE(Math.round(buffer.readInt16LE(i)*scale),i);
    await page.locator('#bankFile').setInputFiles({name:'fixture-'+scale+'.sf2',mimeType:'application/octet-stream',buffer});
    await page.waitForFunction(()=>EK1.state.soundfont&&!EK1.state.bankLoading);
    const id=await page.locator('#tone option').evaluateAll(els=>els.find(e=>e.value.startsWith('sf-'))?.value);
    assert(id,'Loaded SoundFont must provide a tone');
    await measure(id,'Generated SoundFont x'+scale,['q']);
    await measure(id,'Generated SoundFont x'+scale,['q','e','t'],100);
  }
  assert.deepEqual(errors,[]);
  assert.equal(rows.length,86);
}finally{
  writeFileSync('artifacts/ek1-voice-balance.json',JSON.stringify({
    method:'Live output analyser, 12 sampled 50 ms windows per held note/chord; RMS and sample peak proxies, not LUFS or dBTP. Default effects; 50% master single notes; 100% master chord stress. Single browser, one run.',
    keys:{z:53,q:65,u:76},browser:browser.version(),rows,errors},null,2)+'\n');
  await browser.close();
}
