// SPDX-License-Identifier: MPL-2.0
// Reorganize the original Appearance and panel-layout controls without duplicating settings.
export function mountAppearancePanel({group,refs,detailItems}){
 const doc=group.ownerDocument;
 const el=(tag,cls,text)=>{
  const node=doc.createElement(tag);
  if(cls)node.className=cls;
  if(text)node.textContent=text;
  return node;
 };
 const head=group.querySelector(":scope > h4"),grid=group.querySelector(":scope > .grid");
 const help=head.querySelector(".helpBtn");
 group.classList.add("pqAppearancePanel","pqFramedInspector");
 grid.dataset.pqvAppearanceLayout="1";
 for(const node of head.childNodes)if(node.nodeType===3)node.textContent="Appearance";
 head.querySelector(".grpToggle").hidden=true;
 head.addEventListener("click",e=>{
  if(!e.target.closest(".helpBtn")){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 const originalNote=grid.querySelector(".small");
 originalNote.hidden=true;
 const tabs=el("div","pqTabs pqDetailStrip pqAppearanceTabs");
 tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Appearance sections");grid.before(tabs);
 const panes=new Map(),buttons=new Map(),groups=[],sliders=[];
 let selected="All";
 function section(name){
  const pane=el("section","pqvAppearanceSection pqFramedMajor");
  pane.dataset.appearanceTab=name;pane.append(el("h5","pqFramedMajorTitle",name));grid.append(pane);panes.set(name,pane);
  return pane;
 }
 function fieldset(pane,title,settings=true){
  const frame=el("fieldset","pqFramedFieldset");
  frame.append(el("legend","",title));pane.append(frame);
  if(settings)groups.push(frame);
  return frame;
 }
 function label(control,title){
  const row=control.closest("label");
  for(const node of [...row.childNodes])if(node.nodeType===3)node.remove();
  row.prepend(doc.createTextNode(title+" "));
  return row;
 }
 function setting(key,title){
  const control=grid.querySelector('[data-setting="'+key+'"]');
  return label(control,title);
 }
 function slider(key,title,accessibleName){
  const settingLabel=setting(key,title),native=settingLabel.querySelector("input");
  const row=el("div","pqvAppearanceSlider"),caption=el("span","pqvAppearanceSliderCaption",title);
  const range=el("input","pqvAppearanceRange");
  range.type="range";range.min=native.min;range.max=native.max;range.step=native.step;
  range.setAttribute("aria-label",accessibleName+" slider");
  native.setAttribute("aria-label",accessibleName);
  settingLabel.replaceChildren(caption,native);settingLabel.classList.add("pqvAppearanceSliderLabel");
  row.append(settingLabel,range);
  const paint=()=>{
   const percent=100*(Number(range.value)-Number(range.min))/(Number(range.max)-Number(range.min));
   range.style.setProperty("--pqvAppearanceFill",percent+"%");
  };
  const sync=()=>{if(native.value!=="")range.value=native.value;paint();};
  range.addEventListener("input",paint);
  range.addEventListener("pointercancel",sync);
  range.addEventListener("change",()=>{
   if(native.value!==range.value){
    native.value=range.value;
    native.dispatchEvent(new (native.ownerDocument.defaultView.Event)("change",{bubbles:true}));
   }
   sync();
  });
  native.addEventListener("change",sync);
  sliders.push({row,settingLabel,sync});sync();
  return row;
 }
 const theme=section("Theme"),preset=setting("theme","Preset");
 theme.append(preset);
 const colors=fieldset(theme,"Plot colors"),accent=setting("accentColor","UI accent");
 colors.append(setting("figureBackground","Figure"),setting("plotBackground","Plot"),
               setting("axisColor","Axes"));
 theme.append(accent);
 const hint=el("p","pqvAppearanceHint","Select Advanced for theme and color settings.");
 theme.append(hint);
 const layout=fieldset(theme,"Control Panel",false);
 const position=label(refs.panelPos,"Position");
 layout.append(position,refs.collapseAll);
 detailItems.push({item:position,key:"panelPos",level:0},{item:refs.collapseAll,key:"collapseAll",level:0});
 const fonts=section("Fonts"),ui=fieldset(fonts,"Interface"),labels=fieldset(fonts,"Axis labels"),ticks=fieldset(fonts,"Tick labels"),math=fieldset(fonts,"Math text");
 ui.append(setting("uiFont","Font"),slider("uiFontSize","Size","UI font size"));
 labels.append(setting("axisFont","Font"),setting("axisSize","Size"));
 ticks.append(setting("tickFont","Font"),setting("tickSize","Size"));
 math.append(slider("mathScale","Scale","Math scale"));
 for(const name of ["All","Theme","Fonts"]){
  const button=el("button","",name);
  button.type="button";button.dataset.appearanceSection=name;button.onclick=()=>select(name);
  buttons.set(name,button);tabs.append(button);
 }
 function updateDetail(){
  for(const {row,settingLabel} of sliders)row.hidden=settingLabel.classList.contains("detailHidden");
  for(const frame of groups)frame.hidden=![...frame.children].some(row=>row.matches("label:not(.detailHidden),.pqvAppearanceSlider:not([hidden])"));
  hint.hidden=!preset.classList.contains("detailHidden")||!colors.hidden||!accent.classList.contains("detailHidden");
 }
 function select(name){
  if(!buttons.has(name))return;
  selected=name;
  for(const [key,button] of buttons)button.setAttribute("aria-pressed",String(key===name));
  for(const [key,pane] of panes)pane.hidden=name!=="All"&&key!==name;
  updateDetail();
 }
 function selectFor(item){for(const [key,pane] of panes)if(pane.contains(item)){select(key);return;}}
 let closeHelp=null;
 if(help){
  help.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M9.2 9.4a2.8 2.8 0 1 1 4.4 2.3c-1.3.8-1.6 1.3-1.6 2.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>';
  help.title="Appearance help";help.setAttribute("aria-label","Appearance help");help.setAttribute("aria-haspopup","dialog");help.setAttribute("aria-expanded","false");
  help.onclick=e=>{
   e.stopPropagation();if(closeHelp){closeHelp();return;}const owner=group.ownerDocument,view=owner.defaultView;
   const pop=el("div","pqFileHelp helpPopover"),header=el("div","pqvFileHelpHead helpHead"),close=el("button","helpClose","×");pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Appearance help");pop.setAttribute("aria-modal","false");
   close.type="button";close.setAttribute("aria-label","Close help");header.append(el("h3","","Appearance"),close);
   const body=el("div","pqvFileHelpBody helpBody");
   for(const [title,text] of [
    ["Theme","Choose a preset, plot and figure backgrounds, axis color, or the interface accent."],
    ["Fonts","Set the interface font separately from the fonts and sizes of plot labels and ticks."],
    ["Math text","Math scale adjusts TeX text relative to surrounding plot text. "+originalNote.textContent],
    ["Control Panel","Choose the panel position or collapse its groups. These controls are under Theme."]]){const sec=el("section");sec.append(el("h4","",title),el("p","",text));body.append(sec);}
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
 select("All");
 return {selectFor,updateDetail,ownerChanged,syncControls(){for(const {sync} of sliders)sync();},open(){select(selected);}};
}
