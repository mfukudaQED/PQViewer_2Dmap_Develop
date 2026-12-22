// SPDX-License-Identifier: MPL-2.0
// Shared, flat inspector; the original export and file-input handlers remain authoritative.
export function mountExportConfig({group,refs,detailItems}){
 const doc=group.ownerDocument,el=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const grid=group.querySelector(":scope > .grid"),head=group.querySelector(":scope > h4");
 const help=head.querySelector(".helpBtn"),oldNote=grid.querySelector(".small");const fullNote=oldNote.textContent;
 group.classList.add("pqExportConfig","pqFramedInspector");grid.dataset.pqvExportLayout="1";head.querySelector(".grpToggle").hidden=true;
 head.addEventListener("click",e=>{if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}},true);
 const tabs=el("div","pqTabs pqDetailStrip pqExportTabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Export / Config sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map(),hints=new Map();let selected="All",quality=0;
 function section(key,title){const p=el("section","pqvExportSection pqFramedMajor");p.dataset.exportTab=key;p.append(el("h5","pqvExportCaption pqFramedMajorTitle",title));grid.append(p);panes.set(key,p);return p;}
 function actions(p){const row=el("div","pqvExportActions");p.append(row);return row;}
 function rename(c,text){const l=c.closest("label");for(const n of l.childNodes)if(n.nodeType===3)n.textContent="";l.insertBefore(doc.createTextNode(text+" "),c);return l;}
 function proxy(row,source,text,key,level=0,primary=false){
  const b=el("button",primary?"pqvExportPrimary":"",text);b.type="button";b.dataset.exportAction=key;b.setAttribute("aria-label",source.getAttribute("aria-label")||source.textContent.trim());
  b.title=b.getAttribute("aria-label");b.onclick=()=>{if(!b.disabled)source.click();};
  const sync=()=>{b.disabled=source.disabled;};new MutationObserver(sync).observe(source,{attributes:true,attributeFilter:["disabled"]});sync();
  row.append(b);detailItems.push({item:b,key,level});return b;
 }
 function hint(p,text){const n=el("p","pqvExportNote",text);n.hidden=true;p.append(n);hints.set(p,n);}
 const image=section("Image","Image export");
 const find=s=>grid.querySelector('[data-setting="'+s+'"]');
 const size=el("div","pqvExportPair"),width=find("exportWidth"),height=find("exportHeight");
 const wLabel=rename(width,""),hLabel=rename(height,"");width.setAttribute("aria-label","Width (px)");height.setAttribute("aria-label","Height (px)");width.title="Width (px)";height.title="Height (px)";
 size.append(el("span","pqvExportSizeLabel","Size (px)"),wLabel,el("span","pqvExportTimes","×"),hLabel);image.append(size,rename(find("pdfWidthMM"),"PDF width (mm)"));
 const imageActions=actions(image);
 proxy(imageActions,doc.getElementById("png"),"Export PNG","png",0,true);
 proxy(imageActions,doc.getElementById("pdf"),"Export PDF","pdf",0,true);
 oldNote.hidden=true;image.append(oldNote);
 const data=section("Data","Numerical data"),dataActions=actions(data);
 // Keep the approved File/Data CSV shortcut. Both buttons invoke the same original operation.
 proxy(dataActions,refs.csv,"Export CSV","exportCsv",1,true);hint(data,"Select Advanced for numerical data export.");
 const config=section("Config","Plot configuration"),configActions=actions(config);
 proxy(configActions,doc.getElementById("saveConfig"),"Save config","saveConfig",0,true);
 proxy(configActions,doc.getElementById("loadConfig"),"Load config","loadConfig",0);
 const style=section("Style","Plot style"),styleActions=actions(style);
 // These nodes are referenced directly by app.js, including in a detached panel.
 styleActions.append(refs.saveStyle,refs.loadStyle);style.append(refs.styleFile);
 refs.saveStyle.classList.add("pqvExportPrimary");hint(style,"Select Advanced for style save and load.");
 for(const name of ["All","Image","Data","Config","Style"]){const b=el("button","",name);b.type="button";b.dataset.exportSection=name;b.onclick=()=>select(name);buttons.set(name,b);tabs.append(b);}
 function select(name){if(!buttons.has(name))return;selected=name;for(const [key,b] of buttons)b.setAttribute("aria-pressed",String(key===name));for(const [key,p] of panes)p.hidden=name!=="All"&&key!==name;updateDetail(quality);}
 function selectFor(item){for(const [key,p] of panes){if(p.contains(item)){select(key);return;}}}
 function updateDetail(level){quality=level;
  for(const row of group.querySelectorAll(".pqvExportActions"))row.hidden=![...row.children].some(n=>!n.classList.contains("detailHidden"));
  const visibleW=!wLabel.classList.contains("detailHidden"),visibleH=!hLabel.classList.contains("detailHidden");
  size.hidden=!visibleW&&!visibleH;size.classList.toggle("pqvExportSingleSize",visibleW!==visibleH);
  size.querySelector(".pqvExportTimes").hidden=visibleW!==visibleH;size.querySelector(".pqvExportSizeLabel").textContent=visibleW&&visibleH?"Size (px)":visibleW?"Width (px)":"Height (px)";
  for(const [p,h] of hints){const available=detailItems.filter(x=>p.contains(x.item)&&x.key).some(x=>!x.item.classList.contains("detailHidden"));
   h.hidden=available;if(selected==="All")p.hidden=!available;}
 }
 let closeHelp=null;
 if(help){
  help.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M9.2 9.4a2.8 2.8 0 1 1 4.4 2.3c-1.3.8-1.6 1.3-1.6 2.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>';
  help.title="Export / Config help";help.setAttribute("aria-label","Export / Config help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Export / Config help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","Export / Config"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["Image","PNG and hybrid PDF export the entire plot layout. Width and height define raster dimensions in pixels; PDF width defines physical width in millimeters. "+fullNote+" Each subplot requires at least 220 × 180 pixels."],
    ["Data","Export CSV saves the active numerical map only. In linked Slice mode, PNG, PDF and CSV require the current Full result."],
    ["Config","Save config preserves settings, plot layout, marks and annotations, not the source data. Version 1 and version 2 are supported; when the saved plot count differs, load applies settings to the active plot only."],
    ["Style","Save style stores appearance settings only. Load style applies them to the active plot. Source data, map selection, ranges, titles, text boxes and output dimensions are not stored in the style. Changing axis scale may reset the view."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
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


 let activeDoc=doc;
 function ownerChanged(){const next=group.ownerDocument;if(next!==activeDoc){closeHelp?.();activeDoc=next;}}
 select("All");
 return {select,selectFor,updateDetail,ownerChanged,open(){select(selected);}};
}
