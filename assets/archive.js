/* Shared navigation, local reading list and on-demand search. Runs after parsing. */
(() => {
  'use strict';
  const script=document.currentScript;
  if(!script || window.RitualArchive)return;
  const root=new URL('../',script.src);
  const link=route=>new URL(route,root).href;
  const here=location.pathname.slice(root.pathname.length)||'index.html';
  const current=script.dataset.key||'';
  const one=(sel,el=document)=>el.querySelector(sel);
  const each=(sel,fn,el=document)=>el.querySelectorAll(sel).forEach(fn);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’‘'ʼ]/g,'').replace(/[^\p{L}\d]+/gu,' ').trim();
  /* Selected Lucide glyphs. See lucide-LICENSE.txt. */
  const glyphs={"search":"<path d=\"m21 21-4.34-4.34\" /><circle cx=\"11\" cy=\"11\" r=\"8\" />","bookmark":"<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\" />","bookmark-check":"<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\" /><path d=\"m9 10 2 2 4-4\" />","book-open":"<path d=\"M12 5v16\" /><path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\" />","book-open-text":"<path d=\"M12 5v16\" /><path d=\"M16 13h2\" /><path d=\"M16 9h2\" /><path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\" /><path d=\"M6 13h2\" /><path d=\"M6 9h2\" />","library":"<path d=\"m16 6 4 14\" /><path d=\"M12 6v14\" /><path d=\"M8 8v12\" /><path d=\"M4 4v16\" />","scroll-text":"<path d=\"M15 12h-5\" /><path d=\"M15 8h-5\" /><path d=\"M19 17V5a2 2 0 0 0-2-2H4\" /><path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\" />","user-round-plus":"<path d=\"M2 21a8 8 0 0 1 13.292-6\" /><circle cx=\"10\" cy=\"8\" r=\"5\" /><path d=\"M19 16v6\" /><path d=\"M22 19h-6\" />","user-round":"<circle cx=\"12\" cy=\"8\" r=\"5\" /><path d=\"M20 21a8 8 0 0 0-16 0\" />","users-round":"<path d=\"M18 21a8 8 0 0 0-16 0\" /><circle cx=\"10\" cy=\"8\" r=\"5\" /><path d=\"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3\" />","notebook-pen":"<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\" /><path d=\"M2 6h4\" /><path d=\"M2 10h4\" /><path d=\"M2 14h4\" /><path d=\"M2 18h4\" /><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\" />","shield":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />","swords":"<path d=\"m13 19 6-6\" /><path d=\"M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5\" /><path d=\"m14.828 6.172 2.586-2.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414l-2.586 2.586\" /><path d=\"m16 16 4 4\" /><path d=\"m19 21 2-2\" /><path d=\"m5 14 4 4\" /><path d=\"m5 21-2-2\" /><path d=\"M7.5 16.5 4 20\" />","layers":"<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" /><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" /><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" />","layers-3":"<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" /><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" /><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" />","arrow-up-right":"<path d=\"M7 7h10v10\" /><path d=\"M7 17 17 7\" />","arrow-right":"<path d=\"M5 12h14\" /><path d=\"m12 5 7 7-7 7\" />","arrow-left":"<path d=\"m12 19-7-7 7-7\" /><path d=\"M19 12H5\" />","arrow-up":"<path d=\"m5 12 7-7 7 7\" /><path d=\"M12 19V5\" />","chevron-right":"<path d=\"m9 18 6-6-6-6\" />","chevron-left":"<path d=\"m15 18-6-6 6-6\" />","chevron-down":"<path d=\"m6 9 6 6 6-6\" />","menu":"<path d=\"M4 5h16\" /><path d=\"M4 12h16\" /><path d=\"M4 19h16\" />","x":"<path d=\"M18 6 6 18\" /><path d=\"m6 6 12 12\" />","plus":"<path d=\"M5 12h14\" /><path d=\"M12 5v14\" />","minus":"<path d=\"M5 12h14\" />","link":"<path d=\"m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13\" /><path d=\"m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11\" /><path d=\"m9 15 6-6\" />","copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" />","clock-3":"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 6v6h4\" />","history":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /><path d=\"M3 3v5h5\" /><path d=\"M12 7v5l4 2\" />","trash-2":"<path d=\"M10 11v6\" /><path d=\"M14 11v6\" /><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" /><path d=\"M3 6h18\" /><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" />","download":"<path d=\"M12 15V3\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /><path d=\"m7 10 5 5 5-5\" />","upload":"<path d=\"M12 3v12\" /><path d=\"m17 8-5-5-5 5\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />","external-link":"<path d=\"M15 3h6v6\" /><path d=\"M10 14 21 3\" /><path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\" />","check":"<path d=\"M20 6 9 17l-5-5\" />","list":"<path d=\"M3 5h.01\" /><path d=\"M3 12h.01\" /><path d=\"M3 19h.01\" /><path d=\"M8 5h13\" /><path d=\"M8 12h13\" /><path d=\"M8 19h13\" />","filter":"<path d=\"M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z\" />","sliders-horizontal":"<path d=\"M10 5H3\" /><path d=\"M12 19H3\" /><path d=\"M14 3v4\" /><path d=\"M16 17v4\" /><path d=\"M21 12h-9\" /><path d=\"M21 19h-5\" /><path d=\"M21 5h-7\" /><path d=\"M8 10v4\" /><path d=\"M8 12H3\" />","rotate-ccw":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /><path d=\"M3 3v5h5\" />","columns-2":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /><path d=\"M12 3v18\" />","scale":"<path d=\"M12 3v18\" /><path d=\"m19 8 3 8a5 5 0 0 1-6 0zV7\" /><path d=\"M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1\" /><path d=\"m5 8 3 8a5 5 0 0 1-6 0zV7\" /><path d=\"M7 21h10\" />","save":"<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\" /><path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\" /><path d=\"M7 3v4a1 1 0 0 0 1 1h7\" />","circle-x":"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m15 9-6 6\" /><path d=\"m9 9 6 6\" />","eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /><circle cx=\"12\" cy=\"12\" r=\"3\" />","keyboard":"<path d=\"M10 8h.01\" /><path d=\"M12 12h.01\" /><path d=\"M14 8h.01\" /><path d=\"M16 12h.01\" /><path d=\"M18 8h.01\" /><path d=\"M6 8h.01\" /><path d=\"M7 16h10\" /><path d=\"M8 12h.01\" /><rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\" />","compass":"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\" />","command":"<path d=\"M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3\" />","backpack":"<path d=\"M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z\" /><path d=\"M8 10h8\" /><path d=\"M8 18h8\" /><path d=\"M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6\" /><path d=\"M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2\" />","sword":"<path d=\"m11 19-6-6\" /><path d=\"m5 21-2-2\" /><path d=\"m8 16-4 4\" /><path d=\"M9.5 17.5 20.414 6.586A2 2 0 0 0 21 5.172V3h-2.172a2 2 0 0 0-1.414.586L6.5 14.5\" />","flame":"<path d=\"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4\" />","ghost":"<path d=\"M15 10v1\" /><path d=\"M7.528 20.472a1.6 1.6 0 0 1 2.277 0l1.057 1.056a1.6 1.6 0 0 0 2.276 0l1.057-1.056a1.6 1.6 0 0 1 2.277 0l1.114 1.114a1.4 1.4 0 0 0 2.414-1V10a8 8 0 0 0-16 0v10.586a1.4 1.4 0 0 0 2.414 1z\" /><path d=\"M9 10v1\" />","skull":"<path d=\"m12.5 17-.5-1-.5 1z\" /><path d=\"M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z\" /><circle cx=\"15\" cy=\"12\" r=\"1\" /><circle cx=\"9\" cy=\"12\" r=\"1\" />","zap":"<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\" />","star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z\" />","info":"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 16v-4\" /><path d=\"M12 8h.01\" />","timer":"<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\" /><line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\" /><circle cx=\"12\" cy=\"14\" r=\"8\" />","hammer":"<path d=\"m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9\" /><path d=\"m18 15 4-4\" /><path d=\"m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5\" />","notebook-text":"<path d=\"M2 6h4\" /><path d=\"M2 10h4\" /><path d=\"M2 14h4\" /><path d=\"M2 18h4\" /><rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" /><path d=\"M9.5 8h5\" /><path d=\"M9.5 12H16\" /><path d=\"M9.5 16H14\" />","circle-check":"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m16 9-5.5 5.5L8 12\" />","printer":"<path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\" /><path d=\"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6\" /><rect x=\"6\" y=\"14\" width=\"12\" height=\"8\" rx=\"1\" />","layout-grid":"<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\" /><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\" /><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\" /><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\" />","triangle-alert":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /><path d=\"M12 9v4\" /><path d=\"M12 17h.01\" />","pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /><path d=\"m15 5 4 4\" />","dices":"<rect width=\"12\" height=\"12\" x=\"2\" y=\"10\" rx=\"2\" ry=\"2\" /><path d=\"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6\" /><path d=\"M6 18h.01\" /><path d=\"M10 14h.01\" /><path d=\"M15 6h.01\" /><path d=\"M18 9h.01\" />","target":"<circle cx=\"12\" cy=\"12\" r=\"10\" /><circle cx=\"12\" cy=\"12\" r=\"6\" /><circle cx=\"12\" cy=\"12\" r=\"2\" />","book-marked":"<path d=\"M10 2v7.751a.25.25 0 0 0 .407.195l2.28-1.834a.5.5 0 0 1 .627 0l2.28 1.834A.25.25 0 0 0 16 9.751V2\" /><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\" />","link-2":"<path d=\"M9 17H7A5 5 0 0 1 7 7h2\" /><path d=\"M15 7h2a5 5 0 1 1 0 10h-2\" /><line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\" />","file-down":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /><path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /><path d=\"M12 18v-6\" /><path d=\"m9 15 3 3 3-3\" />","file-up":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /><path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /><path d=\"M12 12v6\" /><path d=\"m15 15-3-3-3 3\" />","refresh-cw":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" /><path d=\"M21 3v5h-5\" /><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" /><path d=\"M8 16H3v5\" />","list-filter":"<path d=\"M2 5h20\" /><path d=\"M6 12h12\" /><path d=\"M9 19h6\" />","panel-left-open":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /><path d=\"M9 3v18\" /><path d=\"m14 9 3 3-3 3\" />"};
  const icon=(key,size=20)=>'<svg aria-hidden="true" focusable="false" class="ra-ico" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">'+(glyphs[key]||'')+'</svg>';
  function decorate(el=document){each('[data-ra-icon]',span=>{span.innerHTML=icon(span.dataset.raIcon,Number(span.dataset.size)||20)},el)}
  const head=one('body>header');
  if(!head)return;
  const group=here.split('/')[0];
  const active=({builder:'builder',guide:'guide',codex:'codex',updates:'codex',tools:'tools',home:'home'})[current]||
    (group==='tools'?'tools':group==='dossiers'?'codex':'more');
  const nav=(name,path,key)=>'<a '+(key===current?'aria-current="page" ':'')+(key===active?'class="is-on" ':'')+'href="'+link(path)+'">'+name+'</a>';
  const sections=[['Codex','codex.html','codex'],['Field Guide','rules.html','guide'],['Builder','builder.html','builder'],['Tools','tools/index.html','tools']];
  const others=[
    ['Domain index','domains.html','book-open','domain-index'],
    ['Technique updates','revisions.html','history','updates'],
    ['Cursed tools','codex.html?tab=tools','sword','gear'],
    ['Bestiary','bestiary/index.html','skull','spirits'],
    ['Manuscripts','manuscripts.html','scroll-text','manuscripts'],
    ['SCP files','scp/index.html','shield','archive-scp'],
    ['Original library','legacy-library.html','library','legacy'],
    ['Image credits','image-credits.html','book-open','credits']
  ];
  const listLink=([label,path,symbol,key])=>'<a href="'+link(path)+'" '+(current===key?'aria-current="page"':'')+'>'+icon(symbol,18)+label+'</a>';
  const menuLink=sections.map(([label,path,key],i)=>listLink([label,path,['library','book-open','user-round','dices'][i],key])).join('');
  const main=one('main');
  if(main){if(!main.id)main.id='ra-main';main.setAttribute('tabindex','-1')}
  const bar=document.createElement('header');
  bar.className='ra-header no-print';
  bar.innerHTML=`
    <a class="ra-skip" href="#${main?.id||'top'}">Skip to content</a>
    <div class="ra-bar">
      <a class="ra-brand" href="${link('index.html')}" title="Ritual Archive home"><span class="ra-seal" aria-hidden="true">呪</span>Ritual Archive</a>
      <nav class="ra-primary" aria-label="Main">${sections.map(a=>nav(...a)).join('')}
        <button class="ra-more ${active==='more'?'is-on':''}" aria-controls="ra-menu" aria-expanded="false">More ${icon('chevron-down',15)}</button>
      </nav>
      <div class="ra-utils">
        <button type="button" data-ra-open="search" class="ra-open-search" title="Search archive (Ctrl or ⌘ K)">${icon('search',19)}<span>Search</span><kbd>${/Mac|iPad|iPhone/.test(navigator.platform)?'⌘ K':'Ctrl K'}</kbd></button>
        <button type="button" data-ra-open="saved" class="ra-open-saved" title="Saved and recent" aria-label="Saved and recent">${icon('bookmark',20)}<span class="ra-count" hidden></span></button>
        <button class="ra-mobile" aria-label="Menu" aria-controls="ra-menu" aria-expanded="false">${icon('menu',22)}</button>
      </div>
      <nav class="ra-menu" id="ra-menu" aria-label="More sections" hidden>
        <div class="ra-small-links">${menuLink}</div>${others.map(listLink).join('')}
      </nav>
    </div>`;
  if(current==='legacy'){
    const links=document.createElement('nav');links.className='ra-legacy-nav';links.setAttribute('aria-label','Library sections');
    each('a:not(.brand)',a=>links.append(a.cloneNode(true)),head);head.after(links);
  }
  head.replaceWith(bar);
  document.documentElement.classList.add('ra-ready');
  document.body.dataset.archive=group.replace('.html','');
  decorate();
  const menu=one('#ra-menu'),menuButtons=[...bar.querySelectorAll('[aria-controls="ra-menu"]')];
  let menuTrigger;
  function toggle(open,btn){
    if(btn)menuTrigger=btn;
    menu.hidden=!open;
    menu.style.left=open&&btn?.classList.contains('ra-more')?Math.min(btn.offsetLeft-12,menu.parentElement.clientWidth-menu.offsetWidth-12)+'px':'';
    for(const b of menuButtons)b.setAttribute('aria-expanded',String(open));
    one('.ra-mobile').innerHTML=icon(open?'x':'menu',22);
  }
  window.addEventListener('resize',()=>{if(!menu.hidden)toggle(false)});
  for(const b of menuButtons)b.onclick=()=>toggle(menu.hidden,b);
  document.addEventListener('click',ev=>{if(!menu.hidden&&!ev.target.closest('#ra-menu,[aria-controls="ra-menu"]'))toggle(false)});
  bar.addEventListener('focusout',()=>queueMicrotask(()=>{if(!bar.contains(document.activeElement))toggle(false)}));
  const favKey='jjk-favorites',recKey='ritual.recent.1';
  const canonical=id=>id==='e290'?'e035':id;
  function load(key){
    try{
      const a=JSON.parse(localStorage.getItem(key)||'[]');
      if(Array.isArray(a))return Array.from(new Set(a.filter(x=>typeof x==='string'&&/^[\w-]{1,125}$/.test(x)).map(canonical)));
    }catch{}
    return [];
  }
  let pins=load(favKey),recent=load(recKey);
  const pinned=id=>pins.includes(canonical(id));
  function persist(key,value){
    try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
  }
  const toast=document.createElement('div');toast.className='ra-toast';toast.role='status';toast.hidden=true;
  document.body.append(toast);
  let timer;
  function notify(message){
    clearTimeout(timer);toast.textContent=message;toast.hidden=false;
    timer=setTimeout(()=>{toast.hidden=true},2900);
  }
  function saveButton(id,compact=false){
    const on=pinned(id),label=on?'Saved':'Save';
    return '<button type="button" class="ra-save'+(compact?' ra-slim':'')+'" data-ra-save="'+esc(id)+'" aria-pressed="'+on+'" title="'+(on?'Remove from saved':'Save for later')+'">'+icon(on?'bookmark-check':'bookmark',17)+'<span>'+label+'</span></button>';
  }
  function sync(){
    const badge=one('.ra-count',bar);
    badge.hidden=!pins.length;badge.textContent=String(Math.min(99,pins.length))+(pins.length>99?'+':'');
    one('.ra-open-saved',bar).setAttribute('aria-label','Saved and recent, '+pins.length+' saved');
    each('[data-ra-save]',btn=>{
      const on=pinned(btn.dataset.raSave);
      btn.title=on?'Remove from saved':'Save for later';
      if(btn.getAttribute('aria-pressed')===String(on))return;
      btn.setAttribute('aria-pressed',String(on));btn.innerHTML=icon(on?'bookmark-check':'bookmark',17)+'<span>'+(on?'Saved':'Save')+'</span>';
    });
  }
  function changePin(id){
    id=canonical(id);
    const was=pinned(id);
    pins=was?pins.filter(x=>x!==id):[id,...pins];
    const kept=persist(favKey,pins);
    sync();document.dispatchEvent(new CustomEvent('ra-pins',{detail:{id,on:!was}}));
    const msg=!kept?'Browser storage unavailable. This list lasts for this page.':was?'Removed from saved':'Saved on this device';
    if(dialog.open)one('.ra-feedback',dialog).textContent=msg;
    else notify(msg);
  }
  function visit(id){
    if(!id||id==='home'||id==='builder'||id==='migration')return;
    recent=[id,...recent.filter(x=>x!==id)].slice(0,10);
    persist(recKey,recent);
  }
  const parent=group==='tools'?['Field Tools','tools/index.html']:group==='manuscripts'?['Manuscripts','manuscripts.html']:group==='library'?['Library','legacy-library.html']:group==='dossiers'?['Codex','codex.html']:null;
  const isRecord=parent&&fileDetail();
  function fileDetail(){return !(here.endsWith('/')||here.endsWith('/index.html'))}
  function copy(url,btn){
    if(!navigator.clipboard?.writeText){window.prompt('Copy link',url);return}
    navigator.clipboard.writeText(url).then(()=>{if(dialog.open)one('.ra-feedback',dialog).textContent='Link copied';else notify('Link copied')}).catch(()=>window.prompt('Copy link',url));
  }
  let returnLink='';
  if(isRecord&&main){
    if(group==='dossiers'&&document.referrer){
      try{
        const ref=new URL(document.referrer);
        if(ref.origin===root.origin&&ref.pathname===root.pathname+'codex.html')returnLink=ref.href;
      }catch{}
    }
    const ctx=document.createElement('div');ctx.className='ra-context no-print';
    const back=returnLink||link(parent[1]);
    ctx.innerHTML='<a href="'+esc(back)+'">'+icon('arrow-left',16)+(returnLink?'Back to results':parent[0])+'</a><span class="ra-context-end">'+(current&&current!=='migration'?saveButton(current):'')+
      '<button type="button" data-ra-copy="" title="Copy link">'+icon('link',17)+'Copy link</button></span>';
    main.prepend(ctx);
  }
  if(current==='guide'||current==='spirits'){
    const track=()=>{const k=location.hash.slice(1);visit(k&&one('#'+CSS.escape(k))?(current==='guide'?'rule-'+k:k):current)};
    track();window.addEventListener('hashchange',track);
  }else if(current!=='home')visit(current);
  sync();
  let searchPromise;
  const kinds={Technique:'book-open',Spirit:'skull',Gear:'sword',Tool:'dices',Page:'library',Reference:'scroll-text',Rule:'book-open-text'};
  function index(){
    if(searchPromise)return searchPromise;
    searchPromise=new Promise((ok,fail)=>{
      const prepare=()=>{
        if(!Array.isArray(window.RA_SEARCH_INDEX)){fail(new Error('Missing search data'));return}
        const rows=window.RA_SEARCH_INDEX.map(([id,kind,title,detail,url,kw,moves=[]])=>{
          const label=norm(title),sub=norm(detail),tokens=norm([kw,...moves.map(a=>a[0])].join(' ')),code=norm(id);
          return {id,kind,title,detail,url,label,sub,tokens,code,moves,all:[label,sub,code,tokens].join(' ')};
        });
        ok({rows,byId:new Map(rows.map(r=>[r.id,r]))});
      };
      if(window.RA_SEARCH_INDEX){prepare();return}
      const s=document.createElement('script');
      s.src=link('data/archive-search.js'+new URL(script.src).search);
      s.onload=prepare;s.onerror=()=>{searchPromise=null;s.remove();fail(new Error('Unable to load search'))};document.head.append(s);
    });
    return searchPromise;
  }
  function rank(row,q,terms){
    if(!terms.every(t=>row.all.includes(t)))return -1;
    if(row.code===q||row.label===q)return 1200;
    if(row.label.startsWith(q))return 1080;
    if(row.sub===q||row.sub.startsWith(q+' '))return 1040;
    if(row.label.includes(q))return 1000;
    if(row.moves.some(m=>norm(m[0])===q))return 985;
    let points=terms.reduce((s,t)=>s+(row.label.split(' ').includes(t)?140:row.label.includes(t)?100:row.sub.includes(t)?60:12),0);
    if(row.tokens.includes(q))points+=100;
    if(row.kind==='Technique')points+=5;
    if(row.kind==='Rule'&&row.url.includes('#'+q))points+=45;
    return points;
  }
  const dialog=document.createElement('dialog');
  dialog.className='ra-dialog';dialog.setAttribute('aria-labelledby','ra-dialog-title');
  dialog.innerHTML=`<div class="ra-dialog-ui">
    <div class="ra-dialog-cap"><h2 id="ra-dialog-title">Search the archive</h2><button type="button" class="ra-close" aria-label="Close search">${icon('x')}</button></div>
    <div class="ra-input">${icon('search',21)}<input id="ra-lookup" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Search the archive" placeholder="Technique, character, rule or tool" maxlength="120"></div>
    <div class="ra-modes"></div>
    <div class="ra-feedback" role="status"></div><div class="ra-hits"></div>
    <div class="ra-dialog-foot"><span>↑ ↓ Move &nbsp; · &nbsp; Enter Open &nbsp; · &nbsp; Esc Close</span><button type="button" data-ra-clear>Clear recent</button></div></div>`;
  document.body.append(dialog);
  const field=one('#ra-lookup'),hits=one('.ra-hits',dialog),modes=one('.ra-modes',dialog),status=one('.ra-feedback',dialog);
  let lookup,mode='All',selection=-1,targets=[],lastFocus;
  const shortcuts=['builder','codex','rule-cheat','rule-domains','tool-initiative','e035','tool-clash'];
  const tabs=['All','Technique','Rule','Tool','Gear','Spirit','Reference'];
  function modeBar(){
    const library=mode==='Saved'||mode==='Recent';
    modes.innerHTML=(library?['Saved','Recent','All']:tabs).map(k=>'<button type="button" data-ra-mode="'+k+'" aria-pressed="'+(k===mode)+'">'+(k==='All'&&library?'Search all':k==='All'?'All':k==='Gear'?k:k==='Reference'?'Guides':['Saved','Recent'].includes(k)?k:k+'s')+'</button>').join('');
    one('#ra-dialog-title').textContent=library?'Your archive':'Search the archive';
    one('[data-ra-clear]',dialog).hidden=mode!=='Recent'||!recent.length;
    field.placeholder=library?'Filter '+mode.toLowerCase()+' pages':'Technique, character, rule or tool';
  }
  function select(which,scroll){
    selection=which;
    targets.forEach((t,i)=>t.classList.toggle('ra-active',i===which));
    if(scroll&&targets[which])targets[which].scrollIntoView({block:'nearest'});
  }
  function hit(r,q,canSave=true){
    const move=q&&q.length>2&&r.moves.find(f=>norm(f[0])===q)||q&&q.length>3&&!r.label.includes(q)&&r.moves.find(f=>norm(f[0]).startsWith(q));
    const hint=move?move[0]:r.detail;
    const route=r.url+(move?'#'+move[1]:'');
    return '<div class="ra-result"><a data-open-key="'+esc(r.id)+'" href="'+link(route)+'">'+icon(kinds[r.kind],19)+
      '<span><b>'+esc(r.title)+'</b><small>'+esc([r.kind,hint].filter(Boolean).join(' · '))+'</small></span></a>'+
      (canSave&&r.id!=='migration'?saveButton(r.id,true):'')+'</div>';
  }
  function draw(){
    if(!lookup)return;
    const q=norm(field.value),terms=q.split(' ').filter(Boolean);
    const ids=mode==='Saved'?pins:mode==='Recent'?recent:mode==='All'&&!q?[...new Set([...pins.slice(0,3),...recent.slice(0,3),...shortcuts])]:null;
    let rows=ids?ids.map(i=>lookup.byId.get(i)).filter(Boolean):lookup.rows.filter(r=>mode==='All'||mode===r.kind||mode==='Reference'&&r.kind==='Page');
    if(q)rows=rows.map(row=>[row,rank(row,q,terms)]).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]||a[0].title.localeCompare(b[0].title)).map(x=>x[0]);
    const top=rows.slice(0,mode==='Saved'?rows.length:36);
    status.textContent=!q&&mode==='All'?'Quick access':(rows.length>top.length?'First '+top.length+' of ':'')+rows.length+(rows.length===1?' result':' results');
    hits.innerHTML=top.map(r=>hit(r,q)).join('')||'<div class="ra-blank"><strong>'+(mode==='Saved'&&!q?'Your reading list is empty':mode==='Recent'&&!q?'No recent pages':'No matches')+'</strong><p>'+
      (mode==='Saved'&&!q?'Choose Save on a dossier, rule or tool to keep it here on this device.':mode==='Recent'&&!q?'Pages you open will appear here.':'Try another name or fewer words.')+'</p><button type="button" data-ra-mode="All">Search all sections</button></div>';
    targets=[...hits.querySelectorAll('a')];hits.scrollTop=0;select(q&&targets.length?0:-1,false);
  }
  async function open(modeName='All',term=''){
    toggle(false);lastFocus=document.activeElement;mode=modeName;
    if(!dialog.open)dialog.showModal();
    document.documentElement.classList.add('ra-locked');
    modeBar();hits.replaceChildren();targets=[];status.textContent='Opening the index…';
    field.value=term;field.focus({preventScroll:true});
    try{lookup=await index();draw()}catch{status.textContent='Search is unavailable. You can still browse the archive.';hits.innerHTML='<a class="ra-fallback" href="'+link('codex.html')+'">Open Codex</a>'}
  }
  function close(){dialog.close()}
  dialog.addEventListener('close',()=>{document.documentElement.classList.remove('ra-locked');if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})});
  dialog.addEventListener('click',ev=>{
    const t=ev.target;
    if(t===dialog||t.closest('.ra-close'))return close();
    if(t.closest('[data-ra-clear]')){recent=[];persist(recKey,[]);modeBar();draw();field.focus();return}
    const button=t.closest('[data-ra-mode]');
    if(button){mode=button.dataset.raMode;if(button.closest('.ra-blank'))field.value='';modeBar();draw();one('[data-ra-mode="'+mode+'"]',modes)?.focus({preventScroll:true});return}
    const target=t.closest('a[data-open-key]');
    if(target&&!ev.ctrlKey&&!ev.metaKey&&!ev.shiftKey){
      const url=new URL(target.href);
      if(url.pathname===location.pathname&&url.search===location.search&&url.hash){
        ev.preventDefault();close();location.hash=url.hash;document.getElementById(url.hash.slice(1))?.scrollIntoView({block:'start'});
      }else close();
    }
  });
  field.addEventListener('input',draw);
  field.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();if(!targets.length)return;
      select(selection<0?(e.key==='ArrowDown'?0:targets.length-1):(selection+(e.key==='ArrowDown'?1:-1)+targets.length)%targets.length,true);
    }
    if(e.key==='Enter'&&targets.length){e.preventDefault();targets[Math.max(0,selection)].click()}
  });
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.isComposing||dialog.open||one('dialog[open]'))return;
    if(e.key==='Escape'&&!menu.hidden){toggle(false);menuTrigger?.focus();return}
    if(((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')||
      (e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('input,select,textarea,[contenteditable="true"]'))){
      e.preventDefault();open();
    }
  });
  document.addEventListener('click',ev=>{
    const openBtn=ev.target.closest('[data-ra-open]');
    if(openBtn){ev.preventDefault();open(({saved:'Saved',recent:'Recent'})[openBtn.dataset.raOpen]||'All',openBtn.dataset.query||'');return}
    const save=ev.target.closest('[data-ra-save]');
    if(save){
      ev.preventDefault();
      if(mode==='Saved'&&dialog.open){
        const offset=hits.scrollTop;changePin(save.dataset.raSave);draw();hits.scrollTop=offset;field.focus({preventScroll:true});
      }else changePin(save.dataset.raSave);
      return;
    }
    const share=ev.target.closest('[data-ra-copy]');
    if(share){ev.preventDefault();copy(share.dataset.raCopy?link(share.dataset.raCopy):location.href,share)}
  });
  function refresh(){
    pins=load(favKey);recent=load(recKey);sync();if(dialog.open)draw();
    document.dispatchEvent(new Event('ra-pins'));
  }
  window.addEventListener('storage',e=>{if([favKey,recKey].includes(e.key))refresh()});
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  window.RitualArchive={link,here,current,icon,esc,norm,open,index,pinned,saveButton,changePin,copy,refresh,notify,sync,decorate,
    saved:()=>pins.slice(),recent:()=>recent.slice()};
  // Provide keyboard access to tables that scroll on narrow screens.
  function regions(){
    each('.twrap,.table-wrap,.table-scroll,.scroll,.rtable-wrap',el=>{
      if(!one('table',el))return;
      if(el.scrollWidth>el.clientWidth+2){
        el.setAttribute('tabindex','0');el.dataset.raScroll='';el.setAttribute('role','region');
        el.setAttribute('aria-label','Scrollable table · '+(one('caption,th',el)?.textContent.trim()||'reference'));
      }else if(el.hasAttribute('data-ra-scroll')){
        ['tabindex','data-ra-scroll','role','aria-label'].forEach(a=>el.removeAttribute(a));
      }
    });
  }
  window.addEventListener('resize',regions);document.fonts?.ready.then(regions);regions();
  document.dispatchEvent(new Event('ra-ready'));
})();
