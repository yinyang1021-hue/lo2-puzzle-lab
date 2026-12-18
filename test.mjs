import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decode,wrap} from './lo2.mjs';
import {cover} from './cover.mjs';

const items=JSON.parse(readFileSync(new URL('cases.json', import.meta.url)));
const canonical='4|0|0|0.0010203031,1.000102,2.001011,3.0010011102,4.00,5.00,6.00';
test('known vector and translation',()=>{
  assert.equal(wrap(canonical),'LO2:NHwwfDB8MC4wMDEwMjAzMDMxLDEuMDAwMTAyLDIuMDAxMDExLDMuMDAxMDAxMTEwMiw0LjAwLDUuMDAsNi4wMA:e7d9088f');
  const b=decode(wrap(canonical));
  assert.deepEqual(decode(wrap(canonical.replace('1.000102','1.343332'))),b);
  assert.equal(decode(wrap(canonical.replace('4|0|0','4|2|1'))).multi,true);
});
test('bad envelopes, duplicate cells, disconnections, limits and surplus',()=>{
  for (const raw of ['4|0|0|0.00,1.00',canonical+'0',canonical+',2.0000',canonical+',1.0011',
    canonical+',2.05',canonical.replace('4|0','3|0'),canonical+',2.00'.repeat(6),
    canonical+',1.0010203040011121314102']) assert.throws(()=>decode(wrap(raw)));
  for (const bad of ['',items[0].code+'0',items[0].code.slice(0,-1)+'7','LO2:bad:00000000','x'.repeat(601)])
    assert.throws(()=>decode(bad));
});
test('a budget stop never counts as an impossible board',()=>{
  assert.throws(()=>cover(decode(items[0].code),1), /budget/);
});
test('150 fixtures and independent placement checks',()=>{
  assert.equal(new Set(items.map(c=>c.code)).size,150);
  assert.equal(items.filter(c=>c.solved).length,120);
  for(const [index,c] of items.entries()){
    const puzzle=decode(c.code), n=puzzle.size;
    assert.equal(c.id,index+1);
    assert.equal(puzzle.cuts,0);
    const r=cover(puzzle);
    assert.equal(r.solved,c.solved,'case '+c.id);
    if (!r.solved) {
      assert.equal(n%2,1);
      assert.ok(puzzle.pieces.every(p=>p.cells.length%2===0));
      continue;
    }
    const occupied=new Set(), used=new Set();
    for(const {piece,x,y} of r.moves){
      assert.ok(!used.has(piece));
      used.add(piece);
      for(const [a,b] of puzzle.pieces[piece].cells){
        assert.ok(a+x>=0 && a+x<n && b+y>=0 && b+y<n);
        const key=[a+x,b+y].join(',');
        assert.ok(!occupied.has(key));
        occupied.add(key);
      }
    }
    assert.equal(occupied.size,n*n);
  }
});
