// SPDX-License-Identifier: MPL-2.0
import {makeVisibilityStrip} from "./framed-inspector.js";

// Rearrange native controls and live readouts without changing plot interactions.
export function mountMarksMouse({group,refs,detailItems}){
 const doc=group.ownerDocument;
 const el=(tag,cls,text)=>{
  const node=doc.createElement(tag);
  if(cls)node.className=cls;
  if(text)node.textContent=text;
  return node;
 };
 const head=group.querySelector(":scope > h4"),grid=group.querySelector(":scope > .grid");
 const help=head.querySelector(".helpBtn");
 group.classList.add("pqMarksMouse","pqFramedInspector");
 grid.dataset.pqvMarksLayout="1";
 head.querySelector(".grpToggle").hidden=true;
 head.addEventListener("click",e=>{
  if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 const tabs=el("div","pqTabs pqDetailStrip pqMarksTabs");
 tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Marks and Mouse sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map();
 let selected="All";
 function section(name){
  const pane=el("section","pqvMarksSection pqFramedMajor");
  pane.dataset.marksTab=name;pane.append(el("h5","pqFramedMajorTitle",name));
  grid.append(pane);panes.set(name,pane);return pane;
 }
 function label(control,title){
  const row=control.closest("label");
  for(const node of [...row.childNodes])if(node.nodeType===3)node.remove();
  row.prepend(doc.createTextNode(title+" "));
  return row;
 }
 const find=key=>grid.querySelector('[data-setting="'+key+'"]');
 const visibility=makeVisibilityStrip(tabs,[[label(find("crosshair"),"Crosshair")]]);
 const view=section("View"),zoom=el("div","pqvMarksZoom");
 for(const [control,title] of [[refs.zoomOut,"Zoom out"],[refs.fit,"Fit plot"],[refs.zoomIn,"Zoom in"]]){
  control.setAttribute("aria-label",title);control.title=title;zoom.append(control);
 }
 view.append(zoom,label(find("zoomMode"),"Zoom mode"),label(find("dragMode"),"Drag mode"),refs.cursor);
 refs.cursor.tabIndex=0;
 const marks=section("Marks"),actions=el("div","pqvMarksActions");
 actions.append(label(refs.markMode,"Mark on click"),refs.clearMarks);
 const hint=el("p","pqvMarksHint","Select Advanced for marks.");
 marks.append(actions,refs.markList,hint);
 refs.markList.setAttribute("role","region");refs.markList.setAttribute("aria-label","Marks for the active plot");
 refs.markList.tabIndex=0;
 for(const name of ["All","View","Marks"]){
  const button=el("button","",name);
  button.type="button";button.dataset.marksSection=name;button.onclick=()=>select(name);
  buttons.set(name,button);tabs.append(button);
 }
 function updateDetail(){
  actions.hidden=![...actions.children].some(row=>!row.classList.contains("detailHidden"));
  const available=detailItems.some(({item,key})=>key&&marks.contains(item)&&!item.classList.contains("detailHidden"));
  hint.hidden=available;
  marks.hidden=selected==="View"||(selected==="All"&&!available);
 }
 function select(name){
  if(!buttons.has(name))return;
  selected=name;
  for(const [key,button] of buttons)button.setAttribute("aria-pressed",String(key===name));
  for(const [key,pane] of panes)pane.hidden=name!=="All"&&key!==name;
  updateDetail();
 }
 function selectFor(item){
  if(visibility.contains(item)){select("View");return;}
  for(const [key,pane] of panes)if(pane.contains(item)){select(key);return;}
 }
 let closeHelp=null;
 if(help){
  help.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M9.2 9.4a2.8 2.8 0 1 1 4.4 2.3c-1.3.8-1.6 1.3-1.6 2.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>';
  help.title="Marks / Mouse help";help.setAttribute("aria-label","Marks / Mouse help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Marks / Mouse help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","Marks / Mouse"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["Zoom and fit","Use the wheel to zoom, Shift+wheel to pan, or double-click / R to fit. Z selects zoom on both axes, X or Y restricts zoom to that axis, and O turns zoom off."],
    ["Drag and crosshair","Drag pans or draws a zoom rectangle, depending on Drag mode. Right-drag pans. C toggles the crosshair."],
    ["Marks","In Mark on click mode, a click inside a valid region stores the value shown there. Each plot holds up to 100 marks. Clear marks or M clears only the active plot."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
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
