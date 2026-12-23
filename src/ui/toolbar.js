/* SPDX-License-Identifier: MPL-2.0; shared PQViewer 3DXR viewport controls, adapted to 2Dmap actions. */
const icon=(paths,cls="")=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const icons={
 open:icon('<path d="M3 10V6a1 1 0 0 1 1-1h4.3l2 2H18a1 1 0 0 1 1 1v2M3 10l1.45 8a1 1 0 0 0 .98.82h12.4a1 1 0 0 0 .95-.7L21 11.3a1 1 0 0 0-.95-1.3H3Z"/>','pqvPreciseGlyph'),
 view:icon('<path d="M3.1 7.15V5.4a1.6 1.6 0 0 1 1.6-1.6h2.2m10.2 0h2.2a1.6 1.6 0 0 1 1.6 1.6v1.75m0 9.7v1.75a1.6 1.6 0 0 1-1.6 1.6h-2.2m-10.2 0H4.7a1.6 1.6 0 0 1-1.6-1.6v-1.75M5.3 12q6.7-7.4 13.4 0-6.7 7.4-13.4 0Z"/><circle cx="12" cy="12" r="1.54" fill="currentColor" stroke="none"/>','pqvPreciseGlyph'),
 export:icon('<path d="M12 14.5V3.5m-3.5 3.7L12 3.5l3.5 3.7M4 13.5v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5"/>','pqvPreciseGlyph'),
 keyboard:icon('<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.01m4 0h.01m4 0h.01m4 0h.01M6 12.5h.01m4 0h.01m4 0h.01m4 0h.01M8 16h8"/>','pqvPreciseGlyph'),
 more:icon('<path d="m9 6 6 6-6 6"/>').replace('stroke-width="1.55"','stroke-width="1.7"'),
 help:icon('<path d="M20.9 11.2a8.9 8.9 0 1 0-14.9 6.6L4.3 21l4.8-1.75a8.9 8.9 0 0 0 11.8-8.05Z"/><g transform="translate(-.16 -.44)"><circle cx="13.17" cy="8" r=".96" fill="currentColor" stroke="none"/><path d="M10.85 10.82h1.84l-1.36 4.45q-.16.65.62.4l.96-.41" stroke-width="1.24"/></g>').replace('stroke-width="1.55"','stroke-width="1.65"'),
 play:icon('<path d="m9 5 11 7-11 7z"/>'),back:icon('<path d="m14 6-6 6 6 6"/>'),
 fit:icon('<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/><circle cx="12" cy="12" r="1.5"/>'),
 png:icon('<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.5" cy="9" r="1.2"/><path d="m4 16 4-4 3 3 3.5-4 5.5 5.5"/>'),
 pdf:icon('<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>'),
 config:icon('<path d="M6 4v16M12 4v16M18 4v16M3.8 9h4.4m1.6 6h4.4m1.6-7h4.4"/>'),
 map:icon('<rect x="4" y="4" width="16" height="16" rx="1.7"/><path d="m4 15 5-4 4 2 7-5"/>'),
 marks:icon('<circle cx="12" cy="12" r="5"/><path d="M12 3v4m0 10v4M3 12h4m10 0h4"/>')
};
export function mountToolbar({linkedMode=false,openPanel}={}){
 const d=document,$=id=>d.getElementById(id),stage=$("plotStage"),header=$("headerActions");
 if(!stage||$("plotQuickButtons"))return;
 const make=(tag,cls="",label="")=>{const n=d.createElement(tag);n.className=cls;if(label)n.textContent=label;return n;};
 const button=(id,label,glyph,cls="pqvViewportButton")=>{const b=make("button",cls);b.type="button";if(id)b.id=id;b.title=label;b.setAttribute("aria-label",label);b.innerHTML=glyph;return b;};
 const dock=make("div","plotQuickButtons");dock.id="plotQuickButtons";dock.setAttribute("role","group");dock.setAttribute("aria-label","Plot quick actions");
 const group=make("div");group.id="pqvViewportQuickGroup";group.setAttribute("role","group");group.setAttribute("aria-label","More plot tools");
 const op=button("pqvQuickOpen","Open",icons.open),view=button("pqvQuickView","View",icons.view),exp=button("pqvQuickExport","Export",icons.export),more=button("pqvQuickMore","More plot tools",icons.more),help=button("pqvQuickHelp","Show tool names",icons.help);
 stage.append(dock);dock.append(op,view,more,group,help);more.setAttribute("aria-controls",group.id);
 let opened=null,overflow=false;const panels=new Map(),syncers=[];
 const src=id=>$(id),proxy=(node,source,extraDisabled=()=>false)=>{const sync=()=>{node.disabled=!source||source.disabled||extraDisabled();};syncers.push(sync);if(source)new MutationObserver(sync).observe(source,{attributes:true,attributeFilter:["disabled"]});sync();};
 const sync=()=>syncers.forEach(fn=>fn());
 function shell(trigger,label,cls){const p=make("div","pqvViewportPanel "+cls);p.id=trigger.id+"Panel";p.hidden=true;p.setAttribute("role","group");p.setAttribute("aria-label",label);trigger.setAttribute("aria-controls",p.id);trigger.setAttribute("aria-expanded","false");trigger.onclick=()=>show(opened===trigger?null:trigger);panels.set(trigger,p);stage.append(p);return p;}
 function heading(p,label){p.append(make("div","pqvExportMenuTitle",label));}
 function row(p,label,glyph,action,source,cls="pqvQuickMenuRow",extraDisabled){const b=button(null,label,glyph,cls);b.append(make("span","",label));b.onclick=()=>{if(b.disabled)return;action();show(null,true);};if(source)proxy(b,source,extraDisabled);p.append(b);return b;}
 function act(p,label,glyph,id,cls,extraDisabled){const source=src(id);return row(p,label,glyph,()=>source?.click(),source,cls,extraDisabled);}
 const open=shell(op,"Open","pqvActionMenu pqvCompactMenu"),openPage=make("div","pqvDemoMenuPage"),demoPage=make("div","pqvDemoMenuPage");demoPage.id="pqvDemoOptions";demoPage.hidden=true;open.append(openPage,demoPage);heading(openPage,"Open");
 if(linkedMode)row(openPage,"Open standalone 2Dmap",icons.open,()=>window.open(new URL("index.html",location.href).href,"_blank","noopener"));
 else act(openPage,"Open files",icons.open,"openFile");
 const demoRow=button(null,"Demo",icons.play,"pqvQuickMenuRow");demoRow.append(make("span","","Demo"));demoRow.setAttribute("aria-controls",demoPage.id);demoRow.setAttribute("aria-expanded","false");openPage.append(demoRow);proxy(demoRow,src("demo"),()=>linkedMode);
 act(openPage,"Load config",icons.config,"loadConfig");act(openPage,"Tutorial",icons.help,"guide");
 const back=button(null,"Back",icons.back,"pqvQuickMenuRow");back.append(make("span","","Back"));demoPage.append(back);
 for(const source of src("demoMenu")?.querySelectorAll("[data-demo]")||[]){row(demoPage,source.textContent.trim(),icons.play,()=>source.click(),source,undefined,()=>linkedMode||src("demo")?.disabled);}
 function showDemo(on,focus=false){openPage.hidden=!!on;demoPage.hidden=!on;demoRow.setAttribute("aria-expanded",String(on));position();if(focus)(on?back:demoRow).focus({preventScroll:true});}
 demoRow.onclick=()=>{if(!demoRow.disabled)showDemo(true,true);};back.onclick=()=>showDemo(false,true);
 const viewPane=shell(view,"View","pqvActionMenu pqvCompactMenu pqvViewQuickMenu");heading(viewPane,"View");act(viewPane,"Fit / Reset",icons.fit,"resetView");
 const exportPane=shell(exp,"Export","pqvActionMenu pqvExportMenu");heading(exportPane,"Export");
 for(const [id,label,glyph] of [["png","PNG",icons.png],["pdf","PDF",icons.pdf],["saveConfig","Config",icons.config]]){const r=make("div","pqvExportMenuRow");act(r,label,glyph,id,"pqvExportMenuMain");exportPane.append(r);}
 const items=[[exp,"Export"]];
 if(typeof openPanel==="function"){const cmap=button("pqvQuickColorMap","Color Map",icons.map),marks=button("pqvQuickMarks","Marks / Mouse",icons.marks);
  cmap.onclick=()=>{show(null);setOverflow(false);openPanel("map");};marks.onclick=()=>{show(null);setOverflow(false);openPanel("mouse");};items.push([cmap,"Color Map"],[marks,"Marks / Mouse"]);}
 for(const [b,label] of items){const wrapper=make("span","pqvOverflowItem");const caption=make("span","",label);caption.setAttribute("aria-hidden","true");wrapper.append(b,caption);wrapper.addEventListener("click",e=>{if(e.target===wrapper)b.click();});group.append(wrapper);}
 const legend=shell(help,"Toolbar icons","pqvViewportLegend");const list=make("ul","pqvViewportLegendList");legend.append(list);
 function legendFill(){list.replaceChildren(...[[op,"Open"],[view,"View"],...items].map(([control,label])=>{const li=make("li"),b=button(null,label,"","");const glyph=make("span","pqvViewportLegendIcon");glyph.innerHTML=control.querySelector("svg").outerHTML;b.append(glyph,make("span","",label));b.disabled=control.disabled;b.onclick=()=>{show(null);if(group.contains(control)&&dock.classList.contains("pqvViewportCompact"))setOverflow(true);control.click();};li.append(b);return li;}));}
 function show(trigger,focus=false){const prior=opened;if(trigger&&dock.classList.contains("pqvViewportCompact")&&!group.contains(trigger))overflow=false;opened=trigger;for(const [b,p] of panels){p.hidden=b!==trigger;b.setAttribute("aria-expanded",String(b===trigger));}if(trigger===op)showDemo(false);if(trigger===help)legendFill();sync();position();if(focus&&prior)(group.hidden&&group.contains(prior)?more:prior).focus({preventScroll:true});}
 function syncOverflow(){const compact=dock.classList.contains("pqvViewportCompact");group.hidden=compact&&!overflow;more.setAttribute("aria-expanded",String(compact&&overflow));more.setAttribute("aria-label",overflow?"Fewer plot tools":"More plot tools");more.title=more.getAttribute("aria-label");}
 function setOverflow(on,focus=false){overflow=on;if(!on&&opened&&group.contains(opened))show(null);syncOverflow();position();if(focus)more.focus({preventScroll:true});}
 function position(){const rect=stage.getBoundingClientRect();if(!rect.width||!rect.height)return;const compact=rect.width<596||window.innerWidth<600;dock.classList.toggle("pqvViewportCompact",compact);dock.style.setProperty("--pqv-quick-room",Math.max(44,Math.floor(rect.width-dock.offsetLeft-10))+"px");dock.style.setProperty("--pqv-quick-plot-height",rect.height+"px");syncOverflow();if(!opened)return;const fromOverflow=compact&&group.contains(opened);const anchor=fromOverflow&&!group.hidden?group:dock;const p=panels.get(opened),g=anchor.getBoundingClientRect(),a=(fromOverflow&&group.hidden?more:opened).getBoundingClientRect();p.style.left=Math.max(8,Math.min(a.left-rect.left-5,rect.width-p.offsetWidth-10))+"px";p.style.bottom=Math.max(55,rect.bottom-g.top+7)+"px";p.style.maxHeight=Math.max(40,g.top-rect.top-14)+"px";}
 more.onclick=()=>{if(opened)show(null);setOverflow(!overflow);};
 document.addEventListener("pointerdown",e=>{if(opened&&!panels.get(opened).contains(e.target)&&!dock.contains(e.target))show(null);if(overflow&&!dock.contains(e.target)&&!(opened&&panels.get(opened).contains(e.target)))setOverflow(false);},true);
 document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(opened===op&&!demoPage.hidden&&demoPage.contains(e.target)){e.preventDefault();e.stopPropagation();showDemo(false,true);return;}if(opened&&(panels.get(opened).contains(e.target)||dock.contains(e.target))){e.preventDefault();e.stopPropagation();show(null,true);}else if(overflow&&dock.contains(e.target)){e.preventDefault();e.stopPropagation();setOverflow(false,true);}},true);
 if(header&&!$("pqvHeaderShortcuts")){const key=button("pqvHeaderShortcuts","Keyboard shortcuts",icons.keyboard,"pqcaPanelIconBtn");header.prepend(key);key.onclick=()=>src("shortcuts")?.click();proxy(key,src("shortcuts"));}
 new ResizeObserver(position).observe(stage);window.addEventListener("resize",position);position();sync();return {sync,close:()=>{show(null);setOverflow(false);}};
}
