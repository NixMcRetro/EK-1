/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Local disclosure preferences only. No audio or project data. */
(() => {
  'use strict';
  const KEY='ek1.ui.preferences.v1';
  let stored={};
  try {
    const value=JSON.parse(localStorage.getItem(KEY)||'{}');
    if(value&&typeof value==='object'&&!Array.isArray(value))stored=value;
  } catch (_) { /* Storage may be unavailable for local files or private browsing. */ }
  const panels=[...document.querySelectorAll('details[data-panel]')];
  const previous=stored.panels&&typeof stored.panels==='object'?stored.panels:{};
  // Earlier versions saved all three open defaults on any panel change.
  // Keep individual choices, but retire that initial all-open layout.
  if(!('structure' in previous)&&previous.mixer&&previous.notes&&previous['project-audio']){
    for(const key of ['mixer','notes','project-audio'])delete previous[key];
  }
  for(const panel of panels){
    if(typeof previous[panel.dataset.panel]==='boolean')panel.open=previous[panel.dataset.panel];
  }
  function save(){
    try {
      localStorage.setItem(KEY,JSON.stringify({panels:Object.fromEntries(panels.map(p=>[p.dataset.panel,p.open]))}));
    } catch (_) { /* Continue normally with session-only preferences. */ }
  }
  for(const panel of panels)panel.addEventListener('toggle',save);
})();
