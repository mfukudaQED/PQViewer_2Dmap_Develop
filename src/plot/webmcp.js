// SPDX-License-Identifier: MPL-2.0
// Browser agents use the exact same typed plot API as the stdio adapter.
const object=properties=>({type:"object",properties,required:Object.keys(properties),additionalProperties:false});
const rev={type:"integer"};
export async function registerPlotWebMCP(api,exportDownload){
  const modern=window.toolManager,legacy=document.modelContext??navigator.modelContext;
  const context=modern?.registerTool?modern:legacy?.registerTool?legacy:null;
  if(!context)return {supported:false};
  const capabilities={name:"pqv2d_capabilities",description:"Discover supported plot operations without reading research data.",inputSchema:object({}),execute:()=>({operations:["inspect","configure","selectChannel","export"],formats:["png","pdf"],fileAccess:false})};
  if(context===modern){
    await context.registerTool({name:capabilities.name,naturalLanguageProperties:{description:capabilities.description,inputSchema:capabilities.inputSchema},execute:capabilities.execute,annotations:{readOnlyHint:true}});
    return {supported:true,registered:[capabilities.name],mode:"discovery-only"};
  }
  const consent=async(client,action)=>{
    if(typeof client?.requestUserInteraction!=="function")throw Error("Browser user confirmation unavailable");
    if(await client.requestUserInteraction(()=>window.confirm("Allow PQViewer AI to "+action+" for this operation?"))!==true)throw Error("User denied");
  };
  const registered=[];
  const add=async t=>{await context.registerTool(t);registered.push(t.name);};
  await add({...capabilities,annotations:{readOnlyHint:true}});
  await add({name:"pqv2d_inspect",description:"Inspect current plot metadata and revision with confirmation.",inputSchema:object({}),execute:async(a,c)=>{await consent(c,"inspect the current plot");return api.inspect();}});
  await add({name:"pqv2d_configure",description:"Change allowed plot settings with confirmation.",inputSchema:object({patch:{type:"object"},expectedRevision:rev}),execute:async(a,c)=>{await consent(c,"change plot settings");return api.configure(a.patch,a.expectedRevision);}});
  await add({name:"pqv2d_select_channel",description:"Select a catalogued linked channel with confirmation.",inputSchema:object({id:{type:"string"},expectedRevision:rev}),execute:async(a,c)=>{await consent(c,"select a scientific map channel");return api.selectChannel(a.id,a.expectedRevision);}});
  await add({name:"pqv2d_export",description:"Export the actual PNG or PDF to the browser's user-controlled download destination, with confirmation. No bytes returned to the AI.",inputSchema:object({format:{type:"string",enum:["png","pdf"]},expectedRevision:rev}),execute:async(a,c)=>{await consent(c,"download a "+a.format+" plot");return exportDownload(a.format,a.expectedRevision);}});
  return {supported:true,registered,mode:"confirmation-required"};
}
