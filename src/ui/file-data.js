/* SPDX-License-Identifier: MPL-2.0
 * File / Data inspector, using the 3DXR flat inspector and tab conventions.
 * Every parser/dataset setting retains its original DOM owner and event handlers.
 */
export function mountFileData({group,refs,detailItems,subs,subfolds,linkedMode,getDataInfo}){
 const doc=group.ownerDocument,el=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const grid=group.querySelector(":scope > .grid"),head=group.querySelector(":scope > h4");
 const input=refs.inputFormat.closest(".subgrp"),matrix=refs.x0.closest(".subgrp"),datasets=refs.dataset.closest(".subgrp");
 group.classList.add("pqFileData","pqFramedInspector");grid.dataset.pqvFileLayout="1";
 for(const n of Array.from(head.childNodes)){if(n.nodeType===3)n.textContent="File / Data";}
 const help=head.querySelector(".helpBtn");head.querySelector(".grpToggle").hidden=true;
 function protect(e){if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}}
 head.addEventListener("click",protect,true);
 const tabs=el("div","pqTabs pqDetailStrip pqFileTabs");tabs.dataset.layout="file-data";tabs.setAttribute("role","group");tabs.setAttribute("aria-label","File / Data sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map();let selected="All",quality=0;
 const hints=new Map(),originalSubs=[input,matrix,datasets];
 function section(key,title){
  const section=el("section","pqvFileSection pqFramedMajor");section.dataset.fileTab=key;
  if(title)section.append(el("h5","pqvFileCaption pqFramedMajorTitle",title));
  panes.set(key,section);grid.append(section);return section;
 }
 function hint(section,text){const h=el("p","pqvFileNote pqFileDetailNote",text);h.hidden=true;section.append(h);hints.set(section,h);}
 function quietTitle(sub,title){const t=sub.querySelector(".subTitle");for(const n of t.childNodes)if(n.nodeType===3)n.textContent=title;const toggle=t.querySelector(".subToggle");if(toggle)toggle.hidden=true;t.addEventListener("click",protect,true);}
 const files=section("Files","Files");
 const overview=el("div","pqvFileSplit"),source=el("div","pqvFileOverview"),summary=el("span","pqvFileSummary");source.append(el("span","pqvFileCaption","Current data"),summary);overview.append(source);files.append(overview);
 const open=el("button","pqvFilePrimary","Open files…");open.type="button";open.dataset.fileAction="open";open.onclick=()=>doc.getElementById("openFile")?.click();overview.append(open);
 const actions=el("div","pqvFileActions");
 const demo=el("button","pqvFileQuiet","Demo ▾"),demoList=el("div","pqvFileDemoList");
 demo.type="button";demo.setAttribute("aria-expanded","false");demoList.hidden=true;demoList.id="pqFileDataDemoList";demo.setAttribute("aria-controls",demoList.id);
 function showDemo(on){demoList.hidden=!on;demo.setAttribute("aria-expanded",String(on));}
 const originalDemo=doc.getElementById("demo");for(const source of doc.querySelectorAll("#demoMenu [data-demo]")){const b=el("button","pqvFileDemoRow",source.textContent.trim());b.type="button";b.onclick=()=>{source.click();showDemo(false);};demoList.append(b);}
 demo.onclick=()=>showDemo(demoList.hidden);
 const formats=el("button","pqvFileQuiet","Formats");formats.type="button";formats.onclick=()=>{
  const owner=group.ownerDocument;if(owner===doc){doc.querySelector('#drop [data-welcome-action="formats"]')?.click();return;}
  const original=doc.getElementById("pqvWelcomeDialog");if(!original)return;
  let dialog=owner.getElementById("pqvWelcomeDialog");
  if(!dialog){dialog=original.cloneNode(true);dialog.removeAttribute("style");dialog.style.inset="0";dialog.style.margin="auto";owner.body.append(dialog);
    dialog.querySelector("button").onclick=()=>dialog.close();dialog.addEventListener("close",()=>formats.focus({preventScroll:true}));}
  dialog.showModal();dialog.querySelector("button").focus({preventScroll:true});
 };
 actions.append(demo,formats);files.append(actions,demoList);
 const originalOpen=doc.getElementById("openFile");
 function syncDisabled(){open.disabled=!!linkedMode||originalOpen.disabled;demo.disabled=!!linkedMode||originalDemo.disabled;}
 const observer=new MutationObserver(syncDisabled);[originalOpen,originalDemo].forEach(n=>observer.observe(n,{attributes:true,attributeFilter:["disabled"]}));syncDisabled();
 function updateSource(){const info=getDataInfo?.();summary.replaceChildren();
 if(info){summary.append(el("span","pqFileSourceName",info.name),el("span","pqFileSourceDims",info.dimensions.join(" × ")));}else summary.textContent="No data loaded";
 summary.title=refs.sourceInfo.textContent.trim();}
 new MutationObserver(updateSource).observe(refs.sourceInfo,{childList:true,subtree:true,characterData:true});updateSource();
 const fmt=section("Format","");quietTitle(input,"Import options");input.querySelector(".subTitle").hidden=true;fmt.append(el("h5","pqvFileCaption pqFramedMajorTitle","Import options"),input);
 const fmtActions=el("div","pqvFileActions");fmtActions.append(refs.reloadData);input.append(fmtActions);
 // Keep the original action node a detail-control owner despite its new layout wrapper.
 hint(fmt,"Select Advanced for additional import options.");
 const mat=section("Matrix","");quietTitle(matrix,"Matrix coordinates");matrix.querySelector(".subTitle").hidden=true;mat.append(el("h5","pqvFileCaption pqFramedMajorTitle","Matrix coordinates"),matrix);
 const pairs=el("div","pqvFileMatrix");for(const id of ["x0","y0","dx","dy"]){pairs.append(refs[id].closest("label"));}matrix.querySelector(".subTitle").after(pairs);
 const note=matrix.querySelector(".small"),fullNote=note.textContent;note.textContent="First row = minimum y; blank/NaN are masked.";note.classList.add("pqvFileNote");
 hint(mat,"Select Expert for matrix coordinates.");
 const ds=section("Datasets","");quietTitle(datasets,"Loaded datasets");ds.append(datasets);
 const dsHead=el("div","pqvFileSplit pqvFileDatasetHead"),dsTitle=datasets.querySelector(".subTitle");datasets.prepend(dsHead);dsTitle.hidden=true;dsHead.append(el("h5","pqvFileCaption pqFramedMajorTitle","Loaded datasets"),refs.datasetInfo);
 const datasetLabel=refs.dataset.closest("label");refs.dataset.setAttribute("aria-label","Dataset");
 for(const n of datasetLabel.childNodes)if(n.nodeType===3)n.textContent="";
 refs.removeDataset.title="Remove from list";refs.removeDataset.setAttribute("aria-label","Remove from list");refs.removeDataset.textContent="Remove";
 refs.csv.title="Export numerical CSV";refs.csv.setAttribute("aria-label","Export numerical CSV");refs.csv.textContent="Export CSV";
 const dsActions=el("div","pqvFileActions");dsActions.append(refs.removeDataset,refs.csv);datasets.append(dsActions);
 hint(ds,"Select Advanced for dataset management and CSV export.");
 for(const name of ["All","Files","Format","Matrix","Datasets"]){const b=el("button","",name);b.type="button";b.dataset.fileSection=name;b.onclick=()=>select(name);buttons.set(name,b);tabs.append(b);}
 function select(name){if(!buttons.has(name))return;selected=name;showDemo(false);
  for(const [key,b] of buttons)b.setAttribute("aria-pressed",String(key===name));
  for(const [key,p] of panes)p.hidden=name!=="All"&&key!==name;
  for(const s of originalSubs){const i=subs.indexOf(s);if(i>=0)subfolds[i](false);}
  updateDetail(quality);
 }
 function selectFor(item){for(const [key,p] of panes){if(p.contains(item)){select(key);return;}}}
 function updateDetail(level){quality=level;for(const sub of originalSubs)sub.classList.remove("detailHidden");
  for(const [pane,h] of hints){
    const controls=detailItems.filter(x=>pane.contains(x.item)&&!!x.key);
    const available=controls.some(x=>!x.item.classList.contains("detailHidden"));h.hidden=available;
    if(selected==="All"&&pane===mat)pane.hidden=!available;
  }
  // The Matrix note belongs in the same scope as the Expert coordinate values; it is also in Help.
  note.hidden=level<2&&!Array.from(pairs.children).some(n=>!n.classList.contains("detailHidden"));
  for(const wrapper of [fmtActions,dsActions])wrapper.hidden=!Array.from(wrapper.children).some(n=>!n.classList.contains("detailHidden"));
 }
 let closeHelp=null;
 if(help){
  help.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M9.2 9.4a2.8 2.8 0 1 1 4.4 2.3c-1.3.8-1.6 1.3-1.6 2.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>';
  help.title="File / Data help";help.setAttribute("aria-label","File / Data help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","File / Data help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","File / Data"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["Files","Open supported data files or drag them into the viewer. Demo loads a built-in example."],
    ["Import options","Select the format, first value column, glyph stride, quantity and units before loading. Apply to loaded file reparses the saved input in memory; it does not reread the disk."],
    ["Matrix coordinates",fullNote],
    ["Datasets","Select a loaded dataset to show it in the active plot. Remove from list removes the record from the viewer, not the original file."],
    ["CSV export","Export the active numerical map as CSV. Linked Slice export requires the current Full result."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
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
 group.addEventListener("keydown",e=>{if(e.key==="Escape"&&!demoList.hidden){showDemo(false);demo.focus({preventScroll:true});e.stopPropagation();}});
 const outside=e=>{if(!demoList.hidden&&!demoList.contains(e.target)&&!demo.contains(e.target))showDemo(false);};let activeDoc=doc;activeDoc.addEventListener("pointerdown",outside);
 function ownerChanged(){const next=group.ownerDocument;if(next===activeDoc)return;closeHelp?.();showDemo(false);activeDoc.removeEventListener("pointerdown",outside);activeDoc=next;activeDoc.addEventListener("pointerdown",outside);}
 select("All");
 return {select,selectFor,updateDetail,ownerChanged,open(){select(selected);},searchExtras(){return [["Open files","Files",open],["Demo","Files",demo],["Supported formats","Files",formats],["Matrix coordinates","Matrix",matrix]].map(([name,path,item])=>({key:"file",name,path:"File / Data · "+path,item}));}};
}
