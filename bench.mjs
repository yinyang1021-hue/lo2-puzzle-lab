import {readFileSync} from 'node:fs';
import {decode} from './lo2.mjs';
import {cover} from './cover.mjs';

const cases = JSON.parse(readFileSync(new URL('cases.json', import.meta.url)));
const start = performance.now();
let nodes=0, matches=0, solved=0;
for (const item of cases) {
  const result=cover(decode(item.code));
  if (result.solved===item.solved) matches++;
  else console.error('Mismatch in case',item.id);
  solved+=Number(result.solved);
  nodes+=result.nodes;
}
console.log({cases:cases.length,matches,solved,nodes,ms:Math.round(performance.now()-start)});
if (matches!==cases.length) process.exitCode=1;
