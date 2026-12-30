const modernSessions=['@deepseek-ai/dsh-session-data-persisted','@deepseek-ai/dsh-session-store'];
const modernRegistry='@deepseek-ai/dsh-tool-registry-native';
const legacyExecutor='@deepseek-ai/dsh-tool-executor-native';
const modern=version=>!version.startsWith('0.2.');

export function runtimeDependencies(version,realProvider=false){
 if(!modern(version))return version==='0.2.2-rc.1'?[legacyExecutor]:[];
 return [...modernSessions,modernRegistry,...realProvider?['@deepseek-ai/dsh-deepseek-auth']:[]];
}

export async function nativeRuntime({version,load,require,Tools,Sessions,Projections}){
 const verifiedLoad=async name=>{
  if(require(name+'/package.json').version!==version)throw new Error('Native runtime SDK mismatch: '+name);
  return load(name);
 };
 const plugins=[];
 if(Projections){
  if(modern(version)){
   for(const name of modernSessions)plugins.push([(await verifiedLoad(name)).default]);
  }else plugins.push([Sessions]);
  plugins.push([Projections]);
 }
 const registry=modern(version)?modernRegistry:version==='0.2.2-rc.1'?legacyExecutor:null;
 plugins.push([Tools,registry?undefined:{mode:'native'}]);
 if(registry)plugins.push([await verifiedLoad(registry)]);
 return plugins;
}
