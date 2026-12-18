import * as THREE from './node_modules/three/build/three.module.js';
import {decode} from './lo2.mjs';
import {cover} from './cover.mjs';

const $ = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const cases = await (await fetch('./cases.json')).json();
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-5,5,5,-5,0.1,100);
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const sun = new THREE.DirectionalLight(0xfffaf0, 2.45);
sun.position.set(4,9,5);
scene.add(sun, new THREE.HemisphereLight(0xfafaff,0x8591a2,1.6));
const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(.94,1,.94),
  new THREE.MeshStandardMaterial({roughness:.68}),49);
tiles.frustumCulled=false;
scene.add(tiles);
const palette = [0xff865e,0x58d4ca,0xffcf5b,0x9098ff,0xea8abe,0x87cc66,0x68afea,0xdd99ff,0xf4e7c5,0xdd674f];
const step = $('step');
let board, result, angle = .45;
function paint() {
  const n = board.size, k = Number(step.value);
  const placed = result.moves.slice(0,k);
  const colors = new Map(placed.flatMap(r => r.cells.map(cell => [cell, palette[board.pieces[r.piece].color]])));
  tiles.count = n*n;
  for (let i=0;i<n*n;i++) {
    const height = colors.has(i) ? .65 : .12;
    const transform = new THREE.Matrix4().makeScale(1,height,1);
    transform.setPosition(i%n-(n-1)/2, height/2, Math.floor(i/n)-(n-1)/2);
    tiles.setMatrixAt(i,transform);
    tiles.setColorAt(i,new THREE.Color(colors.get(i) ?? 0x40546b));
  }
  tiles.instanceMatrix.needsUpdate = tiles.instanceColor.needsUpdate = true;
  const w=canvas.clientWidth, h=canvas.clientHeight, aspect=w/h;
  const radius=n*.70*Math.max(1,1.09/aspect);
  camera.position.set(Math.sin(angle)*11,16,Math.cos(angle)*11);
  camera.lookAt(0,.3,0);
  Object.assign(camera,{left:-radius*aspect,right:radius*aspect,top:radius,bottom:-radius});
  camera.updateProjectionMatrix();
  renderer.setSize(w,h,false);
  renderer.render(scene,camera);
  $('prev').disabled = k===0;
  $('next').disabled = k===result.moves.length;
  $('status').textContent = result.solved ? colors.size+' / '+n*n+' filled' : 'No zero-cut cover';
  $('stats').textContent = (board.pieces.length-k)+' pieces left · '+result.nodes.toLocaleString('en-US')+' search nodes';
  $('note').textContent = result.solved ? 'Drag horizontally to orbit the board. Each step places one whole piece.' :
    'All pieces have even area. No subset can cover 25 cells.';
}
function load() {
  board = decode(cases[Number($('cases').value)].code);
  result = cover(board);
  step.max = result.moves.length;
  step.value = Math.max(0,result.moves.length-1);
  step.disabled = !result.solved;
  paint();
}
cases.forEach(({id,code}) => {
  const n=decode(code).size;
  $('cases').add(new Option('#'+id+' · '+n+' × '+n,id-1));
});
$('cases').value = '3';
$('cases').onchange = load;
$('prev').onclick=()=>{step.stepDown();paint()};
$('next').onclick=()=>{step.stepUp();paint()};
step.oninput = paint;
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
canvas.onpointermove=e=>{
  if (canvas.hasPointerCapture(e.pointerId)) { angle+=e.movementX*.012;paint(); }
};
load();
new ResizeObserver(paint).observe(canvas);
