// SPDX-License-Identifier: MPL-2.0
// Keep the original Map and Glyph setting owners, including the native offset sliders.
import { makeVisibilityStrip } from "./framed-inspector.js";
export function mountColorbarsPanel({group,detailItems}){
 const doc=group.ownerDocument,el=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const grid=group.querySelector(":scope > .grid"),head=group.querySelector(":scope > h4"),help=head.querySelector(".helpBtn");
 group.classList.add("pqColorbarsPanel","pqFramedInspector");grid.dataset.pqvColorbarsLayout="1";head.querySelector(".grpToggle").hidden=true;
 head.addEventListener("click",e=>{if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}},true);
 const tabs=el("div","pqTabs pqDetailStrip pqColorbarsTabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Colorbars sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map(),ranges=[],blocks=[];let selected="All";
 const find=k=>grid.querySelector('[data-setting="'+k+'"]');
 function row(k,text){const c=find(k),l=c.closest("label");for(const n of [...l.childNodes])if(n.nodeType===3)n.remove();if(c.type==="checkbox")l.append(doc.createTextNode(" "+text));else l.insertBefore(doc.createTextNode(text+" "),c);c.setAttribute("aria-label",text);return l;}
 function section(key,title){const p=el("section","pqvColorbarsSection pqFramedMajor");p.dataset.colorbarsTab=key;p.append(el("h5","pqvColorbarsCaption pqFramedMajorTitle",title));grid.append(p);panes.set(key,p);return p;}
 function block(p,title){const b=el("fieldset","pqvColorbarsBlock pqFramedFieldset");b.append(el("legend","pqvColorbarsSubcaption",title));p.append(b);blocks.push(b);return b;}
 function slider(k,title){
  const c=find(k),l=row(k,""),wrap=el("div","pqvColorbarsSliderRow"),caption=el("span","pqvColorbarsSliderCaption",title),isRange=c.type==="range",mirror=el("input",isRange?"pqvColorbarsNumber":"pqvColorbarsRange");
  mirror.type=isRange?"number":"range";mirror.min=c.min;mirror.max=c.max;mirror.step=c.step||"1";
  mirror.setAttribute("aria-label",title+(isRange?" value":" slider"));c.setAttribute("aria-label",title+(isRange?" slider":" value"));
  l.classList.add("pqvColorbarsSliderLabel");l.prepend(caption);l.before(wrap);wrap.append(l,mirror);
  const range=isRange?c:mirror,num=isRange?mirror:c;range.classList.add("pqvColorbarsRange");num.classList.add("pqvColorbarsNumber");
  if(isRange)wrap.classList.add("pqvColorbarsNativeRange");
  let committed=c.value;const paint=()=>range.style.setProperty("--pqvColorbarsFill",100*(Number(range.value)-Number(range.min))/(Number(range.max)-Number(range.min))+"%");
  const sync=()=>{if(c.value!==""){mirror.value=c.value;committed=c.value;}paint();};ranges.push({label:l,wrap,sync});
  c.addEventListener("change",sync);if(isRange){
   c.addEventListener("input",sync);
   mirror.addEventListener("change",()=>{if(mirror.value!==""&&mirror.validity.valid){c.value=mirror.value;c.dispatchEvent(new (c.ownerDocument.defaultView.Event)("change",{bubbles:true}));}sync();});
  }else{
   mirror.addEventListener("input",()=>{c.value=range.value;paint();});
   mirror.addEventListener("pointercancel",()=>{c.value=committed;sync();});
   mirror.addEventListener("change",()=>{c.value=range.value;c.dispatchEvent(new (c.ownerDocument.defaultView.Event)("change",{bubbles:true}));sync();});
  }
  sync();return wrap;
 }
 const visibility=makeVisibilityStrip(tabs,[[row("showMapBar","Map bar"),row("barLabelShow","Map label")],[row("showGlyphBar","Glyph bar"),row("glyphLabelShow","Glyph label")]]);
 for(const glyph of [false,true]){
  const p=section(glyph?"Glyph":"Map",glyph?"Glyph colorbar":"Map colorbar"),prefix=glyph?"glyphBar":"bar",k=s=>prefix+s;
  p.append(row(k("Side"),"Side"),slider(k("Width"),"Width"),slider(k("Length"),"Length"),slider(k("FrameWidth"),"Frame"));
  if(!glyph)p.append(slider("barDX","Offset X"),slider("barDY","Offset Y"));
  const label=block(p,"Label");label.append(row(glyph?"glyphLabel":"mapLabel","Text"),row(k("LabelFont"),"Font"),slider(k("LabelSize"),"Size"));
  if(!glyph)label.append(slider("barLabelDX","Offset X"),slider("barLabelDY","Offset Y"));
  const ticks=block(p,"Ticks");ticks.append(row(k("Font"),"Font"),slider(k("Size"),"Size"),row(k("Format"),"Format"),row(k("Digits"),"Digits"),row(k("Ticks"),"Count"),row(k("TickDirection"),"Direction"),slider(k("TickLength"),"Length"));
 }
 for(const sub of grid.querySelectorAll(":scope > .subgrp"))sub.remove();
 for(const name of ["All","Map","Glyph"]){const b=el("button","",name);b.type="button";b.dataset.colorbarsSection=name;b.onclick=()=>select(name);buttons.set(name,b);tabs.append(b);}
 function available(p){return detailItems.some(x=>p.contains(x.item)&&x.key&&!x.item.classList.contains("detailHidden"));}
 function select(name){if(!buttons.has(name))return;selected=name;for(const [k,b] of buttons)b.setAttribute("aria-pressed",String(k===name));updateDetail();}
 function selectFor(item){if(visibility.contains(item)){select("All");return;}for(const [k,p] of panes)if(p.contains(item)){select(k);return;}}
 function updateDetail(){for(const r of ranges)r.wrap.hidden=r.label.classList.contains("detailHidden");for(const p of blocks)p.hidden=!available(p);for(const [k,p] of panes)p.hidden=selected==="All"?!available(p):selected!==k;}
 function syncControls(){for(const r of ranges)r.sync();}
 let closeHelp=null;
 if(help){
  help.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M9.2 9.4a2.8 2.8 0 1 1 4.4 2.3c-1.3.8-1.6 1.3-1.6 2.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>';
  help.title="Colorbars help";help.setAttribute("aria-label","Colorbars help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Colorbars help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","Colorbars"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["Map and Glyph","The two independent colorbars represent the scalar map and glyph color values. Show, hide, or place each on either side; when both are on the same side they are stacked."],
    ["Layout","Width and frame are in pixels. Length is a fraction of the available vertical space. Map offsets move only the map bar; use the numeric field for precise values."],
    ["Label and ticks","Choose independent label text, font and size and tick font, size, numeric format, digits, count, direction and length. Empty label text uses the quantity and unit. Both titles are placed outside the ticks. Map label offsets remain independent."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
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
 select("All");syncControls();
 return {select,selectFor,updateDetail,ownerChanged,syncControls,open(){select(selected);}};
}
