// SPDX-License-Identifier: MPL-2.0
// Shared glyph settings have one DOM owner for both Vector and Tensor tabs.
import {colorAt} from "../plot/spatial2d/color.js";
import { makeVisibilityStrip } from "./framed-inspector.js";
export function mountGlyphPanel({group,refs,detailItems}){
 const doc=group.ownerDocument,el=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const grid=group.querySelector(":scope > .grid"),head=group.querySelector(":scope > h4"),help=head.querySelector(".helpBtn"),note=grid.querySelector(".small"),fullNote=note.textContent;
 group.classList.add("pqGlyphPanel","pqFramedInspector");grid.dataset.pqvGlyphLayout="1";head.querySelector(".grpToggle").hidden=true;
 head.addEventListener("click",e=>{if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}},true);
 const tabs=el("div","pqTabs pqDetailStrip pqGlyphTabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Vector / Tensor / Atoms sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map(),ranges=[],hints=new Map();let selected="All";
 const find=s=>grid.querySelector('[data-setting="'+s+'"]');
 function section(key,title){const shared=key==="Shared",p=el(shared?"fieldset":"section","pqvGlyphSection"+(shared?" pqFramedFieldset":" pqFramedMajor"));p.dataset.glyphTab=key;p.append(el(shared?"legend":"h5",shared?"pqGlyphMinor":"pqvGlyphCaption pqFramedMajorTitle",title));grid.append(p);panes.set(key,p);return p;}
 function rename(c,text){const l=c.closest("label");for(const n of l.childNodes)if(n.nodeType===3)n.textContent="";l.insertBefore(doc.createTextNode(text+" "),c);return l;}
 function checkbox(c,text){const l=c.closest("label");for(const n of l.childNodes)if(n.nodeType===3)n.textContent=" "+text;return l;}
 function hint(p,text){const h=el("p","pqvGlyphNote",text);p.append(h);hints.set(p,h);}
 function slider(c,text){
  const label=rename(c,""),row=el("div","pqvGlyphSliderRow"),range=el("input","pqvGlyphRange");
  range.type="range";range.min=c.min;range.max=c.max;range.step=c.step||"1";range.setAttribute("aria-label",text+" slider");c.setAttribute("aria-label",text);
  label.classList.add("pqvGlyphSliderLabel");label.prepend(el("span","pqvGlyphSliderCaption",text));label.before(row);row.append(label,range);
  let committed=c.value;const paint=()=>range.style.setProperty("--pqvGlyphFill",100*(Number(range.value)-Number(range.min))/(Number(range.max)-Number(range.min))+"%");
  const sync=()=>{if(c.value!==""){range.value=c.value;committed=c.value;}paint();};ranges.push({label,row,sync});
  c.addEventListener("change",sync);range.addEventListener("input",()=>{c.value=range.value;paint();});
  range.addEventListener("pointercancel",()=>{c.value=committed;sync();});
  range.addEventListener("change",()=>{c.value=range.value;c.dispatchEvent(new (c.ownerDocument.defaultView.Event)("change",{bubbles:true}));sync();});sync();return row;
 }
 const visibility=makeVisibilityStrip(tabs,[[checkbox(find("showGlyphs"),"Glyphs"),checkbox(find("showAtoms"),"Atoms")]]);
 const shared=section("Shared","Shared glyph settings");
 shared.append(slider(find("glyphScale"),"Scale"),slider(find("glyphWidth"),"Width"));
 note.hidden=true;shared.append(note);
 const vector=section("Vector","Vector");
 vector.append(rename(refs.glyphLengthMode,"Length"),checkbox(find("glyphHeads"),"Arrowheads"),rename(find("glyphAnchor"),"Anchor"));
 const tensor=section("Tensor","Tensor");tensor.append(rename(find("tensorMode"),"Mode"));hint(tensor,"Select Advanced for tensor display mode.");
 const color=section("Color","Glyph color");
 color.append(rename(refs.glyphColorMode,"Mode"),rename(refs.glyphMagnitudeSource,"Data"),rename(find("glyphColor"),"Fixed color"));
 const modeMagnitude=refs.glyphColorMode.querySelector('option[value="magnitude"]');modeMagnitude.textContent="Magnitude / value";
 const native=refs.glyphPalette;const blueWhiteRed=native.querySelector('option[value="blueWhiteRed"]');if(blueWhiteRed)blueWhiteRed.textContent="Blue–White–Red";native.setAttribute("aria-label","Glyph palette");const palLabel=rename(native,"");
 const picker=el("div","stylePicker pqvGlyphPicker"),pickButton=el("button","stylePickerBtn"),sample=el("span","pqvGlyphGradient"),menu=el("div","stylePickerMenu paletteMenu");
 pickButton.type="button";pickButton.append(sample,el("span","pqvGlyphChevron","▾"));pickButton.setAttribute("aria-label","Choose glyph palette from previews");pickButton.title="Choose glyph palette from previews";menu.id="pqGlyphPaletteMenu";menu.hidden=true;pickButton.setAttribute("aria-controls",menu.id);
 picker.append(pickButton,menu);color.append(palLabel,picker,rename(find("glyphRange"),"Range"),rename(find("glyphMin"),"Min"),rename(find("glyphMax"),"Max"));
 function gradient(id){return "linear-gradient(90deg,"+Array.from({length:33},(_,i)=>"rgb("+colorAt(i/32,id).join(",")+")").join(",")+")";}
 function closeMenu(){menu.hidden=true;pickButton.setAttribute("aria-expanded","false");}
 for(const o of native.options){const b=el("button","stylePickerItem",o.value==="blueWhiteRed"?"Blue–White–Red":o.textContent),sw=el("span","swatch");b.type="button";b.dataset.glyphPalette=o.value;sw.style.background=gradient(o.value);b.append(sw);menu.append(b);
  b.onclick=()=>{native.value=o.value;native.dispatchEvent(new (native.ownerDocument.defaultView.Event)("change",{bubbles:true}));closeMenu();pickButton.focus({preventScroll:true});};}
 pickButton.onclick=()=>{menu.hidden=!menu.hidden;pickButton.setAttribute("aria-expanded",String(!menu.hidden));};
 const atoms=section("Atoms","Atoms");atoms.append(rename(find("atomLabel"),"Label"),slider(find("atomSize"),"Size"));hint(atoms,"Select Advanced for atom labels and size.");
 for(const name of ["All","Vector","Tensor","Color","Atoms"]){const b=el("button","",name);b.type="button";b.dataset.glyphSection=name;b.onclick=()=>select(name);buttons.set(name,b);tabs.append(b);}
 function select(name){if(!buttons.has(name))return;selected=name;closeMenu();for(const [key,b] of buttons)b.setAttribute("aria-pressed",String(key===name));for(const [key,p] of panes)p.hidden=name!=="All"&&key!==name&&!(key==="Shared"&&["Vector","Tensor"].includes(name));updateDetail();}
 function selectFor(item){if(visibility.contains(item)){select("All");return;}for(const [key,p] of panes){if(p.contains(item)){select(key==="Shared"?"Vector":key);return;}}}
 function updateDetail(){
  shared.hidden=!(selected==="All"||["Vector","Tensor"].includes(selected))||!detailItems.some(x=>shared.contains(x.item)&&x.key&&!x.item.classList.contains("detailHidden"));
  for(const r of ranges)r.row.hidden=r.label.classList.contains("detailHidden");
  picker.hidden=palLabel.classList.contains("detailHidden");
  for(const [p,h] of hints){const available=detailItems.filter(x=>p.contains(x.item)&&x.key).some(x=>!x.item.classList.contains("detailHidden"));h.hidden=available;if(selected==="All")p.hidden=!available;}
 }
 function syncControls(){
  for(const r of ranges)r.sync();
  if(native.value){sample.style.background=gradient(native.value);native.title=native.selectedOptions[0]?.textContent||"";}
  for(const b of menu.children){const on=b.dataset.glyphPalette===native.value;b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on));}
  for(const c of [refs.glyphLengthMode,refs.glyphMagnitudeSource,refs.glyphColorMode])c.title=c.selectedOptions[0]?.textContent||"";
 }
 native.addEventListener("change",syncControls);
 const outside=e=>{if(!picker.contains(e.target))closeMenu();};let activeDoc=doc;activeDoc.addEventListener("pointerdown",outside);
 picker.addEventListener("keydown",e=>{if(e.key==="Escape"&&!menu.hidden){e.preventDefault();e.stopPropagation();closeMenu();pickButton.focus({preventScroll:true});}});
 let closeHelp=null;
 if(help){
  help.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M9.2 9.4a2.8 2.8 0 1 1 4.4 2.3c-1.3.8-1.6 1.3-1.6 2.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>';
  help.title="Vector / Tensor / Atoms help";help.setAttribute("aria-label","Vector / Tensor / Atoms help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Vector / Tensor / Atoms help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","Vector / Tensor / Atoms"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["Glyphs","Show glyphs, set a common glyph scale and line width. These settings affect vectors and tensors; they are not duplicated between tabs. "+fullNote],
    ["Vector","Choose in-plane magnitude, uniform direction-only length or Legacy Config. Arrowheads and anchor control arrow appearance and attachment."],
    ["Tensor","Choose principal-axis or ellipse glyphs. Scale and width are the same settings as on the Vector tab."],
    ["Color","Fixed color, magnitude/source value, or vector direction. With magnitude mode and vector data, Color Data selects Source value, in-plane or full 3D magnitude. Palette and range govern the glyph colors independently of the scalar color map."],
    ["Atoms","Show atom positions and choose symbol/index/both/none labels and atom size. This is independent of map and glyph visibility."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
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
 select("All");syncControls();
 return {select,selectFor,updateDetail,ownerChanged,syncControls,open(){select(selected);}};
}
