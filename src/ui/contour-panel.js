// SPDX-License-Identifier: MPL-2.0
// Shared Contour inspector; original numerical and style controls remain the only setting owners.
import { makeVisibilityStrip } from "./framed-inspector.js";

export function mountContourPanel({group,detailItems}){
 const doc=group.ownerDocument,el=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const grid=group.querySelector(":scope > .grid"),head=group.querySelector(":scope > h4"),help=head.querySelector(".helpBtn");
 group.classList.add("pqContourPanel","pqFramedInspector");grid.dataset.pqvContourLayout="1";head.querySelector(".grpToggle").hidden=true;
 head.addEventListener("click",e=>{if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}},true);
 const tabs=el("div","pqTabs pqDetailStrip pqContourTabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Contour sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map(),ranges=[];let selected="All";
 const find=s=>grid.querySelector('[data-setting="'+s+'"]');
 function section(key,title){const p=el("section","pqvContourSection pqFramedMajor");p.dataset.contourTab=key;p.append(el("h5","pqvContourCaption pqFramedMajorTitle",title));grid.append(p);panes.set(key,p);return p;}
 function rename(c,text){const l=c.closest("label");for(const n of l.childNodes)if(n.nodeType===3)n.textContent="";l.insertBefore(doc.createTextNode(text+" "),c);return l;}
 function checkbox(c,text){const l=c.closest("label");for(const n of l.childNodes)if(n.nodeType===3)n.textContent=" "+text;return l;}
 const lineSelect=find("contourDash"),picker=lineSelect.closest("label").querySelector(".stylePicker"),pickButton=picker.querySelector(".stylePickerBtn"),menu=picker.querySelector(".contourLineMenu");
 function closeMenu(){menu.hidden=true;pickButton.setAttribute("aria-expanded","false");}
 // The range controls are UI mirrors; original numeric inputs, validation, Config, and render events are untouched.
 function slider(c,text){
  const label=rename(c,""),row=el("div","pqvContourSliderRow"),range=el("input","pqvContourRange");range.type="range";range.min=c.min;range.max=c.max;range.step=c.step||"1";range.setAttribute("aria-label",text+" slider");c.setAttribute("aria-label",text);
  label.classList.add("pqvContourSliderLabel");label.prepend(el("span","pqvContourSliderCaption",text));label.before(row);
  row.append(label,range);
  let committed=c.value;
  const paint=()=>range.style.setProperty("--pqvContourFill",100*(Number(range.value)-Number(range.min))/(Number(range.max)-Number(range.min))+"%");
  const sync=()=>{if(c.value!==""){range.value=c.value;committed=c.value;}paint();};ranges.push({label,row,sync});
  c.addEventListener("change",sync);range.addEventListener("input",()=>{c.value=range.value;paint();});
  range.addEventListener("pointercancel",()=>{c.value=committed;sync();});
  range.addEventListener("change",()=>{c.value=range.value;c.dispatchEvent(new (c.ownerDocument.defaultView.Event)("change",{bubbles:true}));sync();});
  sync();return row;
 }
 const levels=section("Levels","Contour levels");
 const visibility=makeVisibilityStrip(tabs,[[checkbox(find("contours"),"Contours")]]);
 levels.append(slider(find("count"),"Divisions"),checkbox(find("zeroContour"),"Emphasize zero"),rename(find("manualLevels"),"Manual levels"));
 const line=section("Line","Line appearance"),color=rename(find("contourColor"),"Color");
 line.append(color,slider(find("width"),"Width"),rename(lineSelect,""));lineSelect.setAttribute("aria-label","Contour line style");
 const patternField=el("fieldset","pqFramedFieldset"),pattern=el("div","pqvContourPattern");
 patternField.append(el("legend","","Pattern lengths"),pattern);
 for(const [key,name] of [["contourDashLength","Dash"],["contourGapLength","Gap"],["contourDotLength","Dot"]])pattern.append(rename(find(key),name));
 line.append(patternField);
 // The original line button is redrawn on every writeControls(), including Config and plot selection.
 // Its title provides the current style name without introducing a second state.
 new MutationObserver(()=>{for(const r of ranges)r.sync();}).observe(pickButton,{childList:true,subtree:true});
 for(const name of ["All","Levels","Line"]){const b=el("button","",name);b.type="button";b.dataset.contourSection=name;b.onclick=()=>select(name);buttons.set(name,b);tabs.append(b);}
 function select(name){if(!buttons.has(name))return;selected=name;closeMenu();for(const [key,b] of buttons)b.setAttribute("aria-pressed",String(key===name));for(const [key,p] of panes)p.hidden=name!=="All"&&key!==name;updateDetail();}
 function selectFor(item){if(visibility.contains(item))return;for(const [key,p] of panes){if(p.contains(item)){select(key);return;}}}
 function updateDetail(){for(const r of ranges)r.row.hidden=r.label.classList.contains("detailHidden");patternField.hidden=![...pattern.children].some(n=>!n.classList.contains("detailHidden"));}
 const outside=e=>{if(!picker.contains(e.target))closeMenu();};let activeDoc=doc;activeDoc.addEventListener("pointerdown",outside);
 let closeHelp=null;
 if(help){
  help.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M9.2 9.4a2.8 2.8 0 1 1 4.4 2.3c-1.3.8-1.6 1.3-1.6 2.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>';
  help.title="Contour help";help.setAttribute("aria-label","Contour help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Contour help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","Contour"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["Levels","Show contours and set the number of automatic divisions. Manual levels override automatic levels when supplied; enter numbers separated by commas, spaces or semicolons. Emphasize zero makes the zero contour thicker."],
    ["Line","Set contour color, line width and one of the nine line styles. The preview uses the actual selected color, width and dash pattern."],
    ["Dash pattern","Dash, gap and dot lengths control the selected pattern. The existing connected-contour rendering and export are unchanged."],
    ["Sliders","Divisions and Width can be adjusted with the slider or exact numeric input. Slider values are applied when released."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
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
 select("All");
 return {select,selectFor,updateDetail,ownerChanged,open(){select(selected);}};
}
