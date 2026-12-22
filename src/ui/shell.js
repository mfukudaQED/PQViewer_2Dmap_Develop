// SPDX-License-Identifier: MPL-2.0
import {mountAnimationPlayback} from "./animation-playback.js";
import {mountCommandExpression} from "./command-expression.js";
import {mountTextBox} from "./text-box.js";
import {mountMarksMouse} from "./marks-mouse.js";
import {mountAppearancePanel} from "./appearance-panel.js";
import {mountPluginLauncher} from "./plugin-launcher.js";
import {mountGridPanel} from "./grid-panel.js";
import {mountColorbarsPanel} from "./colorbars-panel.js";
import {mountAxesPanel} from "./axes-panel.js";
import {mountGlyphPanel} from "./glyph-panel.js";
import {mountContourPanel} from "./contour-panel.js";
import {mountColorMap} from "./color-map.js";
import {mountExportConfig} from "./export-config.js";
import {mountPlotManager} from "./plot-manager.js";
import {mountFileData} from "./file-data.js";
// Shared plugin icon catalog from PQViewer_3DXR 7644a0f.
const marks={
  "file-data":"M3 6h7l2 2h9v11H3z M3 11h18",
  appearance:"M12 3a9 9 0 1 0 0 18c5 0-2-7 5-7 7 0 4-11-5-11 M7 12h1 M10 8h1 M15 8h1",
  "atoms-bonds":"M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M2 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M16 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M6 15l5-7m2 0 5 7",
  materials:"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M7 11q1-4 5-4 M6 18q10 0 13-11",
  polyhedra:"M12 2 3 9l9 13 9-13z M3 9l9 4 9-4 M12 2v20",
  supercell:"M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M3 12l9 5 9-5 M7.5 9.5l9-5",
  md:"M6 4v16l13-8z", "camera-view":"M3 7h5l2-3h4l2 3h5v13H3z M8 13a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  symmetry:"M12 2v20M8 6 2 16h6z M16 6l6 10h-6z",
  "local-symmetry":"M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 2v5m0 10v5M2 12h5m10 0h5",
  reciprocal:"M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10",
  unfolding:"M3 19Q8 4 21 5 M3 5q12 0 18 14 M12 3v18",
  builder:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.2-3.2a5.6 5.6 0 0 1-7.3 7.3l-7.7 7.7a2 2 0 0 1-2.8-2.8l7.7-7.7a5.6 5.6 0 0 1 7.3-7.3ZM5 19l.2-.2",
  interface:"M3 7h18l-4-4M21 17H3l4 4",field:"M2 12C5-2 9 2 12 12s7 14 10 0",
  objects:"M2 12l6-9 6 9z M9 17a5 5 0 1 0 10 0 5 5 0 1 0-10 0",
  speck:"M12 2Q12 12 2 12Q12 12 12 22Q12 12 22 12Q12 12 12 2",
  webxr:"M2 6h20v12h-7l-3-4-3 4H2z M6 11h2m8 0h2",
  keymap:"M2 5h20v14H2z M6 10h1m4 0h1m4 0h1M8 15h8",
  "debug-status":"M3 4.5h18v12H3zM12 16.5v3m-4 0h8M5.6 10.7h3l1.4-2.8 2 5.1 1.8-3h4.6",
  "blender-export":"M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5",
  layers:"M2 7l10-5 10 5-10 5z M2 12l10 5 10-5M2 17l10 5 10-5",
  panel:"M2 4h20v16H2z M9 4v16",menu:"M4 6h16M4 12h16M4 18h16",
  eye:"M2 12Q12-2 22 12Q12 26 2 12 M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0"
};
const artwork={"symmetry":"<path d=\"M12 2v3m0 3v3m0 3v3m0 3v2M8 5 2 9v6l6 4ZM16 5l6 4v6l-6 4Z\"/>","unfolding":"<path stroke-width=\"2.6\" d=\"M2 18C6 18 7 5 12 5s6 13 10 13\"/><path stroke-width=\"1.15\" d=\"M2 6C6 6 7 19 12 19S18 6 22 6\"/><circle cx=\"12\" cy=\"5\" r=\"2\" stroke=\"none\" fill=\"currentColor\"/>","interface":"<path d=\"M2 12h20\"/><circle cx=\"5\" cy=\"6\" r=\"2.2\"/><circle cx=\"5\" cy=\"18\" r=\"2.3\" stroke=\"none\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"6\" r=\"2.2\"/><circle cx=\"12\" cy=\"18\" r=\"2.3\" stroke=\"none\" fill=\"currentColor\"/><circle cx=\"19\" cy=\"6\" r=\"2.2\"/><circle cx=\"19\" cy=\"18\" r=\"2.3\" stroke=\"none\" fill=\"currentColor\"/>","vector":"<path d=\"M3 10l6-6H5M9 4v4M14 9l7-4-1 4M21 5l-4-1M4 21l3-7-4 2M7 14l2 4M14 21l6-6h-4m4 0v4\"/><circle cx=\"3\" cy=\"10\" r=\"1.4\" stroke=\"none\" fill=\"currentColor\"/><circle cx=\"14\" cy=\"9\" r=\"1.4\" stroke=\"none\" fill=\"currentColor\"/><circle cx=\"4\" cy=\"21\" r=\"1.4\" stroke=\"none\" fill=\"currentColor\"/><circle cx=\"14\" cy=\"21\" r=\"1.4\" stroke=\"none\" fill=\"currentColor\"/>","rcp":"<path d=\"M2 12C2 2 12 2 17 5S23 17 17 20 2 20 2 12ZM3 8C14 7 7 18 20 16M12 4c4 2 1 7 9 7\"/>"};
const pluginSvg=k=>Object.hasOwn(artwork,k)?'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'+artwork[k]+'</svg>':'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+(k==="atom"?[0,60,120].map(a=>'<ellipse cx="12" cy="12" rx="11" ry="4.3" transform="rotate('+a+' 12 12)"/>').join("")+'<circle cx="12" cy="12" r="1"/>':'<path d="'+(marks[k]||marks.layers)+'"/>')+'</svg>';
const entries=[
 ["file","File / Data","Data","Input","file-data"],
 ["plot","Plot Manager","Plot Manager","Input","panel"],
 ["map","Color Map","Color Map","Visualize","map2d"],
 ["contour","Contour","Contour","Visualize","rcp"],
 ["axes","Axes","Axes","Visualize","axes2d"],
 ["colorbars","Colorbars","Colorbars","Visualize","colorbars2d"],
 ["grid","Grid / Zero lines","Grid / Zero lines","Visualize","grid2d"],
 ["vector","Vector / Tensor / Atoms","Vector / Tensor / Atoms","Visualize","vector"],
 ["appearance","Appearance","Colors / Font","Visualize","appearance"],
 ["mouse","Marks / Mouse","Marks / Mouse","Tools","mouse2d"],
 ["text","Text box","Text box","Tools","text2d"],
 ["code","Command / Expression","Command / Expression","Tools","code2d"],
 ["export","Export / Config","Export / Config","Tools","blender-export"],
 ["play","Animation / Playback","Animation / Playback","Tools","md"],
 ["status","Status","","Tools","debug-status"]
];
Object.assign(marks,{map2d:"M3 3h18v18H3zM3 15c5-8 10 3 18-7M3 10c5-6 11 4 18-2",colorbars2d:"M4 3h5v18H4zM15 3h5v18h-5zM4 8h5M4 13h5M4 17h5M15 8h5M15 13h5M15 17h5",axes2d:"M4 3v17h17M4 8h3M4 14h3M10 20v-3M16 20v-3",grid2d:"M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18",mouse2d:"M8 3h8a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4ZM4 10h16M12 3v7",text2d:"M5 5h14M12 5v14M8 19h8",code2d:"M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16"});
const quickIcon='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 2.7 7.65 5.05 10.25 5.43 8.37 7.26 8.82 9.85 6.5 8.63 4.18 9.85 4.63 7.26 2.75 5.43 5.35 5.05Z" stroke-linejoin="round"/><rect x="14" y="3" width="7" height="7" rx="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.7"/></svg>';
const alias={glyphWidth:"glyph line width",glyphCmap:"glyph palette colormap",tensorMode:"tensor principal ellipse",glyphRange:"glyph range",glyphMin:"glyph color min",glyphMax:"glyph color max",atomLabel:"atom label symbols index",atomSize:"atom size radius",contourDash:"line style contour dash pattern",count:"contour divisions count levels",zeroContour:"emphasize zero contour",manualLevels:"manual contour levels",contourDashLength:"dash length",contourGapLength:"gap length",contourDotLength:"dot length",png:"PNG raster image export",pdf:"PDF vector hybrid image export",exportCsv:"CSV numerical data export",saveConfig:"save configuration JSON settings",loadConfig:"load configuration JSON settings",saveStyle:"save plot style JSON",loadStyle:"load plot style JSON",exportWidth:"width px raster image output",exportHeight:"height px raster image output",pdfWidthMM:"PDF width mm physical",multiGap:"horizontal gap",multiVGap:"vertical gap",plotRow:"row automatic placement",plotCol:"column automatic placement",title:"title text",panelLabel:"panel label text",titleDX:"title dx x offset",titleDY:"title dy y offset",panelLabelDX:"panel label dx x offset",panelLabelDY:"panel label dy y offset",normalization:"logarithmic linear color scale",mapSource:"map data scalar vector tensor",colormapId:"palette color map colour",glyphScale:"arrow length vector scale",glyphLengthMode:"arrow length magnitude uniform",barSide:"colorbar legend position",glyphBarSide:"glyph colorbar legend position",axisRange:"axis limits x y",zoomMode:"pan zoom mouse",animPrev:"previous frame prev",animNext:"next frame",animPlay:"play pause",animFrame:"frame scrub slider",commandText:"commands command editor script",exprXMin:"x minimum x min",exprXMax:"x maximum x max",exprYMin:"y minimum y min",exprYMax:"y maximum y max",exprNX:"nx x grid points",exprNY:"ny y grid points",annotation:"text box label",annotationX:"x fraction x position plot fraction",annotationY:"y fraction y position plot fraction",annotationRotation:"rotation deg degrees",figureWidth:"figure size width",figureHeight:"figure size height"};
export function mountShell({panel,groups,subs,detailItems,folds,subfolds,refs,setSearchOpen,updatePanel,linkedMode,getDataInfo}){
 const doc=panel.ownerDocument,el=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const labels=new Map(entries.map(e=>[e[0],e[1]]));
 const groupMap=new Map(entries.filter(e=>e[2]).map(e=>[e[0],groups.find(g=>g.querySelector("h4").textContent.replace(/[+−?]/g,"").trim()===e[2])]));
 if([...groupMap.values()].some(g=>!g))throw Error("Unmapped Control Panel group");
 const summary=panel.querySelector("summary"),title=summary.querySelector("b"),top=refs.pqvControlTop,detailStrip=refs.pqvSettingsDetail;
 title.replaceChildren(doc.createTextNode("Control"),el("span","pqNavTitleSuffix"," Panel"));
 summary.insertBefore(detailStrip,refs.controlSearchToggle);refs.controlSearchToggle.classList.add("pqSharedSearchToggle");
 refs.controlSearchToggle.title="Search plugins and settings (Ctrl+/)";
 const body=el("div","pqShellBody"),host=el("div","pqNavHost"),rail=el("nav","pqNavRail"),content=el("div","pqShellContent");rail.setAttribute("aria-label","Plugins");host.append(rail);body.append(host,content);panel.append(body);groups.forEach(g=>content.append(g));
 const statusView=el("section","pqStatusView"),statusHeading=el("h4","pqStatusHeading","Status"),
       statusLabel=el("h5","pqStatusLabel","Latest message"),statusText=el("p","pqStatusMessage"),original=doc.getElementById("status");
 statusHeading.id="pqvStatusHeading";
 statusView.setAttribute("aria-labelledby",statusHeading.id);
 statusView.append(statusHeading,statusLabel,statusText);content.append(statusView);
 const syncStatus=()=>{
  const message=original.textContent;
  const isError=/^Error:|Could not|unavailable/i.test(message);
  statusText.textContent=message;
  statusText.classList.toggle("pqStatusMessageError",isError);
  original.classList.toggle("pqStatusError",isError);
 };
 syncStatus();
 new MutationObserver(syncStatus).observe(original,{childList:true,characterData:true,subtree:true});
 const fileUI=mountFileData({group:groupMap.get("file"),refs,detailItems,subs,subfolds,linkedMode,getDataInfo});
 const plotUI=mountPlotManager({group:groupMap.get("plot"),refs,detailItems,subs,subfolds});
 const exportUI=mountExportConfig({group:groupMap.get("export"),refs,detailItems});
 const mapUI=mountColorMap({group:groupMap.get("map"),refs,detailItems});
 const contourUI=mountContourPanel({group:groupMap.get("contour"),detailItems});
 const glyphUI=mountGlyphPanel({group:groupMap.get("vector"),refs,detailItems});
 const axesUI=mountAxesPanel({group:groupMap.get("axes"),refs,detailItems});
 const colorbarsUI=mountColorbarsPanel({group:groupMap.get("colorbars"),detailItems});
 const gridUI=mountGridPanel({group:groupMap.get("grid"),detailItems});
 const appearanceUI=mountAppearancePanel({group:groupMap.get("appearance"),refs,detailItems});
 const marksUI=mountMarksMouse({group:groupMap.get("mouse"),refs,detailItems});
 const textUI=mountTextBox({group:groupMap.get("text"),refs});
 const commandUI=mountCommandExpression({group:groupMap.get("code"),refs,detailItems});
 const animationUI=mountAnimationPlayback({group:groupMap.get("play"),refs,detailItems});
 const hints=new Map(groups.map(g=>{const h=el("p","small pqDetailHint","No settings at this detail level. Select Advanced or Expert.");g.append(h);return [g,h];}));
 let selected="file",quality=0,shown=false,revealed=null,first=true,launcher;
 const navButtons=new Map(),press=(b,on)=>b?.setAttribute("aria-pressed",String(on));
 function button(key,name,icon){const b=el("button");b.type="button";b.title=name;b.setAttribute("aria-label",name);b.innerHTML=icon;b.append(el("span","",name));b.lastChild.setAttribute("aria-hidden","true");b.dataset.key=key;press(b,false);rail.append(b);return b;}
 const menu=button("menu","Plugin names",pluginSvg("menu"));menu.className="pqNavLabelsToggle";
 const quick=button("quick","Quick Access",quickIcon);
 function closeNames(){rail.removeAttribute("data-show-names");press(menu,false);}
 menu.onclick=()=>press(menu,rail.toggleAttribute("data-show-names"));
 quick.addEventListener("click",closeNames);
 function refresh(){for(const [k,g] of groupMap)g.classList.toggle("pqInactive",shown||k!==selected);statusView.hidden=shown||selected!=="status";for(const [k,b] of navButtons)press(b,!shown&&k===selected);press(quick,shown);panel.classList.toggle("pqLauncherShowing",shown);}
 function open(key){if(!labels.has(key))return;first=false;launcher?.dismiss();shown=false;selected=key;closeNames();clearReveal();if(!panel.open){panel.open=true;updatePanel();}const g=groupMap.get(key);if(g)folds[groups.indexOf(g)](false);if(key==="file")fileUI.open();if(key==="plot")plotUI.open();if(key==="export")exportUI.open();if(key==="map")mapUI.open();if(key==="contour")contourUI.open();if(key==="vector")glyphUI.open();if(key==="axes")axesUI.open();if(key==="colorbars")colorbarsUI.open();if(key==="grid")gridUI.open();if(key==="appearance")appearanceUI.open();if(key==="mouse")marksUI.open();if(key==="text")textUI.open();if(key==="code")commandUI.open();if(key==="play")animationUI.open();refresh();content.scrollTop=0;setSearchOpen(false);}
 for(const [key,name,, ,icon] of entries){const b=button(key,name,pluginSvg(icon));b.dataset.navKey=key;b.onclick=()=>open(key);navButtons.set(key,b);}
 launcher=mountPluginLauncher(doc,content,quick,{
 entries(){return entries.map(([id,name,,group])=>({id,name:id==="vector"?"Glyphs / Atoms":name,fullName:name,group,icon:navButtons.get(id).querySelector("svg")}));},
 open(id){open(id);navButtons.get(id)?.focus({preventScroll:true});},
 visibility(on){shown=on;if(on){closeNames();setSearchOpen(false);clearReveal();}refresh();content.scrollTop=0;}
 });
 function setInitial(){if(!panel.open)return;if(first){first=false;launcher.open();}}
 panel.addEventListener("toggle",()=>{if(!panel.open){launcher.dismiss();closeNames();}else setInitial();});
 // Measure intrinsic text at the selected UI font, independently of the previous
 // header layout. A short title is enough at ordinary narrow widths; when even
 // that cannot fit, keep title and search above an uncompressed detail strip.
 let headerMeasureContext=null;
 try{headerMeasureContext=doc.createElement("canvas").getContext("2d");}catch{}
 const px=v=>parseFloat(v)||0;
 function headerTextWidth(text,style,weight=style.fontWeight){
  if(headerMeasureContext){
   headerMeasureContext.font=[style.fontStyle,weight,style.fontSize,style.fontFamily].join(" ");
   return headerMeasureContext.measureText(text).width;
  }
  // A conservative em estimate also works in canvas-free test/browser contexts.
  return [...text].reduce((sum,c)=>sum+(c===" "?.4:.72),0)*(px(style.fontSize)||14);
 }
 function horizontalBox(style){return px(style.paddingLeft)+px(style.paddingRight)+px(style.borderLeftWidth)+px(style.borderRightWidth)+px(style.marginLeft)+px(style.marginRight);}
 function measure(){if(!panel.open)return;
  const view=panel.ownerDocument.defaultView,style=view.getComputedStyle(panel),ss=view.getComputedStyle(summary),ts=view.getComputedStyle(title),row=detailStrip.querySelector(".pqvPluginUiRow"),rs=view.getComputedStyle(row),ds=view.getComputedStyle(detailStrip);
  const gap=px(ss.columnGap),room=summary.clientWidth-px(ss.paddingLeft)-px(ss.paddingRight);
  const buttons=[...detailStrip.querySelectorAll("[data-pqv-detail]")];
  const detailWidth=horizontalBox(ds)+horizontalBox(rs)+Math.max(0,buttons.length-1)*px(rs.columnGap)+buttons.reduce((sum,b)=>{
   const bs=view.getComputedStyle(b);return sum+horizontalBox(bs)+Math.ceil(headerTextWidth(b.textContent,bs,Math.max(600,Number(bs.fontWeight)||400)));
  },0);
  const searchWidth=refs.controlSearchToggle.getBoundingClientRect().width+2*gap;
  const full=headerTextWidth("Control Panel",ts),short=headerTextWidth("Control",ts),spare=2;
  const stacked=short+detailWidth+searchWidth+spare>room;
  const shortTitle=stacked?full+searchWidth-gap+spare>room:full+detailWidth+searchWidth+spare>room;
  panel.classList.toggle("pqHeaderStacked",stacked);panel.classList.toggle("pqNavShortTitle",shortTitle);
  // Read after applying layout so the nav/content fills the *actual* header height.
  const h=Math.max(0,Math.floor(panel.clientHeight-px(style.paddingTop)-px(style.paddingBottom)-summary.offsetHeight));
  if(body.style.height!==h+"px")body.style.height=h+"px";
 }
 let measurePending=null;
 function scheduleMeasure(){
  const view=panel.ownerDocument.defaultView;if(!view||measurePending?.view===view)return;
  const request={view};measurePending=request;
  const run=()=>{if(measurePending!==request)return;measurePending=null;measure();};
  if(view.requestAnimationFrame)view.requestAnimationFrame(run);else view.setTimeout(run,0);
 }
 const ro=new ResizeObserver(scheduleMeasure);[panel,summary,detailStrip].forEach(e=>ro.observe(e));panel.addEventListener("toggle",scheduleMeasure);
 const uiRootObserver=new MutationObserver(scheduleMeasure);
 function observeUIRoot(){
  // An inactive or closed popup may never deliver its queued animation frame.
  if(measurePending?.view!==panel.ownerDocument.defaultView)measurePending=null;
  uiRootObserver.disconnect();uiRootObserver.observe(panel.ownerDocument.documentElement,{attributes:true,attributeFilter:["style","class"]});panel.ownerDocument.fonts?.ready.then(scheduleMeasure);
 }
 observeUIRoot();
 const list=el("div");list.id="pqvSearchResults";list.setAttribute("role","listbox");list.setAttribute("aria-label","Search results");list.hidden=true;refs.controlSearchStatus.before(list);
 const input=refs.controlSearchInput;input.setAttribute("role","combobox");input.setAttribute("aria-autocomplete","list");input.setAttribute("aria-controls",list.id);
 input.placeholder="Search plugins and settings…";let hits=[],index=-1;
 const norm=s=>String(s||"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
 function applyDetail(value){quality=value;for(const {item,level} of detailItems){item.classList.remove("searchHidden");item.classList.toggle("detailHidden",level>quality&&item!==revealed);}
 for(const sub of subs)sub.classList.toggle("detailHidden",!detailItems.some(x=>sub.contains(x.item)&&!x.item.classList.contains("detailHidden")));
 for(const g of groups){g.classList.remove("detailHidden");hints.get(g).hidden=g===groupMap.get("file")||g===groupMap.get("plot")||g===groupMap.get("export")||g===groupMap.get("map")||g===groupMap.get("contour")||g===groupMap.get("vector")||g===groupMap.get("axes")||g===groupMap.get("colorbars")||g===groupMap.get("grid")||g===groupMap.get("appearance")||g===groupMap.get("mouse")||g===groupMap.get("text")||g===groupMap.get("code")||g===groupMap.get("play")||detailItems.some(x=>g.contains(x.item)&&!x.item.classList.contains("detailHidden"));}
 fileUI.updateDetail(quality);plotUI.updateDetail(quality);exportUI.updateDetail(quality);mapUI.updateDetail(quality);contourUI.updateDetail(quality);glyphUI.updateDetail(quality);axesUI.updateDetail(quality);colorbarsUI.updateDetail(quality);gridUI.updateDetail(quality);appearanceUI.updateDetail(quality);marksUI.updateDetail(quality);textUI.updateDetail();commandUI.updateDetail();animationUI.updateDetail();
 }
 function clearReveal(){revealed?.classList.remove("pqvSearchTarget");revealed=null;applyDetail(quality);}
 function select(i,scroll=false){index=i;[...list.children].forEach((b,j)=>b.setAttribute("aria-selected",String(j===i)));if(i<0)input.removeAttribute("aria-activedescendant");else{const row=list.children[i];input.setAttribute("aria-activedescendant",row.id);if(scroll)row.scrollIntoView({block:"nearest"});}}
 function search(){
  const q=norm(input.value),tokens=q.split(" ").filter(Boolean);hits=[];list.replaceChildren();list.hidden=!tokens.length||refs.controlSearchBox.hidden;input.setAttribute("aria-expanded",String(!list.hidden));
  if(tokens.length&&!list.hidden){
   const corpus=entries.map(([key,name])=>({key,name,path:"Plugin",alias:key==="axes"||key==="colorbars"?"Graph Details":"",plugin:true}));corpus.push(...fileUI.searchExtras());
   const used=new Set();
   for(const {item,key:k,level} of detailItems){
    if(!k||used.has(k)||item.matches("input[type=file][hidden]"))continue;used.add(k);const key=[...groupMap].find(([,g])=>g.contains(item))?.[0];if(!key)continue;
    const term=k.replace(/([a-z])([A-Z])/g,"$1 $2");
    const label=item.closest(".pqFramedVisibility")?item.querySelector("span")?.textContent.trim()||term:Array.from(item.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join(" ").trim()||term;
    const major=item.closest(".pqFramedMajor")?.querySelector(".pqFramedMajorTitle")?.textContent.trim(),minor=item.closest("fieldset")?.querySelector("legend")?.textContent.trim();
    corpus.push({key,name:label,path:[labels.get(key),major,minor].filter(Boolean).join(" · "),term,settingKey:k,alias:term+" "+k+" "+(alias[k]||""),item,level:["Basic","Advanced","Expert"][level]});
   }
   hits=corpus.flatMap(e=>{const name=norm(e.name),hay=norm(e.name+" "+e.path+" "+(e.alias||""));if(!tokens.every(t=>hay.includes(t)))return [];return [{...e,score:(name===q?100:norm(e.term||"")===q?95:name.startsWith(q)?70:name.includes(q)?55:tokens.every(t=>name.includes(t))?40:10)+(e.plugin?6:0)}];}).sort((a,b)=>b.score-a.score).slice(0,24);
   for(const [i,e] of hits.entries()){const row=el("div");row.id="pqvSearchResult"+i;row.dataset.result=String(i);if(e.settingKey)row.dataset.settingKey=e.settingKey;row.setAttribute("role","option");row.append(el("strong","",e.name),el("span","",[e.path,e.level].filter(Boolean).join(" · ")));list.append(row);}
  }
  refs.controlSearchStatus.textContent=!tokens.length?"Search plugins and settings":!hits.length?"No matching settings":matchMedia("(any-pointer:fine)").matches?"↑ ↓ Select   Enter Open   Esc Close":"Tap a result to jump";
  select(hits.length?0:-1);
 }
 function activate(i){const h=hits[i];if(!h)return;open(h.key);if(h.item){if(h.key==="file")fileUI.selectFor(h.item);if(h.key==="plot")plotUI.selectFor(h.item);if(h.key==="export")exportUI.selectFor(h.item);if(h.key==="map")mapUI.selectFor(h.item);if(h.key==="contour")contourUI.selectFor(h.item);if(h.key==="vector")glyphUI.selectFor(h.item);if(h.key==="axes")axesUI.selectFor(h.item);if(h.key==="colorbars")colorbarsUI.selectFor(h.item);if(h.key==="grid")gridUI.selectFor(h.item);if(h.key==="appearance")appearanceUI.selectFor(h.item);if(h.key==="mouse")marksUI.selectFor(h.item);if(h.key==="text")textUI.selectFor(h.item);if(h.key==="code")commandUI.selectFor(h.item);if(h.key==="play")animationUI.selectFor(h.item);revealed=h.item;applyDetail(quality);const sub=h.item.closest(".subgrp");if(sub)subfolds[subs.indexOf(sub)](false);h.item.classList.add("pqvSearchTarget");(h.item.closest(".pqvAppearanceSlider")||h.item).scrollIntoView({block:"center"});setTimeout(()=>h.item.classList.remove("pqvSearchTarget"),2000);}}
 list.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.target.closest("[data-result]"))e.preventDefault();});
 list.addEventListener("click",e=>{const row=e.target.closest("[data-result]");if(row)activate(Number(row.dataset.result));});
 input.addEventListener("keydown",e=>{if(e.isComposing||refs.controlSearchBox.hidden)return;if(!["Escape","ArrowDown","ArrowUp","Enter"].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();if(e.key==="Escape"){setSearchOpen(false);refs.controlSearchToggle.focus();return;}if(e.key==="Enter"){activate(index);return;}if(hits.length)select((index+(e.key==="ArrowDown"?1:-1)+hits.length)%hits.length,true);});
 function outside(e){if(!rail.contains(e.target))closeNames();if(!refs.controlSearchBox.hidden&&!refs.controlSearchBox.contains(e.target)&&!refs.controlSearchToggle.contains(e.target))setSearchOpen(false);}
 doc.addEventListener("pointerdown",outside);panel.addEventListener("pointerdown",outside);
 panel.addEventListener("keydown",e=>{if(e.key==="Escape")closeNames();});
 const media=matchMedia("(max-width:760px)");if(media.matches){panel.open=false;updatePanel();}else setInitial();
 refresh();panel.classList.add("pqReady");measure();return {open,applyDetail,clearReveal,search,syncGlyphControls(){glyphUI.syncControls();},syncColorbarControls(){colorbarsUI.syncControls();},syncGridControls(){gridUI.syncControls();},syncAppearanceControls(){appearanceUI.syncControls();},ownerChanged(){launcher.relocate(panel.ownerDocument);fileUI.ownerChanged();plotUI.ownerChanged();exportUI.ownerChanged();mapUI.ownerChanged();contourUI.ownerChanged();glyphUI.ownerChanged();axesUI.ownerChanged();colorbarsUI.ownerChanged();gridUI.ownerChanged();appearanceUI.ownerChanged();marksUI.ownerChanged();textUI.ownerChanged();commandUI.ownerChanged();animationUI.ownerChanged();observeUIRoot();measure();}};
}
