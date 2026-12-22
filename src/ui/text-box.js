// SPDX-License-Identifier: MPL-2.0
import {makeVisibilityStrip} from "./framed-inspector.js";

// Rearrange the original annotation controls without changing plot interactions.
export function mountTextBox({group,refs}){
 const doc=group.ownerDocument;
 const el=(tag,cls,text)=>{
  const node=doc.createElement(tag);
  if(cls)node.className=cls;
  if(text)node.textContent=text;
  return node;
 };
 const head=group.querySelector(":scope > h4"),grid=group.querySelector(":scope > .grid");
 const help=head.querySelector(".helpBtn");
 group.classList.add("pqTextBox","pqFramedInspector");
 grid.dataset.pqvTextBoxLayout="1";
 head.querySelector(".grpToggle").hidden=true;
 head.addEventListener("click",e=>{
  if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 const tabs=el("div","pqTabs pqDetailStrip pqTextBoxTabs");
 tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Text box sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map();
 let selected="All";
 function section(name){
  const pane=el("section","pqvTextBoxSection pqFramedMajor");
  pane.dataset.textTab=name;pane.append(el("h5","pqFramedMajorTitle",name));
  grid.append(pane);panes.set(name,pane);return pane;
 }
 function label(control,title){
  const row=control.closest("label");
  for(const node of [...row.childNodes])if(node.nodeType===3)node.remove();
  row.prepend(doc.createTextNode(title+" "));
  return row;
 }
 const find=key=>grid.querySelector('[data-setting="'+key+'"]');

 const originalNote=grid.querySelector(".small");originalNote.hidden=true;
 const setting=(key,title)=>label(find(key),title);
 const visibility=makeVisibilityStrip(tabs,[[setting("annotationShow","Show selected box")]]);
 const toolbar=el("div","pqvTextBoxToolbar"),actions=el("div","pqvTextBoxActions");
 visibility.after(toolbar);
 toolbar.append(label(refs.annotationTarget,"Target"),actions);
 actions.append(refs.addAnnotation,refs.removeAnnotation);
 const text=section("Text");
 const textRow=setting("annotation","Text");
 textRow.classList.add("pqvTextBoxContentRow");
 textRow.querySelector("input").setAttribute("aria-label","Text");
 for(const node of [...textRow.childNodes])if(node.nodeType===3)node.remove();
 text.append(textRow);
 const position=section("Position"),appearance=section("Appearance"),frames=[];
 function pair(parent,title,subjects){
  const frame=el("fieldset","pqFramedFieldset"),fields=el("div","pqvTextBoxPair");
  frame.append(el("legend","",title),fields);fields.append(...subjects);parent.append(frame);frames.push({frame,fields});
 }
 const x=setting("annotationX","X"),y=setting("annotationY","Y");
 x.querySelector("input").setAttribute("aria-label","X position (plot fraction)");
 y.querySelector("input").setAttribute("aria-label","Y position (plot fraction)");
 pair(position,"Plot fractions",[x,y]);
 position.append(setting("annotationRotation","Rotation (°)"));
 const sx=setting("annotationScaleX","X"),sy=setting("annotationScaleY","Y");
 sx.querySelector("input").setAttribute("aria-label","X scale");
 sy.querySelector("input").setAttribute("aria-label","Y scale");
 pair(position,"Scale",[sx,sy]);
 appearance.append(setting("annotationFont","Font"),setting("annotationSize","Font size"),
                   setting("annotationColor","Color"),setting("annotationFrame","Frame"));
 for(const name of ["All","Text","Position","Appearance"]){
  const button=el("button","",name);
  button.type="button";button.dataset.textSection=name;button.onclick=()=>select(name);
  buttons.set(name,button);tabs.append(button);
 }
 function updateDetail(){
  for(const {frame,fields} of frames)frame.hidden=![...fields.children].some(row=>!row.classList.contains("detailHidden"));
 }
 function select(name){
  if(!buttons.has(name))return;
  selected=name;
  for(const [key,button] of buttons)button.setAttribute("aria-pressed",String(key===name));
  for(const [key,pane] of panes)pane.hidden=name!=="All"&&key!==name;
  updateDetail();
 }
 function selectFor(item){
  if(visibility.contains(item)||toolbar.contains(item))return;
  for(const [key,pane] of panes)if(pane.contains(item)){select(key);return;}
 }
 let closeHelp=null;
 if(help){
  help.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M9.2 9.4a2.8 2.8 0 1 1 4.4 2.3c-1.3.8-1.6 1.3-1.6 2.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>';
  help.title="Text box help";help.setAttribute("aria-label","Text box help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Text box help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","Text box"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["Text","Select the text box to edit in Target. Add and Delete affect the active plot. Each plot supports up to 32 text boxes. Use Show selected box to hide or show the selected box."],
    ["Math text","Use $...$ or \\( ... \\) to include equations in text. Font size is in pixels."],
    ["Position and scale",originalNote.textContent+" Enter rotation in degrees. Use the X/Y scale controls for precise sizing."],
    ["Appearance","Set font, size, color and frame. Editing handles do not appear in PNG or PDF exports."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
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
