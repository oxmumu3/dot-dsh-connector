import {existsSync} from 'node:fs';
// Fixed official Desktop runtime. Never accept a renderer-supplied executable or alter PATH.
import {desktopResources} from './desktop-runtime.js';
const resources=desktopResources();
export const BUNDLED_PYTHON=resources&&resources+'/runtime/primary-runtime/dependencies/python/bin/python3.12';
export function selectPythonExecutable({platform=process.platform,exists=existsSync}={}){
 return platform==='darwin'&&BUNDLED_PYTHON&&exists(BUNDLED_PYTHON)?BUNDLED_PYTHON:'python3';
}
export async function pythonExecutable(){return selectPythonExecutable();}
