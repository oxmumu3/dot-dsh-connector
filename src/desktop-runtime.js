// Resolve only from the current process, never from a renderer, plugin option,
// or an environment variable. The standalone setup CLI still supports its
// documented default desktop location when launched outside a Harness host.
import {dirname,join,resolve} from 'node:path';
export function desktopResources(runtime=process){
 if(runtime.versions?.electron){
  const exe=runtime.execPath;
  if(!exe?.endsWith('/Contents/MacOS/DeepSeek Harness'))return null;
  return resolve(dirname(exe),'../Resources');
 }
 if(runtime.argv?.[1]?.includes('/node_modules/@deepseek-ai/dsh/'))return null;
 return '/Applications/DeepSeek Harness.app/Contents/Resources';
}
export function desktopArchive(runtime=process){
 const resources=desktopResources(runtime);
 if(!resources)throw Object.assign(new Error('No official desktop runtime in this process'),{code:'UNSUPPORTED_RUNTIME'});
 return join(resources,'app.asar');
}
