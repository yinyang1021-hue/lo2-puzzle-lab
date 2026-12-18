import {writeFileSync} from 'node:fs';
import {wrap, decode} from './lo2.mjs';

let seed = 20261218;
function pick(n) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return Math.floor(seed * n / 2**32);
}

// Build a tiling by merging neighboring components of an initially full grid.
function partition(n, target) {
  const groups = Array.from({length:n*n}, (_,i) => [[i%n, Math.floor(i/n)]]);
  while (groups.length > target) {
    const edges = [];
    for (let i=0; i<groups.length; i++) for (let j=0; j<i; j++) {
      const a=groups[i], b=groups[j];
      if (a.length+b.length > 10) continue;
      const fits = [0,1].every(k => {
        const v = [...a,...b].map(p => p[k]);
        return Math.max(...v)-Math.min(...v) <= 4;
      });
      if (fits && a.some(([x,y]) => b.some(([u,v]) => Math.abs(x-u)+Math.abs(y-v)===1)))
        edges.push([i,j]);
    }
    if (!edges.length) return null;
    const [i,j]=edges[pick(edges.length)];
    groups[j].push(...groups.splice(i,1)[0]);
  }
  return groups;
}
function pack(n, shapes) {
  const parts=shapes.map((shape,i) => {
    const [a,b]=[0,1].map(k => Math.min(...shape.map(p => p[k])));
    const xy=shape.map(([x,y]) => [x-a,y-b]).sort(([x,y],[u,v])=>y-v || x-u);
    return i%10 + '.' + xy.flat().join('');
  });
  return wrap(n+'|0|0|'+parts.join(','));
}
const cases=[], unique=new Set();
for (let i=0; i<150;) {
  const solved = i%5 !== 4;
  const n = solved ? 4+(i%4) : 5;
  let shapes;
  if (solved) {
    shapes = partition(n, n+1+pick(3));
    if (!shapes) continue;
    shapes.splice(pick(shapes.length+1),0,[[0,0],[1,0],[1,1]]);
  } else {
    // Five tetrominoes and one hexomino. No subset can sum to 25.
    const pool=['00010203','00102030','00100111','00010212','00102011','10110102','00101121'];
    shapes=Array.from({length:5},()=>pool[pick(pool.length)].match(/../g).map(p=>Array.from(p,Number)));
    shapes.push([[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]]);
  }
  const code=pack(n,shapes);
  decode(code);
  const key=n+':'+shapes.map(s=>pack(n,[s])).sort().join('/');
  if (unique.has(key)) continue;
  unique.add(key);
  cases.push({id:++i,solved,code});
}
writeFileSync(new URL('cases.json', import.meta.url), '[\n'+cases.map(c=>'  '+JSON.stringify(c)).join(',\n')+'\n]\n');
