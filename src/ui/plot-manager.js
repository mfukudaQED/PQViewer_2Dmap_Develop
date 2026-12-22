// SPDX-License-Identifier: MPL-2.0
// Plot Manager uses the original control nodes, settings bindings and plot operations.
import { makeVisibilityStrip } from "./framed-inspector.js";

export function mountPlotManager({group,refs,detailItems,subs,subfolds}){
 const doc=group.ownerDocument,el=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const grid=group.querySelector(":scope > .grid"),head=group.querySelector(":scope > h4");
 const layout=refs.multiCols.closest(".subgrp"),title=group.querySelector('[data-setting="titleShow"]').closest(".subgrp"),label=group.querySelector('[data-setting="panelLabelShow"]').closest(".subgrp");
 group.classList.add("pqPlotManager","pqFramedInspector");grid.dataset.pqvPlotLayout="1";
 const help=head.querySelector(".helpBtn");head.querySelector(".grpToggle").hidden=true;
 function protect(e){if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}}
 head.addEventListener("click",protect,true);
 const tabs=el("div","pqTabs pqDetailStrip pqPlotTabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Plot Manager sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map(),hints=new Map(),originalSubs=[layout,title,label];let selected="All",quality=0;
 function section(key){const p=el("section","pqvPlotSection pqFramedMajor");p.dataset.plotTab=key;panes.set(key,p);grid.append(p);return p;}
 function heading(sub,title){const t=sub.querySelector(".subTitle");for(const n of t.childNodes)if(n.nodeType===3)n.textContent=title;const toggle=t.querySelector(".subToggle");if(toggle)toggle.hidden=true;t.hidden=true;sub.before(el("h5","pqvPlotCaption pqFramedMajorTitle",title));t.addEventListener("click",protect,true);return t;}
 function rename(control,text){const l=control.closest("label");for(const n of l.childNodes)if(n.nodeType===3)n.textContent="";l.insertBefore(doc.createTextNode(text+" "),control);return l;}
 function pair(sub,controls,labels){const row=el("div","pqvPlotPair"),first=controls[0].closest("label");first.before(row);controls.forEach((c,i)=>row.append(rename(c,labels[i])));return row;}
 function note(p,text){const n=el("p","pqvPlotNote pqPlotDetailNote",text);n.hidden=true;p.append(n);hints.set(p,n);}
 const plots=section("Plots"),caption=el("div","pqvPlotSplit"),count=el("span","pqvPlotCount");caption.append(el("h5","pqvPlotCaption pqFramedMajorTitle","Plots"),count);plots.append(caption,refs.plotList);
 // The clickable plot list and the native active-plot selector are both retained.
 const actions=el("div","pqvPlotActions");actions.append(refs.addPlot,refs.dupPlot,refs.delPlot);
 for(const [button,text] of [[refs.addPlot,"Add"],[refs.dupPlot,"Duplicate"],[refs.delPlot,"Delete"]]){button.title=button.textContent;button.setAttribute("aria-label",button.textContent);button.textContent=text;}
 refs.addPlot.classList.add("pqvPlotPrimary");plots.append(actions,rename(refs.activePlot,"Active plot"),refs.sourceInfo);
 refs.sourceInfo.classList.add("pqvPlotNote");
 function syncList(){const rows=[...refs.plotList.querySelectorAll(".plotRow button")];count.textContent=rows.length+" / 8";for(const b of rows){b.setAttribute("aria-pressed",String(b.textContent.startsWith("●")));b.title=b.textContent;} }
 new MutationObserver(syncList).observe(refs.plotList,{childList:true,subtree:true,characterData:true});syncList();
 const lp=section("Layout");lp.append(layout);heading(layout,"Multiplot layout");
 pair(layout,[refs.multiCols,refs.multiRows],["Columns","Rows"]);
 pair(layout,[refs.multiGap,refs.multiVGap],["H gap","V gap"]);
 pair(layout,[refs.plotRow,refs.plotCol],["Row","Column"]);
 const placementNote=el("p","pqvPlotNote","Rows and position: 0 = auto.");
 refs.plotCol.closest(".pqvPlotPair").after(placementNote);
 const sharedNote=layout.querySelector(".small"),fullNote=sharedNote.textContent;
 sharedNote.textContent="Shared axes and color range";sharedNote.classList.add("pqvPlotNote");
 const shareField=el("fieldset","pqFramedFieldset"),shares=el("div","pqvPlotShares");shareField.append(el("legend","","Shared ranges"),shares);sharedNote.before(shareField);shares.append(...[refs.multiShareX,refs.multiShareY,refs.multiShareColor].map(c=>c.closest("label")));
 const shareLabels=["Share X","Share Y","Share color range"];[...shares.children].forEach((l,i)=>{for(const n of l.childNodes)if(n.nodeType===3)n.textContent=" "+shareLabels[i];});
 // The full explanation stays available in Help; avoid duplicating the controls.
 sharedNote.hidden=true;note(lp,"Select Advanced for layout and Expert for shared ranges.");
 const visibilityLabels=[];
 for(const [key,sub,prefix,captionText] of [["Title",title,"title","Title"],["Label",label,"panelLabel","Panel label"]]){
  const p=section(key);p.append(sub);heading(sub,captionText);
  const find=s=>sub.querySelector('[data-setting="'+s+'"]');
  for(const [suffix,text] of [["Font","Font"],["Size","Size"]])rename(find(prefix+suffix),text);
  rename(find(prefix),"Text");
  const show=find(prefix+"Show");for(const n of show.closest("label").childNodes)if(n.nodeType===3)n.textContent=" "+captionText;show.setAttribute("aria-label","Show "+captionText.toLowerCase());visibilityLabels.push(show.closest("label"));
  pair(sub,[find(prefix+"DX"),find(prefix+"DY")],["X offset","Y offset"]);
 }
 const visibility=makeVisibilityStrip(tabs,[visibilityLabels]);
 for(const name of ["All","Plots","Layout","Title","Label"]){const b=el("button","",name);b.type="button";b.dataset.plotSection=name;b.onclick=()=>select(name);buttons.set(name,b);tabs.append(b);}
 function select(name){if(!buttons.has(name))return;selected=name;
  for(const [key,b] of buttons)b.setAttribute("aria-pressed",String(key===name));
  for(const [key,p] of panes)p.hidden=name!=="All"&&key!==name;
  for(const s of originalSubs){const i=subs.indexOf(s);if(i>=0)subfolds[i](false);}
  updateDetail(quality);
 }
 function selectFor(item){if(visibility.contains(item)){visibility.scrollIntoView({block:"nearest"});return;}for(const [key,p] of panes){if(p.contains(item)){select(key);return;}}}
 function updateDetail(level){quality=level;for(const sub of originalSubs)sub.classList.remove("detailHidden");
  const controls=detailItems.filter(x=>lp.contains(x.item)&&!!x.key),available=controls.some(x=>!x.item.classList.contains("detailHidden"));
  hints.get(lp).hidden=available;layout.hidden=!available;
  if(selected==="All")lp.hidden=!available;
  for(const row of group.querySelectorAll(".pqvPlotPair,.pqvPlotShares"))row.hidden=![...row.children].some(n=>!n.classList.contains("detailHidden"));
  shareField.hidden=shares.hidden;
  placementNote.hidden=![refs.multiRows,refs.plotRow,refs.plotCol].some(c=>!c.closest("label").classList.contains("detailHidden"));
 }
 let closeHelp=null;
 if(help){
  help.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M9.2 9.4a2.8 2.8 0 1 1 4.4 2.3c-1.3.8-1.6 1.3-1.6 2.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>';
  help.title="Plot Manager help";help.setAttribute("aria-label","Plot Manager help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Plot Manager help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","Plot Manager"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["Plots","Add or duplicate a plot (up to eight), select it in the list or Active plot menu, and delete the active plot. Each plot retains its own settings and data selection."],
    ["Layout","Rows = 0 uses automatic rows. Row and column = 0 use automatic placement. Horizontal and vertical gaps are independent. Explicit cells are placed first."],
    ["Shared ranges",fullNote],
    ["Title and panel label","Set visibility, text, font, size and independent X/Y offsets for the active plot. Select Advanced for typography and offsets."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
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
