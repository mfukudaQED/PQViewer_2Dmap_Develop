// SPDX-License-Identifier: MPL-2.0
// Independent X/Y grid and zero-line controls, reusing the original setting owners.
import { makeVisibilityStrip } from "./framed-inspector.js";

export function mountGridPanel({group,detailItems}){
 const doc=group.ownerDocument,el=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const grid=group.querySelector(":scope > .grid"),head=group.querySelector(":scope > h4"),help=head.querySelector(".helpBtn");
 group.classList.add("pqGridPanel","pqFramedInspector");grid.dataset.pqvGridLayout="1";head.querySelector(".grpToggle").hidden=true;
 head.addEventListener("click",e=>{if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}},true);
 const tabs=el("div","pqTabs pqDetailStrip pqGridTabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Grid and zero line sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map(),ranges=[],blocks=[],rows=[],pickers=[];let selected="All";
 const find=k=>grid.querySelector('[data-setting="'+k+'"]');
 function row(k,text){
  const c=find(k),l=c.closest("label");for(const n of [...l.childNodes])if(n.nodeType===3)n.remove();
  if(c.type==="checkbox")l.append(doc.createTextNode(" "+text));else l.insertBefore(doc.createTextNode(text+" "),c);
  c.setAttribute("aria-label",c.type==="checkbox"?text:k.replace(/([a-z])([A-Z])/g,"$1 $2"));return l;
 }
 makeVisibilityStrip(tabs,[
  [row("xGridShow","X grid"),row("xZeroShow","X zero")],
  [row("yGridShow","Y grid"),row("yZeroShow","Y zero")]
 ]);
 function section(key){const p=el("section","pqvGridSection pqFramedMajor");p.dataset.gridTab=key;p.append(el("h5","pqvGridCaption pqFramedMajorTitle",key));grid.append(p);panes.set(key,p);return p;}
 function block(p,title){const b=el("fieldset","pqvGridBlock pqFramedFieldset");b.append(el("legend","pqvGridSubcaption",title));p.append(b);blocks.push(b);return b;}
 function slider(k,title){
  const c=find(k),l=row(k,""),wrap=el("div","pqvGridSliderRow"),caption=el("span","pqvGridSliderCaption",title),range=el("input","pqvGridRange");
  range.type="range";range.min=c.min;range.max=c.max;range.step=c.step||"1";range.setAttribute("aria-label",c.getAttribute("aria-label")+" slider");
  l.classList.add("pqvGridSliderLabel");l.prepend(caption);l.before(wrap);wrap.append(l,range);c.classList.add("pqvGridNumber");
  let committed=c.value;const paint=()=>range.style.setProperty("--pqvGridFill",100*(Number(range.value)-Number(range.min))/(Number(range.max)-Number(range.min))+"%");
  const sync=()=>{if(c.value!==""){range.value=c.value;committed=c.value;}paint();};ranges.push({label:l,wrap,sync});
  c.addEventListener("change",sync);range.addEventListener("input",()=>{c.value=range.value;paint();});
  range.addEventListener("pointercancel",()=>{c.value=committed;sync();});range.addEventListener("change",()=>{c.value=range.value;c.dispatchEvent(new (c.ownerDocument.defaultView.Event)("change",{bubbles:true}));sync();});sync();return wrap;
 }
 function linePicker(prefix){
  const c=find(prefix+"Style"),l=row(prefix+"Style",""),picker=el("div","stylePicker pqGridPicker"),button=el("button","stylePickerBtn"),menu=el("div","stylePickerMenu pqGridLineMenu");
  // Use high-contrast neutral samples so white and pale line colors remain legible.
  const preview=kind=>{const svg=doc.createElementNS("http://www.w3.org/2000/svg","svg"),path=doc.createElementNS(svg.namespaceURI,"path");
   svg.setAttribute("class","pqGridLinePreview");svg.setAttribute("viewBox","0 0 64 16");svg.setAttribute("aria-hidden","true");
   path.setAttribute("d","M2 8 H62");path.setAttribute("stroke","currentColor");path.setAttribute("stroke-width",Math.max(.8,Math.min(6,Number(find(prefix+"Width").value)||1)));path.setAttribute("fill","none");
   const dash=Number(find(prefix+"Dash").value),gap=Number(find(prefix+"Gap").value),dot=Number(find(prefix+"Dot").value);
   const pattern=kind==="dashed"?[dash,gap]:kind==="dotted"?[dot,gap]:kind==="dashdot"?[dash,gap,dot,gap]:[];
   if(pattern.length)path.setAttribute("stroke-dasharray",pattern.join(" "));svg.append(path);return svg;
  };
  const names={solid:"Solid",dashed:"Dashed",dotted:"Dotted",dashdot:"Dash-dot"};
  c.classList.add("nativeHiddenSelect");button.type="button";button.setAttribute("aria-label",c.getAttribute("aria-label"));button.setAttribute("aria-expanded","false");menu.id="pqGridLineMenu-"+prefix;button.setAttribute("aria-controls",menu.id);menu.hidden=true;
  l.prepend(el("span","pqGridStyleLabel","Style"));l.append(picker);picker.append(button,menu);
  function close(){menu.hidden=true;button.setAttribute("aria-expanded","false");}
  for(const o of c.options){const b=el("button","stylePickerItem");b.type="button";b.dataset.gridStyle=o.value;b.setAttribute("aria-label",names[o.value]);b.onclick=e=>{e.preventDefault();e.stopPropagation();c.value=o.value;c.dispatchEvent(new (c.ownerDocument.defaultView.Event)("change",{bubbles:true}));close();button.focus({preventScroll:true});};menu.append(b);}
  let lastPreview="";
  function sync(){const signature=[c.value,...["Width","Dash","Gap","Dot"].map(k=>find(prefix+k).value)].join("|");if(signature===lastPreview)return;lastPreview=signature;const name=names[c.value]||c.value;button.replaceChildren(el("span","pqGridStyleName",name),preview(c.value),el("span","pqGridChevron","▾"));button.title=name;
   for(const b of menu.children){const v=b.dataset.gridStyle;b.replaceChildren(el("span","",names[v]||v),preview(v));b.classList.toggle("active",v===c.value);b.setAttribute("aria-pressed",String(v===c.value));}}
  button.onclick=e=>{e.preventDefault();e.stopPropagation();const open=menu.hidden;for(const x of pickers)x.close();menu.hidden=!open;button.setAttribute("aria-expanded",String(open));};
  picker.addEventListener("keydown",e=>{if(e.key==="Escape"&&!menu.hidden){e.preventDefault();e.stopPropagation();close();button.focus({preventScroll:true});}});
  pickers.push({picker,close,sync});return l;
 }
 for(const axis of ["x","y"]){
  const p=section(axis.toUpperCase()+" axis");
  for(const type of ["Grid","Zero"]){
   const prefix=axis+type,b=block(p,type==="Grid"?"Grid":"Zero line"),pattern=el("div","pqvGridPattern");
   b.append(row(prefix+"Color","Color"),slider(prefix+"Width","Width"),linePicker(prefix));
   for(const [suffix,name] of [["Dash","Dash"],["Gap","Gap"],["Dot","Dot"]])pattern.append(row(prefix+suffix,name));
   b.append(pattern);rows.push(pattern);
  }
 }
 for(const sub of grid.querySelectorAll(":scope > .subgrp"))sub.remove();
 const hint=el("p","pqvGridNote","Line appearance: Advanced.");grid.append(hint);
 for(const name of ["All","X axis","Y axis"]){const b=el("button","",name);b.type="button";b.dataset.gridSection=name;b.onclick=()=>select(name);buttons.set(name,b);tabs.append(b);}
 function available(p){return detailItems.some(x=>p.contains(x.item)&&x.key&&!x.item.classList.contains("detailHidden"));}
 function select(name){if(!buttons.has(name))return;selected=name;for(const x of pickers)x.close();for(const [k,b] of buttons)b.setAttribute("aria-pressed",String(k===name));updateDetail();}
 function selectFor(item){for(const [k,p] of panes)if(p.contains(item)){select(k);return;}}
 function updateDetail(){
  for(const r of ranges)r.wrap.hidden=r.label.classList.contains("detailHidden");for(const r of rows)r.hidden=!available(r);for(const b of blocks)b.hidden=!available(b);
  let any=false;for(const [k,p] of panes){p.hidden=(selected!=="All"&&selected!==k)||!available(p);any||=!p.hidden;}hint.hidden=any;
 }
 function syncControls(){for(const r of ranges)r.sync();for(const p of pickers)p.sync();}
 const outside=e=>{for(const x of pickers)if(!x.picker.contains(e.target))x.close();};let activeDoc=doc;activeDoc.addEventListener("pointerdown",outside);
 let closeHelp=null;
 if(help){
  help.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M9.2 9.4a2.8 2.8 0 1 1 4.4 2.3c-1.3.8-1.6 1.3-1.6 2.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>';
  help.title="Grid / Zero lines help";help.setAttribute("aria-label","Grid / Zero lines help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Grid / Zero lines help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","Grid / Zero lines"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["X and Y grid","Draw grid lines at the major tick coordinates of each axis, independently of the other axis."],
    ["Zero lines","Draw the line at x = 0 or y = 0 when it is within the visible range. A logarithmic axis cannot show its zero line."],
    ["Line appearance","Set color, width, and one of the four existing line patterns. Dash, gap and dot lengths are in pixels; the values are retained when choosing other styles. The preview uses a contrasting neutral color; the separate color swatch controls the plotted line."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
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


 function ownerChanged(){const next=group.ownerDocument;if(next!==activeDoc){closeHelp?.();for(const p of pickers)p.close();activeDoc.removeEventListener("pointerdown",outside);activeDoc=next;activeDoc.addEventListener("pointerdown",outside);}}
 select("All");syncControls();
 return {select,selectFor,updateDetail,ownerChanged,syncControls,open(){select(selected);}};
}
