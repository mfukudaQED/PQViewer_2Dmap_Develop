// SPDX-License-Identifier: MPL-2.0

// Reorganize dataset playback and frame export without replacing native controls.
export function mountAnimationPlayback({group,refs,detailItems}){
 const doc=group.ownerDocument;
 const el=(tag,cls,text)=>{
  const node=doc.createElement(tag);
  if(cls)node.className=cls;
  if(text)node.textContent=text;
  return node;
 };
 const head=group.querySelector(":scope > h4"),grid=group.querySelector(":scope > .grid");
 const help=head.querySelector(".helpBtn");
 group.classList.add("pqAnimationPanel","pqFramedInspector");
 grid.dataset.pqvAnimationPanelLayout="1";
 head.querySelector(".grpToggle").hidden=true;
 head.addEventListener("click",e=>{
  if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 const tabs=el("div","pqTabs pqDetailStrip pqAnimationPanelTabs");
 tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Animation and playback sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map();
 let selected="All";
 function section(name){
  const pane=el("section","pqvAnimationPanelSection pqFramedMajor");
  pane.dataset.animationTab=name;pane.append(el("h5","pqFramedMajorTitle",name));
  grid.append(pane);panes.set(name,pane);return pane;
 }
 function label(control,title){
  const row=control.closest("label");
  for(const node of [...row.childNodes])if(node.nodeType===3)node.remove();
  row.prepend(doc.createTextNode(title+" "));
  return row;
 }


 const playback=section("Playback"),output=section("Export");
 const originalNote=grid.querySelector(".small");
 originalNote.hidden=true;
 const buttonsRow=el("div","pqvAnimationTransport");
 function identify(button,name,text){
  button.textContent=text;button.title=name;button.setAttribute("aria-label",name);
  return button;
 }
 const seek=refs.animFrame;
 const canSeek=()=>!seek.disabled&&!/\/\s*0\s*$/.test(refs.animStatus.textContent);
 function endpoint(name,text,edge){
  const button=identify(el("button"),name,text);button.type="button";
  button.onclick=()=>{
   if(!canSeek())return;
   seek.value=seek[edge];
   seek.dispatchEvent(new (seek.ownerDocument.defaultView.Event)("input",{bubbles:true}));
  };
  return button;
 }
 const first=endpoint("First frame","|<","min"),last=endpoint("Last frame",">|","max");
 const syncTravel=()=>{first.disabled=last.disabled=!canSeek();};
 const travelObserver=new MutationObserver(syncTravel);
 travelObserver.observe(seek,{attributes:true,attributeFilter:["disabled"]});
 travelObserver.observe(refs.animStatus,{childList:true,characterData:true,subtree:true});
 syncTravel();
 buttonsRow.append(first,identify(refs.animPrev,"Previous frame","<"),refs.animPlay,
                   identify(refs.animNext,"Next frame",">"),last);
 const scrubber=label(seek,"");
 scrubber.classList.add("pqvAnimationScrubber");
 scrubber.append(refs.animStatus);
 seek.setAttribute("aria-label","Frame");seek.setAttribute("aria-describedby","animStatus");
 const settings=el("div","pqvAnimationOptions");
 const fps=label(refs.animFps,"FPS"),loop=label(refs.animLoop,"Loop");
 settings.append(fps,loop);
 playback.append(scrubber,buttonsRow,settings);
 output.append(refs.animExport);
 const hint=el("p","pqvAnimationHint","Select Advanced to export PNG frames.");
 grid.append(hint);
 for(const name of ["All","Playback","Export"]){
  const button=el("button","",name);
  button.type="button";button.dataset.animationSection=name;button.onclick=()=>select(name);
  buttons.set(name,button);tabs.append(button);
 }
 function available(pane){return detailItems.some(({item,key})=>key&&pane.contains(item)&&!item.classList.contains("detailHidden"));}
 function updateDetail(){
  settings.hidden=fps.classList.contains("detailHidden")&&loop.classList.contains("detailHidden");
  const exportAvailable=available(output);
  playback.hidden=selected==="Export";output.hidden=selected==="Playback"||!exportAvailable;
  hint.hidden=selected!=="Export"||exportAvailable;
 }
 function select(name){
  if(!buttons.has(name))return;
  selected=name;
  for(const [key,button] of buttons)button.setAttribute("aria-pressed",String(key===name));
  updateDetail();
 }
 function selectFor(item){
  for(const [key,pane] of panes)if(pane.contains(item)){select(key);return;}
 }
 let closeHelp=null;
 if(help){
  help.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M9.2 9.4a2.8 2.8 0 1 1 4.4 2.3c-1.3.8-1.6 1.3-1.6 2.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>';
  help.title="Animation / Playback help";help.setAttribute("aria-label","Animation / Playback help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Animation / Playback help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","Animation / Playback"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["Playback",originalNote.textContent+" Load at least two datasets to play. Use First, Previous, Next, Last or the frame slider to navigate; changing frame manually pauses playback. Use matching coordinate units and a fixed color range for comparisons."],
    ["Options","FPS sets playback speed from 1 to 30 when Play starts. Enable Loop to return to the start after the final frame."],
    ["PNG frames","Save the loaded datasets in order as a PNG sequence. The viewer restores the original plot when the export finishes, if the active plot has not changed. Playback and PNG sequence export are unavailable in Linked Slice. Open standalone 2Dmap to use them."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
   pop.append(header,body);owner.body.append(pop);help.setAttribute("aria-expanded","true");
   const position=(x,y)=>{pop.style.left=Math.max(12,Math.min(view.innerWidth-pop.offsetWidth-12,x))+"px";pop.style.top=Math.max(12,Math.min(view.innerHeight-pop.offsetHeight-12,y))+"px";};
   const resize=()=>{const r=pop.getBoundingClientRect();position(r.left,r.top);};
   const key=e=>{if(e.key==="Escape"&&(pop.contains(owner.activeElement)||help===owner.activeElement)){e.preventDefault();e.stopPropagation();closeHelp?.();}};
   closeHelp=()=>{pop.remove();help.setAttribute("aria-expanded","false");owner.removeEventListener("keydown",key,true);view.removeEventListener("resize",resize);closeHelp=null;if(help.isConnected)help.focus({preventScroll:true});};
   let drag=null;header.addEventListener("pointerdown",e=>{if(e.button!==0||e.target.closest("button"))return;e.preventDefault();const r=pop.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};header.setPointerCapture(e.pointerId);});header.addEventListener("pointermove",e=>{if(drag?.id===e.pointerId){e.preventDefault();position(e.clientX-drag.x,e.clientY-drag.y);}});for(const event of ["pointerup","pointercancel","lostpointercapture"])header.addEventListener(event,e=>{if(drag?.id===e.pointerId)drag=null;});
   close.onclick=()=>closeHelp?.();owner.addEventListener("keydown",key,true);view.addEventListener("resize",resize);const r=help.getBoundingClientRect(),panel=group.closest("#controlPanel").getBoundingClientRect(),beside=panel.left>=pop.offsetWidth+24;
   position(beside?panel.left-pop.offsetWidth-12:r.right-pop.offsetWidth,beside?r.top:r.bottom+7);close.focus({preventScroll:true});
  };
 }
 function ownerChanged(){closeHelp?.();}
 select("All");
 return {selectFor,updateDetail,ownerChanged,open(){select(selected);}};
}
