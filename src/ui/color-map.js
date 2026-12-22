// SPDX-License-Identifier: MPL-2.0
// Color Map inspector. Retain the original select, palette previews and setting bindings.
import { makeVisibilityStrip } from "./framed-inspector.js";

export function mountColorMap({group,refs,detailItems}){
 const doc=group.ownerDocument,el=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const grid=group.querySelector(":scope > .grid"),head=group.querySelector(":scope > h4"),help=head.querySelector(".helpBtn"),note=grid.querySelector(".small"),fullNote=note.textContent;
 group.classList.add("pqColorMap","pqFramedInspector");grid.dataset.pqvMapLayout="1";head.querySelector(".grpToggle").hidden=true;
 head.addEventListener("click",e=>{if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}},true);
 const tabs=el("div","pqTabs pqDetailStrip pqMapTabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Color Map sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map();let selected="All",quality=0;
 const find=s=>grid.querySelector('[data-setting="'+s+'"]');
 function section(key,title){const p=el("section","pqvMapSection pqFramedMajor");p.dataset.mapTab=key;p.append(el("h5","pqvMapCaption pqFramedMajorTitle",title));grid.append(p);panes.set(key,p);return p;}
 function rename(c,text){const l=c.closest("label");for(const n of l.childNodes)if(n.nodeType===3)n.textContent="";l.insertBefore(doc.createTextNode(text+" "),c);return l;}
 function checkbox(c,text){const l=c.closest("label");for(const n of l.childNodes)if(n.nodeType===3)n.textContent=" "+text;return l;}
 const source=section("Source","Map data");
 const visibility=makeVisibilityStrip(tabs,[[checkbox(find("showMap"),"Map")]]);
 source.append(rename(refs.mapSource,""));
 refs.mapSource.setAttribute("aria-label","Map Data");
 const pal=section("Palette","Palette"),picker=refs.palette.closest("label").querySelector(".stylePicker"),pickButton=picker.querySelector(".stylePickerBtn"),menu=picker.querySelector(".paletteMenu");
 // Keep the native select for keyboard and native touch access. The real gradient doubles as the visual picker.
 pal.append(rename(refs.palette,""),picker);
 refs.palette.setAttribute("aria-label","Palette");
 for(const c of [refs.mapSource,refs.palette]){const sync=()=>{c.title=c.selectedOptions[0]?.textContent||"";};c.addEventListener("change",sync);new MutationObserver(sync).observe(c,{childList:true});sync();}
 pickButton.replaceChildren(refs.paletteSample,el("span","pqvPaletteChevron","▾"));
 pickButton.setAttribute("aria-label","Choose palette from previews");pickButton.title="Choose palette from previews";menu.id="pqColorPaletteMenu";pickButton.setAttribute("aria-controls",menu.id);
 function syncMenu(){pickButton.setAttribute("aria-expanded",String(!menu.hidden));}
 new MutationObserver(syncMenu).observe(menu,{attributes:true,attributeFilter:["hidden"]});syncMenu();
 function closeMenu(){menu.hidden=true;syncMenu();}
 for(const b of menu.querySelectorAll("button")){
  const key=Array.from(b.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join("").trim();
  b.dataset.paletteName=key;
  const label=Array.from(refs.palette.options).find(o=>o.value===key)?.textContent||key;
  for(const n of [...b.childNodes])if(n.nodeType===3)n.textContent=label.replace(/ – /g,"–");
  b.addEventListener("click",()=>{syncActive();pickButton.focus({preventScroll:true});});
 }
 function syncActive(){refs.palette.title=refs.palette.selectedOptions[0]?.textContent||"";for(const b of menu.querySelectorAll("button")){const on=b.dataset.paletteName===refs.palette.value;b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on));}}
 refs.palette.addEventListener("change",syncActive);pickButton.addEventListener("click",syncActive);new MutationObserver(syncActive).observe(refs.paletteSample,{attributes:true,attributeFilter:["style"]});
 const paletteOptions=el("div","pqvMapOptions"),reverse=checkbox(find("reverse"),"Reverse"),bands=rename(find("bands"),"Bands");
 const paletteTuning=el("fieldset","pqFramedFieldset");paletteTuning.append(el("legend","","Palette options"),paletteOptions,note);
 paletteOptions.append(reverse,bands);pal.append(paletteTuning);note.classList.add("pqvMapNote");note.textContent="0 = continuous; 2–64 = discrete.";
 const range=section("Range","Color range");
 range.append(rename(find("rangeMode"),"Range"),rename(find("min"),"Min"),rename(find("max"),"Max"),rename(find("normalization"),"Normalization"));
 for(const name of ["All","Source","Palette","Range"]){const b=el("button","",name);b.type="button";b.dataset.mapSection=name;b.onclick=()=>select(name);buttons.set(name,b);tabs.append(b);}
 function select(name){if(!buttons.has(name))return;selected=name;closeMenu();for(const [key,b] of buttons)b.setAttribute("aria-pressed",String(key===name));for(const [key,p] of panes)p.hidden=name!=="All"&&key!==name;updateDetail(quality);}
 function selectFor(item){if(visibility.contains(item))return;for(const [key,p] of panes){if(p.contains(item)){select(key);return;}}}
 function updateDetail(level){quality=level;note.hidden=bands.classList.contains("detailHidden");paletteTuning.hidden=note.hidden&&reverse.classList.contains("detailHidden");}
 const outside=e=>{if(!picker.contains(e.target))closeMenu();};let activeDoc=doc;activeDoc.addEventListener("pointerdown",outside);
 picker.addEventListener("keydown",e=>{if(e.key==="Escape"&&!menu.hidden){e.preventDefault();e.stopPropagation();closeMenu();pickButton.focus({preventScroll:true});}});
 let closeHelp=null;
 if(help){
  help.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M9.2 9.4a2.8 2.8 0 1 1 4.4 2.3c-1.3.8-1.6 1.3-1.6 2.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>';
  help.title="Color Map help";help.setAttribute("aria-label","Color Map help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Color Map help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","Color Map"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["Source","Choose the scalar data used by the color map and contours. Vector and tensor files expose supported components and invariants; compatible scalar datasets are also available. None hides the scalar map without removing glyph data."],
    ["Palette","Choose the palette by name or preview, reverse its order, or set the number of color bands. "+fullNote],
    ["Range","Auto uses the data range; symmetric centers the range about zero; fixed preserves the specified minimum and maximum. Use fixed ranges for comparison across plots."],
    ["Normalization","Linear and logarithmic color normalization are available. Logarithmic normalization requires strictly positive data and a positive increasing range; it is incompatible with symmetric range."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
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


 function ownerChanged(){const next=group.ownerDocument;if(next!==activeDoc){closeHelp?.();closeMenu();activeDoc.removeEventListener("pointerdown",outside);activeDoc=next;activeDoc.addEventListener("pointerdown",outside);}}
 select("All");syncActive();
 return {select,selectFor,updateDetail,ownerChanged,open(){select(selected);}};
}
