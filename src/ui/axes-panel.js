// SPDX-License-Identifier: MPL-2.0
// Present original axis and figure controls without changing their data bindings.
import { makeVisibilityStrip } from "./framed-inspector.js";

export function mountAxesPanel({group,refs,detailItems}){
 const doc=group.ownerDocument,el=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const grid=group.querySelector(":scope > .grid"),head=group.querySelector(":scope > h4"),help=head.querySelector(".helpBtn");
 group.classList.add("pqAxesPanel","pqFramedInspector");grid.dataset.pqvAxesLayout="1";
 head.querySelector(".grpToggle").hidden=true;
 head.addEventListener("click",e=>{if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}},true);
 const tabs=el("div","pqTabs pqDetailStrip pqAxesTabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Axes sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map(),pairs=[],blocks=[];let selected="All";
 const find=k=>grid.querySelector('[data-setting="'+k+'"],#'+k);
 function row(k,text){
  const c=find(k),l=c.closest("label");if(!l)return c;
  for(const n of [...l.childNodes])if(n.nodeType===3)n.remove();
  if(c.type==="checkbox")l.append(doc.createTextNode(" "+text));
  else l.insertBefore(doc.createTextNode(text+" "),c);
  c.setAttribute("aria-label",text);return l;
 }
 function section(key,title){const p=el("section","pqvAxesSection pqFramedMajor");p.dataset.axesTab=key;p.append(el("h5","pqvAxesCaption pqFramedMajorTitle",title));grid.append(p);panes.set(key,p);return p;}
 function block(p,title){const b=el("fieldset","pqvAxesBlock pqFramedFieldset");b.append(el("legend","pqvAxesSubcaption",title));p.append(b);blocks.push(b);return b;}
 function pair(p,title,a,b){const wrap=el("div","pqvAxesPair"),caption=el("span","pqvAxesPairTitle",title);wrap.append(caption,a,b);p.append(wrap);pairs.push(wrap);}
 const note=refs.logAxisInfo;note.classList.add("pqvAxesLogInfo");const visibility=makeVisibilityStrip(tabs,[
  [row("showAxes","Axes")],
  [row("xLabelShow","X label"),row("xTickShow","X ticks")],
  [row("yLabelShow","Y label"),row("yTickShow","Y ticks")]
 ]);
 visibility.after(note);
 const general=section("General","General");
 general.append(row("aspect","Aspect"),row("axisRange","Range"));
 pair(general,"X range",row("xMin","Min"),row("xMax","Max"));
 pair(general,"Y range",row("yMin","Min"),row("yMax","Max"));
 for(const axis of ["x","y"]){
  const p=section(axis.toUpperCase()+" axis",axis.toUpperCase()+" axis");
  p.append(row(axis+"Scale","Scale"));
  const log=block(p,"Logarithmic scale");
  log.append(row(axis+"LogBase","Base"),row(axis+"LogMajorStep","Exp. step (0=auto)"),row(axis+"LogMinorMode","Minor ticks"),row(axis+"LogMinorDiv","Subdivisions"));
  const label=block(p,"Label");label.append(row(axis+"Label","Text"));
  pair(label,"Offset",row(axis+"LabelDX","X"),row(axis+"LabelDY","Y"));
  const ticks=block(p,"Ticks");ticks.append(row(axis+"Ticks","Auto tick count"),row(axis+"Step","Major (0=auto)"),row(axis+"MinorStep","Minor (0=off)"),row(axis+"TickFormat","Format"),row(axis+"TickDigits","Digits"),row(axis+"TickDirection","Direction"));
  pair(ticks,"Length",row(axis+"TickLength","Major"),row(axis+"MinorLength","Minor"));
  ticks.append(row(axis==="x"?"topTicks":"rightTicks",axis==="x"?"Top ticks":"Right ticks"));
 }
 const figure=section("Figure","Figure");
 pair(figure,"Size",row("figureWidth","W"),row("figureHeight","H"));
 refs.figureHeight.title="Display height in pixels";refs.figureHeight.setAttribute("aria-label","Display height (px)");
 const fw=refs.figureWidth;fw.title="Display width in pixels (0 = auto)";fw.setAttribute("aria-label","Display width (0 = auto)");
 figure.append(row("figureLock","Lock figure aspect"),row("figureResize","Mouse resize"),refs.resetFigureSize,row("plotAspect","Plot W/H (0=auto)"));
 const margins=block(figure,"Margins (px)");
 pair(margins,"X",row("marginLeft","L"),row("marginRight","R"));
 pair(margins,"Y",row("marginTop","T"),row("marginBottom","B"));
 for(const k of ["xMin","xMax","yMin","yMax"])find(k).setAttribute("aria-label",k[0].toUpperCase()+" "+k.slice(1));
 for(const side of ["Left","Right","Top","Bottom"])find("margin"+side).setAttribute("aria-label",side+" margin (px)");
 for(const sub of grid.querySelectorAll(":scope > .subgrp"))sub.remove();
 const figureNote=el("p","pqvAxesNote","Select Advanced for figure size and Expert for margins.");figure.append(figureNote);
 for(const name of ["All","General","X axis","Y axis","Figure"]){const b=el("button","",name);b.type="button";b.dataset.axesSection=name;b.onclick=()=>select(name);buttons.set(name,b);tabs.append(b);}
 function available(p){return detailItems.some(x=>p.contains(x.item)&&x.key&&!x.item.classList.contains("detailHidden"));}
 function select(name){if(!buttons.has(name))return;selected=name;for(const [k,b] of buttons)b.setAttribute("aria-pressed",String(k===name));updateDetail();}
 function selectFor(item){if(item===note){select("General");return;}for(const [k,p] of panes)if(p.contains(item)){select(k);return;}}
 function updateDetail(){
  for(const p of pairs)p.hidden=!available(p);
  for(const p of blocks)p.hidden=!available(p);
  figureNote.hidden=available(figure);
  for(const [k,p] of panes)p.hidden=selected==="All"?!available(p):selected!==k;
  note.hidden=selected==="Figure";
 }
 let closeHelp=null;
 if(help){
  help.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M9.2 9.4a2.8 2.8 0 1 1 4.4 2.3c-1.3.8-1.6 1.3-1.6 2.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>';
  help.title="Axes help";help.setAttribute("aria-label","Axes help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Axes help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","Axes"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["General","Show or hide axes, choose physical equal aspect or free aspect, and use automatic or fixed coordinate ranges. Fixed bounds must be ordered and positive for logarithmic axes."],
    ["X / Y axis","Choose linear or logarithmic scale, log base and tick options. Zero exponent or major step uses automatic ticks; zero minor step disables linear minor ticks. Label offsets and tick lengths are in pixels. Labels, offsets, tick formats and lengths remain independently adjustable."],
    ["Figure","Width 0 uses automatic display width. Set height, lock the figure aspect, enable mouse resizing, or reset its size. Plot W/H 0 uses automatic plot aspect. Margins are available in Expert. These display controls are separate from export resolution."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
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
 return {select,selectFor,updateDetail,ownerChanged,open(){select(selected);}};
}
