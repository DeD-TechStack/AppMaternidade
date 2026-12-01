import { startVitest } from 'vitest/node';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
if (process.permission?.has('net') !== false) throw Error('network permission must be off');
const root=process.cwd();
const guard='--import='+pathToFileURL(resolve(root,'offline-worker.mjs')).href;
await startVitest('test', process.argv.slice(2), {
  root, run:true, cache:false, configLoader:'native', reporters:['verbose'],
  pool:'forks', maxWorkers:1, execArgv:[...process.execArgv.filter(a=>a!=='--allow-child-process'),guard],
}, {envDir:false,envPrefix:[],base:'/previa/',server:{hmr:false,ws:false}});
