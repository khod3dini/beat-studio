export const EDITOR_HTML = `<div id="home"><div class="hw">
 <div class="hero">
  <div><h1><span class="brand-dot" aria-hidden="true"></span>Beat Studio</h1><p>Audio-reactive visuals for your beats.</p></div>
  <button class="big" id="hn"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> New project</button>
 </div>
 <section><div class="sech"><h2>Recent projects</h2></div><div class="cards" id="hp"></div></section>
 <section>
  <div class="sech"><h2>Templates</h2><span class="b up"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg> Import template<input type="file" id="hi" accept=".json,application/json"></span></div>
  <div class="cards" id="ht"></div>
  <p class="hint" style="margin-top:12px">Use “Save as template” inside any project to reuse your layout here.</p>
 </section>
</div></div>

<div id="app">
<header id="top">
 <button class="tbtn ico" id="hm" title="Home" aria-label="Home"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg></button>
 <input id="pn" value="Untitled" aria-label="Project name">
 <span class="vsep"></span>
 <button class="tbtn ico" id="un" title="Undo (Ctrl+Z)" aria-label="Undo"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg></button>
 <button class="tbtn ico" id="re" title="Redo (Ctrl+Shift+Z)" aria-label="Redo"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14l5-5-5-5"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/></svg></button>
 <span class="sp"></span>
 <div id="upw">
  <button class="tbtn" id="upb" aria-label="Upload media"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg><span class="t">Upload</span></button>
  <div id="upm" hidden>
   <span class="mi"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg> Song<input type="file" data-up="song" accept="audio/*"></span>
   <span class="mi"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg> Stems<input type="file" data-up="stems" multiple accept="audio/*"></span>
   <span class="mi"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg> Sound effect<input type="file" data-up="sfx" multiple accept="audio/*"></span>
   <span class="mi"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="15" height="14" rx="2"/><polygon points="22 7 17 12 22 17 22 7"/></svg> Video<input type="file" data-up="video" multiple accept="video/*"></span>
   <span class="mi"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> Image<input type="file" data-up="image" multiple accept="image/*"></span>
   <span class="mi"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="6" y1="4" x2="6" y2="14"/><line x1="10" y1="4" x2="10" y2="14"/><line x1="14" y1="4" x2="14" y2="14"/><line x1="18" y1="4" x2="18" y2="14"/></svg> MIDI<input type="file" data-up="midi" accept=".mid,.midi,audio/midi"></span>
   <span class="mi"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg> Cover art<input type="file" data-up="cover" accept="image/*"></span>
  </div>
 </div>
 <div id="tmw">
  <button class="tbtn ico" id="topmore" title="More actions" aria-label="More actions"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/></svg></button>
  <div id="topm">
   <button class="tbtn" id="sv_p" title="Save (Ctrl+S)" aria-label="Save project"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg><span class="tm-lbl">Save</span></button>
   <button class="tbtn ico" id="st_p" title="Save as template" aria-label="Save as template"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg><span class="tm-mob">Save as template</span></button>
   <button class="tbtn" id="cl" title="Clean preview" aria-label="Clean preview"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg><span class="tm-lbl">Preview</span></button>
  </div>
 </div>
 <button class="tbtn pri" id="xo" title="Export (Ctrl+E)" aria-label="Export video"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg><span>Export</span></button>
</header>

<nav id="rail" aria-label="Tools">
 <button data-t="el" class="on"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg><span>Elements</span></button>
 <button data-t="vd"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="15" height="14" rx="2"/><polygon points="22 7 17 12 22 17 22 7"/></svg><span>Video</span></button>
 <button data-t="im"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>Images</span></button>
 <button data-t="sd"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg><span>Sound</span></button>
 <button data-t="md"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="6" y1="4" x2="6" y2="14"/><line x1="10" y1="4" x2="10" y2="14"/><line x1="14" y1="4" x2="14" y2="14"/><line x1="18" y1="4" x2="18" y2="14"/></svg><span>MIDI</span></button>
 <button data-t="ar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><rect x="6" y="10" width="12" height="4" rx="1"/><line x1="4" y1="18" x2="20" y2="18"/></svg><span>Arrange</span></button>
 <button data-t="ae"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg><span>Auto Edit</span></button>
 <button data-t="sty"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/><circle cx="12" cy="7.5" r="1" fill="currentColor"/></svg><span>Style</span></button>
 <button data-t="tx"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 7 4 4 20 4 20 7"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="9" y1="20" x2="15" y2="20"/></svg><span>Text</span></button>
 <button data-t="fm"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="9" y1="18" x2="15" y2="18"/></svg><span>Format</span></button>
</nav>

<div id="shb" aria-hidden="true"></div>
<aside id="side">
 <div id="shh"><span id="sht">Elements</span><button class="b" id="shc" aria-label="Close panel">Done</button></div>

 <div class="tab on" id="t-el">
  <h4>Elements</h4>
  <p class="hint">Click to add, or drag onto the canvas.</p>
  <div class="grid3" id="chips"></div>
  <details class="acc">
   <summary>Stickers</summary>
   <div class="acc-b">
    <p class="hint">Aero, Metro, Y2K, and Hyper stickers. Click or drag onto the canvas.</p>
    <div class="grid3" id="stk" style="grid-template-columns:repeat(4,1fr)"></div>
   </div>
  </details>
  <details class="acc" open>
   <summary>Layers</summary>
   <div class="acc-b">
    <p class="hint">Top of the list is in front.</p>
    <div id="pl2" style="display:grid;gap:8px"></div>
    <button class="b full" id="rs">Reset layout</button>
   </div>
  </details>
 </div>

 <div class="tab" id="t-vd">
  <h4>Video</h4>
  <p class="hint">Videos land at the playhead behind other layers. Trim or split them in the timeline.</p>
  <span class="b p up full"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="15" height="14" rx="2"/><polygon points="22 7 17 12 22 17 22 7"/></svg> Add video<input type="file" data-up="video" multiple accept="video/*"></span>
 </div>

 <div class="tab" id="t-im">
  <h4>Images</h4>
  <p class="hint">Images land at the playhead for 5 seconds. Drag their edges in the timeline to adjust.</p>
  <span class="b p up full"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> Add image<input type="file" data-up="image" multiple accept="image/*"></span>
  <h4>Cover art</h4>
  <p class="hint">Displayed inside the Cover element.</p>
  <span class="b up full"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg> Set cover<input type="file" data-up="cover" accept="image/*"></span>
 </div>

 <div class="tab" id="t-sd">
  <h4>Sound</h4>
  <div class="row">
   <span class="b p up"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg> Song<input type="file" data-up="song" accept="audio/*"></span>
   <span class="b up"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg> Stems<input type="file" data-up="stems" multiple accept="audio/*"></span>
   <span class="b up"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg> Effect<input type="file" data-up="sfx" multiple accept="audio/*"></span>
  </div>
  <p class="hint">Song plays as main audio. Stems drive the Arrangement panel.</p>
  <div id="stl" style="display:grid;gap:8px"></div>
 </div>

 <div class="tab" id="t-md">
  <h4>MIDI</h4>
  <span class="b p up full"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="6" y1="4" x2="6" y2="14"/><line x1="10" y1="4" x2="10" y2="14"/><line x1="14" y1="4" x2="14" y2="14"/><line x1="18" y1="4" x2="18" y2="14"/></svg> Upload MIDI<input type="file" data-up="midi" accept=".mid,.midi,audio/midi"></span>
  <div class="row">
   <label>BPM <input type="number" id="bp" value="150" min="40" max="300" style="width:76px"></label>
   <label>Offset (s) <input type="number" id="mo" value="0" step="0.05" style="width:76px"></label>
  </div>
  <div id="mtl" style="display:grid;gap:6px"></div>
  <details class="acc">
   <summary>Extract MIDI from audio</summary>
   <div class="acc-b">
    <p class="hint">Separates drums, melody, and bass from your song or stems.</p>
    <div class="row">
     <select id="xsrc" style="flex:1"></select>
     <select id="xmode"><option value="auto">Auto</option><option value="all">Drums + Melody + Bass</option><option value="drums">Drums only</option><option value="melody">Melody only</option><option value="bass">Bass only</option></select>
    </div>
    <div class="row">
     <button class="b p" id="xgo">Extract</button>
     <button class="b" id="xall">Extract all</button>
     <button class="b" id="xdl"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> .mid</button>
    </div>
   </div>
  </details>
  <details class="acc" open>
   <summary>MIDI loop</summary>
   <div class="acc-b"><div id="mdl" style="display:grid;gap:8px"></div></div>
  </details>
 </div>

 <div class="tab" id="t-ar">
  <h4>Arrange</h4>
  <p class="hint" id="arn"></p>
  <div class="row"><button class="b" id="ars">Select all</button><button class="b" id="arx">Deselect</button></div>
  <label class="row">Align to <select id="aal"><option value="sel">Selection</option><option value="can">Canvas</option></select></label>
  <div class="row" id="alb">
   <button class="b" data-al="l" title="Align left">⇤</button>
   <button class="b" data-al="c" title="Center horizontally">↔</button>
   <button class="b" data-al="r" title="Align right">⇥</button>
   <button class="b" data-al="t" title="Align top">⤒</button>
   <button class="b" data-al="m" title="Align middle">↕</button>
   <button class="b" data-al="b" title="Align bottom">⤓</button>
  </div>
  <details class="acc">
   <summary>Spacing &amp; distribution</summary>
   <div class="acc-b">
    <label class="row">Direction <select id="ddr"><option value="v">Vertical (top → bottom)</option><option value="h">Horizontal (left → right)</option></select></label>
    <label class="row">Mode <select id="dmd"><option value="even">Even incl. edges</option><option value="center">Fixed gap, centered</option><option value="fixed">Fixed gap from first</option><option value="equal">Equal gaps</option></select></label>
    <label class="row">Area <select id="dar"><option value="can">Whole canvas</option><option value="all">Safe zone — all</option><option value="ig">Instagram Reels</option><option value="tt">TikTok</option><option value="yt">YouTube Shorts</option></select></label>
    <div class="row"><label>Gap (px) <input type="number" id="dgp" value="24" min="-500" max="1000" style="width:84px"></label></div>
    <div class="row"><button class="b" data-gp="0">0</button><button class="b" data-gp="12">12</button><button class="b" data-gp="24">24</button><button class="b" data-gp="36">36</button><button class="b" data-gp="60">60</button></div>
    <label class="tg">Center on other axis<input type="checkbox" id="dce"></label>
    <button class="b p full" id="dgo">Apply spacing</button>
   </div>
  </details>
  <details class="acc">
   <summary>Margins &amp; match size</summary>
   <div class="acc-b">
    <label class="row">Fit into <select id="mar"><option value="can">Whole canvas</option><option value="all">Safe zone — all</option><option value="ig">Instagram Reels</option><option value="tt">TikTok</option><option value="yt">YouTube Shorts</option></select></label>
    <div class="row"><label>Margin (px) <input type="number" id="mgv" value="48" min="0" max="500" style="width:76px"></label><label><input type="checkbox" id="mgl" checked>All sides</label></div>
    <div class="row" id="mgs" hidden><label>Top <input type="number" id="mgt" value="48" style="width:62px"></label><label>Right <input type="number" id="mgr" value="48" style="width:62px"></label><label>Bottom <input type="number" id="mgb" value="48" style="width:62px"></label><label>Left <input type="number" id="mgf" value="48" style="width:62px"></label></div>
    <div class="row"><button class="b p" id="mgS">Stretch</button><button class="b" id="mgC">Fit inside</button></div>
    <div class="row"><button class="b" data-ms="w">Same width</button><button class="b" data-ms="h">Same height</button><button class="b" data-ms="b">Both</button></div>
   </div>
  </details>
 </div>

 <div class="tab" id="t-ae">
  <h4>Auto Edit</h4>
  <p class="hint">Finds stock footage and cuts it to your beat automatically.</p>
  <label class="row">Source <select id="aep"><option value="pexels">Pexels (free key)</option><option value="pixabay">Pixabay (free key)</option><option value="nasa">NASA (no key)</option></select></label>
  <input type="text" id="aek" placeholder="API key">
  <label class="tg" id="aekrw">Remember API key<input type="checkbox" id="aekr"></label>
  <textarea id="aeq" rows="3" aria-label="Search keywords">street cars, blue sky clouds, city skyline, neon lights, technology, abstract liquid, highway, people walking, trees, night city, satellite, computer screen</textarea>
  <label class="row">Cut <select id="aer"><option value="1">Every beat</option><option value="2" selected>Every 2 beats</option><option value="4">Every bar</option><option value="8">Every 2 bars</option><option value="k">On every kick</option></select></label>
  <button class="b p full" id="aego">Find footage &amp; build edit</button>
  <div class="row"><button class="b" id="aecl">Remove auto edit</button><button class="b" id="aeres">Forget used</button></div>
  <div id="aes" class="hint"></div>
  <details class="acc">
   <summary>Fine-tuning &amp; beat effects</summary>
   <div class="acc-b">
    <div class="row"><label>Min (s) <input type="number" id="aemin" value="0.4" step="0.1" min="0.1" style="width:68px"></label><label>Max (s) <input type="number" id="aemax" value="3" step="0.5" min="0.5" style="width:68px"></label></div>
    <label class="row">Graphic scenes <input type="range" id="aeg" min="0" max="60" value="20"></label>
    <label class="row">Overlays <input type="range" id="aeo" min="0" max="100" value="40"></label>
    <label class="row">Quality <select id="aeqq"><option value="540">540p</option><option value="720" selected>720p</option><option value="1080">1080p</option></select></label>
    <div class="row"><label><input type="checkbox" id="fxi" checked>Invert</label><label><input type="checkbox" id="fxp" checked>Punch</label><label><input type="checkbox" id="fxs" checked>Shake</label><label><input type="checkbox" id="fxr" checked>RGB</label><label><input type="checkbox" id="fxw" checked>Wash</label><label><input type="checkbox" id="fxl" checked>Slices</label></div>
    <label class="row">Intensity <input type="range" id="fxa" min="0.2" max="2" step="0.1" value="1"></label>
    <button class="b full" id="aefx">Apply effects to clips</button>
    <label class="tg">Full-screen look<input type="checkbox" id="aehp" checked></label>
    <label class="tg">Never reuse footage<input type="checkbox" id="aenr" checked></label>
   </div>
  </details>
  <div id="aecr" class="hint"></div>
 </div>

 <div class="tab" id="t-sty">
  <h4>Themes</h4>
  <div class="row">
   <button class="b" data-th="aero">Aero</button><button class="b" data-th="aqua">Aqua</button>
   <button class="b" data-th="metro">Metro</button><button class="b" data-th="tiles">Tiles</button>
   <button class="b" data-th="chrome">Chrome</button><button class="b" data-th="pop">Pop</button>
   <button class="b" data-th="holo">Holo</button>
  </div>
  <label class="tg">Animated decorations<input type="checkbox" id="thd" checked></label>
  <h4>Colors</h4>
  <div class="sw" id="sw"></div>
  <label class="tg">Night mode<input type="checkbox" id="nm"></label>
  <details class="acc">
   <summary>Custom colors &amp; look</summary>
   <div class="acc-b">
    <div class="row"><label>Bg <input type="color" id="c_bg"></label><label>Main <input type="color" id="c_a"></label><label>2nd <input type="color" id="c_b"></label><label>Deep <input type="color" id="c_d"></label><label>Text <input type="color" id="c_ink"></label></div>
    <div class="row"><label>Icon <select id="ic"><option>♥</option><option>★</option><option>●</option><option>♪</option><option>✦</option><option>✿</option><option>☁</option><option>☾</option><option>⚡</option><option>🦋</option><option>🫧</option><option value="@orb">Aero orb</option><option value="@bubble">Aero bubble</option><option value="@drop">Water drop</option><option value="@tile">Metro tile</option><option value="@star4">Chrome star</option><option value="@heart">Chrome heart</option><option value="@smiley">Smiley</option><option value="@butterfly">Butterfly</option><option value="@disc">CD disc</option><option value="@gstar">Glossy star</option><option value="@speaker">Speaker</option><option value="@sparkle">Sparkle</option></select></label></div>
    <div class="row"><label>Background <select id="bgs"><option value="0">Dots</option><option value="1">Grid</option><option value="2">Gradient</option><option value="3">Plain</option><option value="4">Aero sky</option><option value="5">Aero aqua</option><option value="6">Metro tiles</option><option value="7">Y2K chrome</option><option value="8">Y2K pop</option><option value="9">Holographic</option><option value="10">Metro pop</option></select></label></div>
    <div class="row"><label>Cards <select id="cs"><option value="0">Glass</option><option value="1">Outline</option><option value="2">Solid</option><option value="3">None</option><option value="4">Aero glass</option><option value="5">Metro tile</option><option value="6">Y2K chrome</option><option value="7">Bubble</option><option value="8">Metro pop</option></select></label><label><input type="checkbox" id="lb" checked>Titles</label></div>
    <label class="row">Roundness <input type="range" id="rad" min="0" max="50" value="22"></label>
    <label class="row">Opacity <input type="range" id="op" min="0" max="100" value="80"></label>
    <div class="row"><label>Labels <select id="f1"></select></label><label>Title <select id="f2"></select></label></div>
   </div>
  </details>
 </div>

 <div class="tab" id="t-tx">
  <h4>Text</h4>
  <input type="text" id="x_t" placeholder="Title">
  <input type="text" id="x_p" placeholder="Producer">
  <div class="row"><input type="text" id="x_b" placeholder="BPM" style="flex:1"><input type="text" id="x_k" placeholder="Key" style="flex:1"></div>
  <input type="text" id="x_g" placeholder="Extra line (optional)">
  <label class="row">Title size <input type="range" id="tsz" min="30" max="200" value="100"></label>
  <label class="row">Outline <input type="range" id="tst" min="0" max="24" value="0"></label>
  <button class="b p full" id="addt"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Add text box</button>
 </div>

 <div class="tab" id="t-fm">
  <h4>Format</h4>
  <select id="as"><option value="1.7778" selected>9:16 — Reels / TikTok / Shorts</option><option value="1">1:1 — Square</option><option value="1.25">4:5 — Instagram post</option><option value="0.5625">16:9 — YouTube</option></select>
  <label class="tg">Snap to guides<input type="checkbox" id="sn" checked></label>
  <details class="acc" open>
   <summary>Safe zones (9:16)</summary>
   <div class="acc-b">
    <label class="tg">Instagram Reels<input type="checkbox" id="szig"></label>
    <label class="tg">TikTok<input type="checkbox" id="sztt"></label>
    <label class="tg">YouTube Shorts<input type="checkbox" id="szyt"></label>
    <label class="tg">All platforms<input type="checkbox" id="szall"></label>
   </div>
  </details>
  <details class="acc">
   <summary>Project &amp; preview settings</summary>
   <div class="acc-b">
    <label class="row">Length (s, 0 = auto) <input type="number" id="ln" value="0" min="0" step="1" style="width:76px"></label>
    <label class="row">Arrangement zoom <input type="range" id="win" min="3" max="40" value="10"></label>
    <label class="row">Preview <select id="pq"><option value="0">Auto</option><option value="480">Low</option><option value="720">Medium</option><option value="960">High</option></select></label>
   </div>
  </details>
  <details class="acc">
   <summary>Guides &amp; grid</summary>
   <div class="acc-b">
    <div class="row"><button class="b" id="gv">+ Vertical</button><button class="b" id="gh">+ Horizontal</button><button class="b" id="gc">Clear</button></div>
    <div id="gl" style="display:grid;gap:6px"></div>
    <label class="tg">Show guides<input type="checkbox" id="gsh" checked></label>
    <label class="tg">Lock guides<input type="checkbox" id="glk"></label>
    <label class="tg">Grid<input type="checkbox" id="gg"></label>
    <label class="row">Grid size <input type="number" id="gsz" value="60" min="8" max="400" style="width:76px"></label>
    <label class="tg">Rule of thirds<input type="checkbox" id="gt"></label>
    <label class="tg">Center cross<input type="checkbox" id="gcn"></label>
   </div>
  </details>
  <details class="acc">
   <summary>Keyboard shortcuts</summary>
   <div class="acc-b">
    <p class="hint"><b>Tools:</b> V select · C razor · B ripple · A forward · Y slip · H hand · Z zoom.<br><b>Edit:</b> Ctrl+K split · Delete lift · Shift+Delete ripple delete · Ctrl+C/V/D · Alt+←/→ nudge.<br><b>Play:</b> Space · J/K/L · ←/→ frame · ↑/↓ edit · Home/End · +/− zoom · \\ fit.<br><b>Marks:</b> M marker · I/O in/out · X mark selection · S snap · D select at playhead.<br><b>File:</b> Ctrl+Z/Shift+Z undo/redo · Ctrl+S save · Ctrl+E export.</p>
   </div>
  </details>
 </div>
</aside>

<section id="wsw">
 <div id="ws">
  <div id="stage">
   <canvas id="pv"></canvas>
   <div id="ft" hidden>
    <button id="sv" title="Next style" aria-label="Next style"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg> Style</button>
    <button id="slp" title="Loop MIDI" aria-label="Loop MIDI" style="display:none"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg> Loop</button>
    <button id="sfw" title="Bring forward" aria-label="Bring forward"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg></button>
    <button id="sbk" title="Send backward" aria-label="Send backward"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg></button>
    <button id="sdp" title="Duplicate" aria-label="Duplicate"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>
    <button id="sdl" title="Delete" aria-label="Delete"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg></button>
   </div>
  </div>
 </div>
 <div id="szl" hidden></div>
 <div class="zoomb">
  <button class="zb" id="zo" aria-label="Zoom out">−</button>
  <span id="zl">100%</span>
  <button class="zb" id="zi" aria-label="Zoom in">+</button>
  <button class="b" id="zf">Fit</button>
 </div>
</section>

<footer id="tlw">
 <div id="tbar">
  <button class="pb" id="pb" aria-label="Play (Space)">▶</button>
  <span id="tm" title="Click to type a time">0:00:00</span>
  <input type="text" id="tci" hidden style="width:84px" aria-label="Jump to time">
  <span class="tg2">
   <button class="b on" data-tool="v" title="Selection (V)" aria-label="Selection tool"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l7.07 17 2.51-7.39L21 11.07z"/></svg></button>
   <button class="b" data-tool="c" title="Razor (C)" aria-label="Razor tool"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg></button>
  </span>
  <button class="b" id="tsp" title="Split at playhead (Ctrl+K)" aria-label="Split at playhead"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg><span class="t">Split</span></button>
  <button class="b" id="tdl" title="Delete clip" aria-label="Delete clip"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg></button>
  <button class="b" id="tlmore" title="More timeline tools" aria-label="More timeline tools"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/></svg></button>
  <span id="tlpro" hidden>
   <span class="tg2">
    <button class="b" data-tool="b" title="Ripple edit (B)" aria-label="Ripple edit tool">⇥</button>
    <button class="b" data-tool="a" title="Track select forward (A)" aria-label="Track select forward tool">⇉</button>
    <button class="b" data-tool="y" title="Slip (Y)" aria-label="Slip tool">↔</button>
    <button class="b" data-tool="h" title="Hand (H)" aria-label="Hand tool"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 11V6a2 2 0 0 0-4 0v4"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M6 14v-1a2 2 0 0 0-4 0v3a6 6 0 0 0 6 6h4a6 6 0 0 0 6-6v-5a2 2 0 0 0-4 0"/></svg></button>
    <button class="b" data-tool="z" title="Zoom (Z)" aria-label="Zoom tool"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></button>
   </span>
   <button class="b on" id="tsn" title="Snapping (S)" aria-label="Toggle snapping"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15V5a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v10a1 1 0 0 0 2 0V5a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v10a6 6 0 0 1-12 0z"/></svg></button>
   <button class="b" id="tlp" title="Loop In to Out" aria-label="Loop In to Out"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg></button>
   <button class="b" id="tmk" title="Add marker (M)" aria-label="Add marker"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg></button>
   <button class="b" id="tin" title="Mark in (I)" aria-label="Mark in">I</button>
   <button class="b" id="tout" title="Mark out (O)" aria-label="Mark out">O</button>
   <button class="b" id="trd" title="Ripple delete (Shift+Delete)" aria-label="Ripple delete clip">Ripple del</button>
  </span>
  <span class="sp"></span>
  <label class="mob-hide">Zoom <input type="range" id="tz" min="8" max="240" value="60" style="width:90px"></label>
  <button class="b mob-hide" id="tf" title="Fit timeline (\\)" aria-label="Fit timeline">Fit</button>
  <button class="b" id="tlt" title="Show / hide timeline" aria-label="Toggle timeline">▾</button>
 </div>
 <div id="cp" hidden>
  <b id="cpn"></b>
  <label>Start <input type="number" id="cps" step="0.05" min="0"></label>
  <label>Length <input type="number" id="cpl" step="0.05" min="0.1"></label>
  <label>Fade in <input type="number" id="cpi" step="0.1" min="0"></label>
  <label>Fade out <input type="number" id="cpo" step="0.1" min="0"></label>
  <label id="cpvw">Vol <input type="number" id="cpv" step="0.05" min="0" max="2"></label>
 </div>
 <div id="tls"><div id="tlin"></div></div>
</footer>
</div>

<div id="cm" hidden></div>
<div id="st"></div>

<div id="nm_md" class="mdl" hidden><div class="mc">
 <div class="row keep" style="justify-content:space-between"><h4 style="font-size:16px">New project</h4><button class="b" id="nx" aria-label="Close new project dialog" style="min-height:30px;padding:0 8px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
 <input type="text" id="nn" placeholder="Project name">
 <label class="row">Template <select id="nt" style="flex:1"></select></label>
 <label class="row">Format <select id="na" style="flex:1"><option value="1.7778">9:16 — Reels / TikTok / Shorts</option><option value="1">1:1 — Square</option><option value="1.25">4:5 — Instagram post</option><option value="0.5625">16:9 — YouTube</option></select></label>
 <button class="big" id="ng" style="width:100%">Create project</button>
</div></div>

<div id="md" hidden><div class="mc">
 <div class="row keep" style="justify-content:space-between"><h4 style="font-size:16px">Export video</h4><button class="b" id="xc" aria-label="Close export dialog" style="min-height:30px;padding:0 8px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
 <label class="row">Preset <select id="xpre" style="flex:1"><option value="">Custom</option><option value="ig">Instagram Reels · 1080×1920 · 30 fps</option><option value="tt">TikTok · 1080×1920 · 30 fps</option><option value="ys">YouTube Shorts · 1080×1920 · 60 fps</option><option value="y1">YouTube 1080p · 60 fps</option><option value="y2">YouTube 1440p · 60 fps</option><option value="y4">YouTube 4K · 30 fps</option></select></label>
 <div class="row keep"><label>From (s) <input type="number" id="xs" value="0" min="0" step="0.5" style="width:78px"></label><button class="b" id="xs2">Playhead</button></div>
 <div class="row keep"><label>To (s) <input type="number" id="xe" value="25" min="0" step="0.5" style="width:78px"></label><button class="b" id="xe2">Playhead</button></div>
 <details class="acc">
  <summary>Advanced settings</summary>
  <div class="acc-b">
   <div class="row">
    <label>Quality <select id="xr"><option value="1280">HD (1280)</option><option value="1920" selected>Full HD (1920)</option><option value="2560">2K (2560)</option><option value="3840">4K (3840)</option></select></label>
    <label>FPS <select id="xf"><option value="24">24</option><option value="30">30</option><option value="60" selected>60</option><option value="90">90</option><option value="120">120</option></select></label>
   </div>
   <label class="row">Engine <select id="xmode2" style="flex:1"><option value="smooth">Smooth — frame by frame</option><option value="live">Real-time (compatible)</option></select></label>
   <label class="tg">Compatibility mode<input type="checkbox" id="xcom" checked></label>
   <p class="hint" id="xcm"></p>
  </div>
 </details>
 <div class="row"><button class="b" id="xp" style="flex:1">▶ Preview range</button><button class="b p" id="xb" style="flex:1">Export video</button></div>
 <div id="xres" hidden><p class="hint" id="xrt" style="color:var(--ink)"></p><div class="row"><button class="b p" id="xsh">Share / Save</button><button class="b" id="xdl2"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Download</button></div><p class="hint" id="xshh"></p></div>
 <p class="hint" id="xm">Smooth engine renders frame by frame via WebCodecs to H.264 + AAC MP4. Keep this tab open while exporting.</p>
</div></div>
`;
