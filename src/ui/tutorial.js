// SPDX-License-Identifier: MPL-2.0
// Keep the tutorial on the actual interface; never change scientific data or settings.
const step = (title, body, key, target) => ({title, body, key, target});
const common = [
 step("Find your tools","Quick Access shows your favorite plugins. Customize the tile list to add, remove or reorder shortcuts. The left icon rail always gives access to every plugin.","quick",'[data-key="quick"]'),
 step("Control Panel","Use the gear icon to show or hide the panel. Basic keeps frequent controls visible; Advanced and Expert reveal details. Search jumps directly to a setting. All shows the sections together, and ? opens plugin help.","file","#controlSearchToggle"),
 step("Open and organize plots","Plot Manager → Plots adds, duplicates or selects plots. Layout arranges up to eight plots with independent horizontal and vertical spacing. Row or column 0 selects automatic placement.","plot",'[data-plot-section="Plots"]'),
 step("Color Map","Use Source to select the mapped quantity, Palette for the colors, and Range for scaling and limits. Use a fixed common range to compare values across plots.","map",'[data-map-section="Source"]'),
 step("Contour","Show contours in Levels; adjust divisions, manual values and zero emphasis. Line sets the contour color, width and dash style.","contour",'[data-contour-section="Levels"]'),
 step("Vector, tensor and atoms","Use Vector or Tensor for glyph shape and length; Color independently sets their color and range. Atoms controls the atom overlay. Direction-only views can use equal lengths.","vector",'[data-glyph-section="Vector"]'),
 step("Axes and grid","Axes controls labels, TeX, ticks and figure geometry. Grid / Zero lines controls grid lines and zero lines. Set axis labels and units to match the data.","axes",'[data-axes-section="X axis"]'),
 step("Colorbars","Set the map and glyph colorbars independently in the Map and Glyph tabs. Adjust the position and label formatting to show the mapped physical quantity and units.","colorbars",'[data-colorbars-section="Map"]'),
 step("Inspect and annotate","Marks / Mouse provides plot inspection and mouse modes. The keyboard icon above the plot lists shortcuts. Text box adds annotations; drag the text and its rotation or resize handles to position it.","mouse",'[data-nav-key="mouse"]'),
 step("Playback","Animation / Playback selects and plays loaded datasets in order. Use matching coordinates and fixed color ranges when comparing frames.","play",'[data-animation-section="Playback"]'),
 step("Export your figure","Export / Config → Image controls PNG pixels and PDF width. Data exports CSV, Config stores plot settings, and Style stores appearance only. The bottom Export menu gives quick access to PNG, PDF and Config.","export",'[data-export-section="Image"]')
];

export function mountTutorial({panel,openPanel,linkedMode=false}) {
 const $=id=>document.getElementById(id),dialog=$("guideDialog");
 // The panel can subsequently be detached; the tutorial itself stays in the plot window.
 if(!dialog)return;
 const previous=$("guidePrev"), next=$("guideNext"),close=$("guideClose"),hint=$("guideHint");
 const ring=document.createElement("div");ring.className="pqTutorialSpot";ring.hidden=true;ring.setAttribute("aria-hidden","true");document.body.append(ring);
 const initial=linkedMode
  ?step("Live Slice","The Linked Slice header shows the connection to 3DXR and the currently selected map data. 3DXR controls physical slice position; 2Dmap controls drawing style and export. For independent files, use Open → Open standalone 2Dmap.",null,"#liveSliceBar")
  :step("Get started","Open or drop a supported field file. Formats lists the supported inputs. To explore without your own data, use the bottom Open menu → Demo and choose a scalar, contour, vector or tensor example.",null,"#pqvQuickOpen");
 const file=linkedMode
  ?step("Linked data","File / Data → Datasets shows the linked data available in the plot. New slice values are received from 3DXR and existing styles are preserved. CSV export requires a current Full result.","file",'[data-file-section="Datasets"]')
  :step("File / Data","Use Files to open data or a demo; Format and Matrix configure how input is interpreted. Datasets lets you choose the data in the active plot and export numerical CSV. Check physical quantity, units and coordinate units.","file",'[data-file-section="Files"]');
 const steps=[initial,...common.slice(0,2),file,...common.slice(2)];
 let index=0, origin=null, anchor=null, frame=0, generation=0, saved=null, userNavigated=false;
 function visible(el){
  if(!el||el.ownerDocument!==document||!el.isConnected||!el.getClientRects().length)return false;
  const r=el.getBoundingClientRect(),s=getComputedStyle(el);
  return s.visibility!=="hidden"&&r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth;
 }
 function reposition(){
  if(!dialog.open)return;
  const vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight,pad=10;
  const w=dialog.offsetWidth,h=dialog.offsetHeight;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,Math.max(lo,hi)));
  const t=visible(anchor)?anchor.getBoundingClientRect():null;
  if(t){
   const x=clamp(t.left-4,0,vw),y=clamp(t.top-4,0,vh);
   const right=clamp(t.right+4,x,vw),bottom=clamp(t.bottom+4,y,vh);
   Object.assign(ring.style,{left:x+"px",top:y+"px",width:(right-x)+"px",height:(bottom-y)+"px"});
   ring.hidden=false;
  }else ring.hidden=true;
  const corners=[[pad,pad],[vw-w-pad,pad],[pad,vh-h-pad],[vw-w-pad,vh-h-pad]];
  const pane=panel.ownerDocument===document&&panel.open&&panel.contains(anchor)?panel.getBoundingClientRect():null;
  const docked=pane&&vw>760&&pane.left>w+2*pad;
  const mobilePane=pane&&vw<=760;
  const candidates=t?[
   ...(docked?[[pane.left-w-14,t.top]]:[]),
   [t.left-w-14,t.top],[t.right+14,t.top],[t.left,t.bottom+14],[t.left,t.top-h-14],...corners
  ]:corners;
  const overlap=(a,b)=>Math.max(0,Math.min(a+w,t.right+8)-Math.max(a,t.left-8))*Math.max(0,Math.min(b+h,t.bottom+8)-Math.max(b,t.top-8));
  let best=null;
  for(const p of candidates){
   const a=clamp(p[0],pad,vw-w-pad),b=clamp(p[1],pad,vh-h-pad);
   const distance=t?Math.hypot(a+w/2-(t.left+t.right)/2,b+h/2-(t.top+t.bottom)/2):0;
   // Keep the selected inspector unobstructed on desktop. On mobile, use the
   // opposite edge of the screen so the highlighted controls remain accessible.
   const paneOverlap=docked?Math.max(0,Math.min(a+w,pane.right)-Math.max(a,pane.left))*Math.max(0,Math.min(b+h,pane.bottom)-Math.max(b,pane.top)):0;
   const mobilePenalty=mobilePane?(t.top+t.height/2<vh/2?Math.abs(b-(vh-h-pad)):Math.abs(b-pad))*10:0;
   const score=t?overlap(a,b)*1e4+paneOverlap*100+mobilePenalty+distance:0;
   if(!best||score<best.score)best={a,b,score};
  }
  Object.assign(dialog.style,{left:best.a+"px",top:best.b+"px"});
 }
 function schedule() {
  if(!dialog.open||frame)return;
  frame=requestAnimationFrame(()=>{frame=0;reposition();});
 }
 function showStep(i){
  index=Math.max(0,Math.min(i,steps.length-1));const s=steps[index],revision=++generation;
  $("guideProgress").textContent=(index+1)+" / "+steps.length;
  const progress=$("guideMeter");progress.max=steps.length;progress.value=index+1;
  $("guideTitle").textContent=s.title;$("guideBody").textContent=s.body;
  previous.disabled=index===0;next.textContent=index===steps.length-1?"Done":"Next";
  hint.hidden=true;anchor=null;ring.hidden=true;
  if(s.key&&panel.ownerDocument!==document){
   hint.textContent="Use the detached Control Panel window, or click the gear icon to return it to this viewer.";
   hint.hidden=false;anchor=$("controlToggle");schedule();return;
  }
  if(s.key){
   if(!panel.open)$("controlToggle")?.click();
   if(s.key==="quick"){
    const quick=panel.querySelector('[data-key="quick"]');
    if(quick&&quick.getAttribute("aria-pressed")!=="true")quick.click();
   }else openPanel(s.key);
  }else if(!linkedMode&&matchMedia("(max-width:760px)").matches&&panel.ownerDocument===document&&panel.open){
   $("controlToggle")?.click();
  }
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!dialog.open||revision!==generation)return;
   const target=s.target?document.querySelector(s.target):null;
   const fallback=s.key?panel.querySelector('[data-key="'+s.key+'"]'):null;
   anchor=target&&target.getClientRects().length?target:fallback;
   if(anchor){const r=anchor.getBoundingClientRect();if(!visible(anchor)||r.top<0||r.bottom>innerHeight)anchor.scrollIntoView({block:"nearest",inline:"nearest"});}
   if(!visible(anchor))anchor=visible(fallback)?fallback:$("controlToggle");
   schedule();
   next.focus({preventScroll:true});
  }));
  schedule();
 }
 function open(){
  if(dialog.open){next.focus({preventScroll:true});return;}
  // The hidden source guide is invoked by both the welcome card and a quick-menu proxy.
  origin=document.activeElement;
  saved={x:scrollX,y:scrollY,open:panel.open,owner:panel.ownerDocument,key:panel.querySelector('[data-key][aria-pressed="true"]:not([data-key="menu"])')?.dataset.key};
  userNavigated=false;dialog.show();showStep(0);
  queueMicrotask(()=>{if(dialog.open)next.focus({preventScroll:true});});
 }
 $("guide").onclick=open;
 previous.onclick=()=>{showStep(index-1);next.focus({preventScroll:true});};
 next.onclick=()=>index===steps.length-1?dialog.close():showStep(index+1);
 close.onclick=()=>dialog.close();
 dialog.addEventListener("close",()=>{
  generation++;ring.hidden=true;anchor=null;
  if(frame)cancelAnimationFrame(frame);frame=0;
  if(saved&&saved.owner===document&&panel.ownerDocument===document&&!userNavigated){
   if(panel.open!==saved.open)$("controlToggle")?.click();
   if(saved.open&&saved.key==="quick"){
    const quick=panel.querySelector('[data-key="quick"]');
    if(quick&&quick.getAttribute("aria-pressed")!=="true")quick.click();
   }else if(saved.open&&saved.key)openPanel(saved.key);
   scrollTo(saved.x,saved.y);
  }
  saved=null;
  if(visible(origin))origin.focus({preventScroll:true});
  else if(visible($("pqvQuickOpen")))$("pqvQuickOpen").focus({preventScroll:true});
  else $("controlToggle")?.focus({preventScroll:true});
  origin=null;
 });
 document.addEventListener("click",e=>{
  if(dialog.open&&e.isTrusted&&!dialog.contains(e.target)&&e.target.closest('#controlToggle,.pqNavRail,.pqLauncherInline,.pqTabs,#controlSearchToggle'))userNavigated=true;
 },true);
 document.addEventListener("keydown",e=>{
  if(dialog.open&&e.key==="Escape"&&!document.querySelector("dialog:modal")){
   e.preventDefault();e.stopImmediatePropagation();dialog.close();
  }
 },true);
 dialog.addEventListener("keydown",e=>{
  if(e.key==="ArrowLeft"&&!previous.disabled){e.preventDefault();showStep(index-1);}
  else if(e.key==="ArrowRight"){e.preventDefault();next.click();}
 });
 addEventListener("resize",schedule);document.addEventListener("scroll",schedule,true);
 new ResizeObserver(schedule).observe(dialog);
}
