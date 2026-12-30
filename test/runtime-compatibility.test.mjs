import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,realpath,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runtimePreflight} from '../management-plugin/src/setup-runtime.js';
test('runtime preflight accepts verified rc.2 through rc.5, and rejects unverified runtimes',async t=>{
 const home=await realpath(await mkdtemp(join(tmpdir(),'dot-rc3-synthetic-')));t.after(()=>rm(home,{recursive:true,force:true}));await mkdir(join(home,'profiles','desktop'),{recursive:true});await mkdir(join(home,'storages'));
 for(const [version,expected]of [['0.2.1-rc.2',true],['0.2.1-rc.3',true],['0.2.1-rc.4',true],['0.2.1-rc.5',true],['0.2.1-rc.6',false],['0.2.1',false],['0.2.2-alpha.2',false],['0.2.2-alpha.3',false],['0.2.2-alpha.4',false]]){const checks=await runtimePreflight({dshHome:home,platform:'darwin',nodeVersion:'24.21.0',checkSdk:async()=>version,checkPython:async()=>{}});assert.equal(checks.find(row=>row.id==='sdk').ok,expected,version);}
});

test('desktop 0.2.2-rc.1 requires its actual Node 24 runtime and rejects the next unknown RC',async t=>{
 const home=await realpath(await mkdtemp(join(tmpdir(),'dot-rc1-synthetic-')));t.after(()=>rm(home,{recursive:true,force:true}));await mkdir(join(home,'profiles','desktop'),{recursive:true});await mkdir(join(home,'storages'));
 for(const [sdk,nodeVersion,expected]of [['0.2.2-rc.1','24.22.1',true],['0.2.2-rc.1','22.22.0',false],['0.2.2-rc.1','24.8.0',false],['0.2.2-rc.2','24.22.1',false]]){
  const checks=await runtimePreflight({dshHome:home,platform:'darwin',nodeVersion,checkSdk:async()=>sdk,checkPython:async()=>{}});assert.equal(checks.every(row=>row.ok),expected,sdk+' / Node '+nodeVersion);
 }
});

test('0.3/0.4 match published Node engine boundaries and exclude unreviewed SDKs',async t=>{
 const home=await realpath(await mkdtemp(join(tmpdir(),'native-environment-')));
 t.after(()=>rm(home,{recursive:true,force:true}));
 await mkdir(join(home,'profiles','desktop'),{recursive:true});await mkdir(join(home,'storages'));
 for(const sdk of ['0.3.0-rc.4','0.3.0-rc.5','0.4.0-rc.1','0.4.0-rc.2','0.4.1-alpha.1','0.4.1-alpha.2']){
  for(const [nodeVersion,ok] of [['24.22.2',false],['24.22.3',true],['25.0.0',false],['26.13.0',false],['26.13.1',true],['27.0.0',true]]){
   const rows=await runtimePreflight({dshHome:home,platform:'darwin',nodeVersion,checkSdk:async()=>sdk,checkPython:async()=>{}});
   assert.equal(rows.every(r=>r.ok),ok&&sdk!=='0.4.1-alpha.2',sdk+' '+nodeVersion);
  }
 }
});

test('the current relocated desktop owns its archive and helper. An npm host cannot adopt the system desktop',async()=>{
 const {desktopArchive,desktopResources}=await import('../src/desktop-runtime.js');
 const electron={versions:{electron:'test'},execPath:'/isolated/DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness'};
 assert.equal(desktopArchive(electron),'/isolated/DeepSeek Harness.app/Contents/Resources/app.asar');
 assert.equal(desktopResources(electron),'/isolated/DeepSeek Harness.app/Contents/Resources');
 assert.throws(()=>desktopArchive({versions:{},argv:['node','/carrier/node_modules/@deepseek-ai/dsh/lib/bin.js']}),/official desktop/);
 assert.throws(()=>desktopArchive({...electron,execPath:'/Applications/another-electron'}),/official desktop/);
});

test('desktop preflight, archive extraction and descriptor helpers disable Python bytecode before any imports',async()=>{
 // Isolated mode ignores PYTHONDONTWRITEBYTECODE. A CLI switch is required
 // even before "-c" executes, while Python initializes the encodings package.
 const {readFile}=await import('node:fs/promises');
 for(const [file,entry] of [
  ['management-plugin/src/setup-runtime.js','executable'],
  ['management-plugin/src/onboarding-tunnel.js','executable'],
  ['src/harness-files.js','selectPythonExecutable()'],
  ['src/harness-storage.js','selectPythonExecutable()'],
  ['src/projects.js',"'python3'"]
 ]){
  const source=await readFile(new URL('../'+file,import.meta.url),'utf8');
  const calls=source.split('execFile('+entry+',').slice(1);
  assert.ok(calls.length>0,'Python entry not checked: '+file);
  for(const call of calls)assert.ok(call.startsWith("['-I','-S','-B',"),'Python must not write to the desktop bundle: '+file);
 }
});
