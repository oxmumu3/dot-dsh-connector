/** Exact public SDK versions validated by the release gate. */
export const VERIFIED_SDK_VERSIONS=Object.freeze(["0.2.1-rc.2","0.2.1-rc.3","0.2.1-rc.4","0.2.1-rc.5","0.2.2-rc.1","0.3.0-rc.4","0.3.0-rc.5","0.4.0-rc.1","0.4.0-rc.2","0.4.1-alpha.1"]);
export const sdkCordisVersion=sdk=>sdk==='0.4.1-alpha.1'?'4.3.1-alpha.1':
  ['0.4.0-rc.1','0.4.0-rc.2'].includes(sdk)?'4.3.0':
  ['0.3.0-rc.4','0.3.0-rc.5'].includes(sdk)?'4.2.1':sdk==='0.2.2-rc.1'?'4.1.0':VERIFIED_SDK_VERSIONS.includes(sdk)?'4.0.5':undefined;
