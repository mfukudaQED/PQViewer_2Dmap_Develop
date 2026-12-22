// SPDX-License-Identifier: MPL-2.0

// Reuse the original command, expression, and field operations.
export function mountCommandExpression({group,refs,detailItems}){
 const doc=group.ownerDocument;
 const el=(tag,cls,text)=>{
  const node=doc.createElement(tag);
  if(cls)node.className=cls;
  if(text)node.textContent=text;
  return node;
 };
 const head=group.querySelector(":scope > h4"),grid=group.querySelector(":scope > .grid");
 const help=head.querySelector(".helpBtn");
 group.classList.add("pqCommandPanel","pqFramedInspector");
 grid.dataset.pqvCommandPanelLayout="1";
 head.querySelector(".grpToggle").hidden=true;
 head.addEventListener("click",e=>{
  if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 const tabs=el("div","pqTabs pqDetailStrip pqCommandPanelTabs");
 tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Command and expression sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map();
 let selected="All";
 function section(name){
  const pane=el("section","pqvCommandPanelSection pqFramedMajor");
  pane.dataset.commandTab=name;pane.append(el("h5","pqFramedMajorTitle",name));
  grid.append(pane);panes.set(name,pane);return pane;
 }
 function label(control,title){
  const row=control.closest("label");
  for(const node of [...row.childNodes])if(node.nodeType===3)node.remove();
  row.prepend(doc.createTextNode(title+" "));
  return row;
 }

 const command=section("Command"),field=section("Field"),transform=section("Transform");
 const editor=label(refs.commandText,"Commands");
 // The pre-existing detail index ignores textarea controls; keep its level but expose its ID to search.
 const editorEntry=detailItems.find(entry=>entry.item===editor);
 if(editorEntry)editorEntry.key=refs.commandText.id;
 editor.classList.add("pqvCommandEditor");
 refs.commandText.setAttribute("aria-label","Commands");
 for(const node of [...editor.childNodes])if(node.nodeType===3)node.remove();
 command.append(editor,refs.runCommand);
 const originalSub=refs.fieldExpression.closest(".subgrp"),originalNote=originalSub.querySelector(".small");
 const expression=label(refs.fieldExpression,"f(x, y)");
 expression.classList.add("pqvCommandEditor");
 field.append(expression);
 const domain=el("fieldset","pqFramedFieldset"),frames=[domain];
 domain.append(el("legend","","Grid domain"));
 field.append(domain,refs.generateField);
 const rows=[];
 function pair(parent,title,a,b){
  const row=el("div","pqvCommandPair"),heading=el("span","pqvCommandPairTitle",title);
  row.append(heading,a,b);parent.append(row);rows.push({row,items:[a,b]});
 }
 for(const axis of ["X","Y"]){
  const min=refs["expr"+axis+"Min"],max=refs["expr"+axis+"Max"];
  min.setAttribute("aria-label",axis+" minimum");max.setAttribute("aria-label",axis+" maximum");
  pair(domain,axis,label(min,"Min"),label(max,"Max"));
 }
 refs.exprNX.setAttribute("aria-label","X grid points");refs.exprNY.setAttribute("aria-label","Y grid points");
 pair(domain,"Points",label(refs.exprNX,"X"),label(refs.exprNY,"Y"));
 const transformEditor=label(refs.transformExpression,"g(x, y, v)");
 transformEditor.classList.add("pqvCommandEditor");
 transform.append(transformEditor);
 const output=el("fieldset","pqFramedFieldset");
 output.append(el("legend","","Output"),label(refs.transformQuantity,"Quantity"),label(refs.transformUnit,"Unit"));
 frames.push(output);transform.append(output,refs.transformField);
 // The old collapsible section contains only its heading and reference note after relocation.
 // Original Save/Load Style nodes already belong to Export / Config.
 originalSub.remove();
 const hint=el("p","pqvCommandHint","Select Advanced for commands and expressions.");
 grid.append(hint);
 for(const name of ["All","Command","Field","Transform"]){
  const button=el("button","",name);
  button.type="button";button.dataset.commandSection=name;button.onclick=()=>select(name);
  buttons.set(name,button);tabs.append(button);
 }
 function available(pane){return detailItems.some(({item,key})=>key&&pane.contains(item)&&!item.classList.contains("detailHidden"));}
 function updateDetail(){
  for(const {row,items} of rows)row.hidden=items.every(item=>item.classList.contains("detailHidden"));
  for(const frame of frames)frame.hidden=!available(frame);
  let any=false;
  for(const [key,pane] of panes){pane.hidden=(selected!=="All"&&selected!==key)||!available(pane);any||=!pane.hidden;}
  hint.hidden=any;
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
  help.title="Command / Expression help";help.setAttribute("aria-label","Command / Expression help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Command / Expression help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","Command / Expression"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["Command","Run the supported commands one per line. Set xlabel, ylabel, title, or cblabel with double quotes; set xrange, yrange, or cbrange with [min:max]; use plot expression to generate a field, or reset view to fit. Lines starting with # are comments."],
    ["Field","Generate a scalar grid from f(x, y) with ordered X/Y ranges and 2–512 points per axis. "+originalNote.textContent],
    ["Transform","Use g(x, y, v), where v is the current scalar value. Enter the output quantity and unit (or unknown); the result is a new dataset and the source remains intact."],
    ["Linked Slice","Open standalone 2Dmap to generate or transform fields."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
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
