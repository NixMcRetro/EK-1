/* SPDX-License-Identifier: GPL-3.0-or-later */
import assert from 'node:assert/strict';
import {chromium,firefox,webkit} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const url=pathToFileURL(resolve('index.html')).href;
const key='ek1.ui.preferences.v1';
for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
 const browser=await engine.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900},colorScheme:'light'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);assert.equal(await page.locator('.utility-panel[open]').count(),0);
  assert.equal(await page.locator('#themePreference,.appearance-control').count(),0);
  assert.equal(await page.locator('#instrumentTitle').innerText(),'Electronic Keyboard EK-1');
  assert.equal(await page.locator('.demo-group .select-wrap > span').count(),0);
  const initial=await page.locator('.key.white').first().evaluate(el=>getComputedStyle(el).backgroundImage);
  for(const colorScheme of ['light','dark','light']){
    await page.emulateMedia({colorScheme});
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(32, 38, 35)');
    assert.equal(await page.locator('.key.white').first().evaluate(el=>getComputedStyle(el).backgroundImage),initial);
  }
  await page.locator('[data-panel="song-builder"] > summary').click();
  await page.locator('[data-panel="sound-options"] > summary').click();
  await page.locator('[data-panel="mixer"] > summary').click();
  await page.locator('[data-panel="sound-options"] > summary').click();
  await page.locator('[data-panel="song-builder"] > summary').click();
  const available=await page.evaluate(k=>{try{localStorage.setItem(k+'.probe','1');localStorage.removeItem(k+'.probe');return true;}catch{return false;}},key);
  if(available){
    await page.waitForFunction(k=>{try{const v=JSON.parse(localStorage.getItem(k));return !('theme' in v)&&v.panels.mixer===true&&v.panels['sound-options']===false&&v.panels['song-builder']===false;}catch{return false;}},key);
    // Existing installs can still have a light theme in storage.
    await page.evaluate(k=>localStorage.setItem(k, JSON.stringify({...JSON.parse(localStorage.getItem(k)), theme:'light'})), key);
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    assert.equal(await page.locator('details[data-panel="song-builder"]').getAttribute('open'),null);
    assert.equal(await page.locator('details[data-panel="sound-options"]').getAttribute('open'),null);
    await page.locator('[data-panel="song-builder"] > summary').click();
    assert(await page.locator('#composeTracks').isVisible());
    assert(!(await page.locator('#composeRows').isVisible()));
    await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({panels:{
      'song-builder':true,mixer:true,notes:true,'project-audio':true
    }})),key);
    await page.reload();
    assert(await page.locator('#composePlay').isVisible());
    assert.equal(await page.locator('.song-builder details[open]').count(),0);
  }else console.log(name,'file storage unavailable; persistence skipped');
  for(const width of [1280,768,390,320]){
    await page.setViewportSize({width,height:900});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),'dark layout overflow '+width);
    assert(await page.locator('.demo-group').evaluate(el=>el.scrollWidth<=el.clientWidth+2),'demo controls overflow '+width);
    assert(await page.locator('.nameplate').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'branding fits '+width);
  }
  assert.deepEqual(errors,[]);
  const blocked=await browser.newPage({colorScheme:'light'});
  await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage disabled');},configurable:true}));
  const failures=[];blocked.on('pageerror',e=>failures.push(e.message));
  await blocked.goto(url);assert.equal(await blocked.locator('.utility-panel[open]').count(),0);
  assert.equal(await blocked.locator('html').getAttribute('data-theme'),'dark');
  await blocked.locator('[data-panel="sound-options"] > summary').click();
  assert(await blocked.locator('#effect-reverb').isVisible());
  await blocked.locator('[data-panel="sound-options"] > summary').click();
  assert(!(await blocked.locator('#effect-reverb').isVisible()));assert.deepEqual(failures,[]);
  console.log('PASS',name,'fixed dark page, panel defaults, local persistence when available and storage fallback');
 }finally{await browser.close();}
}
