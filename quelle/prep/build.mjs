import fs from 'fs';
import {Document,NodeIO} from '@gltf-transform/core';
import {EXTMeshoptCompression,KHRMeshQuantization} from '@gltf-transform/extensions';
import {MeshoptEncoder,MeshoptSimplifier,MeshoptDecoder} from 'meshoptimizer';
import {quantize,reorder} from '@gltf-transform/functions';
import {REGIONS} from '../src/data/brain.js'; import {PARTS,VESSELS} from '../src/data/heart.js';
await MeshoptEncoder.ready; await MeshoptSimplifier.ready; await MeshoptDecoder.ready;
const M='/home/claude/models/';
function readGLB(p){const b=fs.readFileSync(p),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(20+n+8);
  const par={};j.nodes.forEach((x,i)=>(x.children||[]).forEach(c=>par[c]=i));
  const mat=x=>{if(x.matrix)return x.matrix;const [tx,ty,tz]=x.translation||[0,0,0],[q,w,e,r]=x.rotation||[0,0,0,1],[a,b,c]=x.scale||[1,1,1];
    return [(1-2*(w*w+e*e))*a,2*(q*w+e*r)*a,2*(q*e-w*r)*a,0,2*(q*w-e*r)*b,(1-2*(q*q+e*e))*b,2*(w*e+q*r)*b,0,2*(q*e+w*r)*c,2*(w*e-q*r)*c,(1-2*(q*q+w*w))*c,0,tx,ty,tz,1]};
  const mul=(a,b)=>{const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
  const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3}[a.type],o=(v.byteOffset||0)+(a.byteOffset||0),T={5126:Float32Array,5125:Uint32Array,5123:Uint16Array}[a.componentType];
    const st=v.byteStride||0,sz=n*T.BYTES_PER_ELEMENT;if(st&&st!==sz)throw'stride';return new T(bin.buffer.slice(bin.byteOffset+o,bin.byteOffset+o+a.count*sz))};
  return j.nodes.map((x,i)=>{if(!('mesh'in x))return;let m=mat(x),k=i;while(k in par){k=par[k];m=mul(mat(j.nodes[k]),m)}
    const parts=j.meshes[x.mesh].primitives.map(pr=>{const s=acc(pr.attributes.POSITION),p=new Float32Array(s.length);for(let q=0;q<s.length;q+=3)for(let r=0;r<3;r++)p[q+r]=m[r]*s[q]+m[4+r]*s[q+1]+m[8+r]*s[q+2]+m[12+r];return{p,i:Uint32Array.from(acc(pr.indices))}});
    const det=m[0]*(m[5]*m[10]-m[6]*m[9])-m[4]*(m[1]*m[10]-m[2]*m[9])+m[8]*(m[1]*m[6]-m[2]*m[5]);if(det<0)parts.forEach(g=>{for(let t=0;t<g.i.length;t+=3){const z=g.i[t];g.i[t]=g.i[t+1];g.i[t+1]=z}});
    return{name:x.name,g:join(parts)}}).filter(Boolean)}
function join(a){let nv=0,ni=0;for(const g of a){nv+=g.p.length;ni+=g.i.length}const p=new Float32Array(nv),i=new Uint32Array(ni);let o=0,q=0;for(const g of a){p.set(g.p,o);for(let k=0;k<g.i.length;k++)i[q+k]=g.i[k]+o/3;o+=g.p.length;q+=g.i.length}return{p,i}}
function weld(g){const m=new Map(),r=new Uint32Array(g.p.length/3),out=[];for(let v=0;v<r.length;v++){const k=[0,1,2].map(c=>Math.round(g.p[v*3+c]*2e5)).join();let t=m.get(k);if(t===undefined){t=out.length/3;m.set(k,t);out.push(g.p[v*3],g.p[v*3+1],g.p[v*3+2])}r[v]=t}
  const idx=[];for(let t=0;t<g.i.length;t+=3){const a=r[g.i[t]],b=r[g.i[t+1]],c=r[g.i[t+2]];if(a!==b&&b!==c&&a!==c)idx.push(a,b,c)}return{p:Float32Array.from(out),i:Uint32Array.from(idx)}}
function simp(g,ratio,err){g=weld(g);if(g.i.length<600)return g;let[i]=MeshoptSimplifier.simplify(g.i,g.p,3,Math.floor(g.i.length*ratio/3)*3,err);if(i.length<60)i=g.i;const[re,n]=MeshoptSimplifier.compactMesh(i);const p=new Float32Array(n*3);for(let v=0;v<re.length;v++)if(re[v]!==0xffffffff)p.set(g.p.subarray(v*3,v*3+3),re[v]*3);return{p,i}}
function norm(g){const n=new Float32Array(g.p.length),{p,i}=g;for(let t=0;t<i.length;t+=3){const[a,b,c]=[i[t]*3,i[t+1]*3,i[t+2]*3];const u=[0,1,2].map(k=>p[b+k]-p[a+k]),v=[0,1,2].map(k=>p[c+k]-p[a+k]);const x=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const q of[a,b,c])for(let k=0;k<3;k++)n[q+k]+=x[k]}
  for(let v=0;v<n.length;v+=3){const l=Math.hypot(n[v],n[v+1],n[v+2])||1;n[v]/=l;n[v+1]/=l;n[v+2]/=l}return n}
async function write(file,items,ratio,err,tf){const d=new Document(),b=d.createBuffer(),s=d.createScene();let tri=0,skip=[];
  for(const{name,g:g0,r,e}of items){const g=simp(g0,r??ratio,e??err);if(tf)for(let v=0;v<g.p.length;v+=3)for(let k=0;k<3;k++)g.p[v+k]=(g.p[v+k]-tf.c[k])*tf.s;if(!g.i.length){skip.push(name);continue}tri+=g.i.length/3;
    const pr=d.createPrimitive().setAttribute('POSITION',d.createAccessor().setType('VEC3').setArray(g.p).setBuffer(b)).setAttribute('NORMAL',d.createAccessor().setType('VEC3').setArray(norm(g)).setBuffer(b)).setIndices(d.createAccessor().setType('SCALAR').setArray(g.p.length/3>65535?g.i:Uint16Array.from(g.i)).setBuffer(b));
    s.addChild(d.createNode(name).setMesh(d.createMesh(name).addPrimitive(pr)))}
  await d.transform(reorder({encoder:MeshoptEncoder}),quantize({quantizePosition:14,quantizeNormal:8,quantizationVolume:'scene'}));
  d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});
  const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
  await io.write('out/'+file,d);console.log(file,items.length,'Teile',Math.round(tri),'Dreiecke',(fs.statSync('out/'+file).size/1e6).toFixed(2)+' MB',skip.join())}
const box=a=>{const l=[9,9,9],h=[-9,-9,-9];for(const g of a)for(let v=0;v<g.p.length;v++){l[v%3]=Math.min(l[v%3],g.p[v]);h[v%3]=Math.max(h[v%3],g.p[v])}return{l,h,c:l.map((x,k)=>(x+h[k])/2),d:Math.max(...l.map((x,k)=>h[k]-x))}};
// Gehirn
{const A=readGLB(M+'v1.2-Allen_M_Brain.glb'),by={};for(const a of A)by[a.name]=a.g;const it=[];
 for(const id in REGIONS)for(const s of['L','R']){const gs=REGIONS[id][3].map(n=>by['Allen_'+n+'_'+s]).filter(Boolean);if(id==='optic'&&s==='L')gs.push(by.VH_M_optic_chiasm);it.push({name:id+'_'+s,g:join(gs)})}
 const B=box(A.map(a=>a.g));await write('gehirn.glb',it,.42,.004,{c:B.c,s:1/B.d})}
// Herz
{const A=readGLB(M+'v1.1-VH_M_Heart.glb'),by={};for(const a of A)by[a.name]=a.g;const it=[];
 for(const id in PARTS){const gs=PARTS[id][3].map(n=>{if(!by['VH_M_'+n])throw n;return by['VH_M_'+n]});it.push({name:id,g:join(gs)})}
 const B=box(['ra','rv','la','lv'].map(k=>it.find(x=>x.name===k).g));await write('herz.glb',it,.45,.003,{c:B.c,s:.62/B.d})}
// Ganzer Körper
const J=JSON.parse(fs.readFileSync(M+'bp.json')),bins=J.chunks.map((c,i)=>fs.readFileSync(M+'ha/repo/public/models/body-'+i+'.bin'));
const bp=x=>{const b=bins[x.chunk],ab=(o,n)=>b.buffer.slice(b.byteOffset+o,b.byteOffset+o+n);return{p:new Float32Array(ab(x.positions,x.vertexCount*12)),i:new Uint32Array(ab(x.indices,x.indexCount*4))}};
const TF={c:[0,.86,0],s:1/1.72};
const noBone=/fibularis|tibialis|tensor|iliotibial|levator|subscapularis|Gingiva/;
{const it=[],teeth={o:[],u:[]};for(const x of J.parts)if(x.system==='skeletal'&&!noBone.test(x.name)){if(/tooth/.test(x.name)){teeth[/upper/.test(x.name)?'o':'u'].push(bp(x));continue}it.push({name:x.name,g:bp(x)})}
 it.push({name:'Upper teeth',g:join(teeth.o)},{name:'Lower teeth',g:join(teeth.u)});
 const seen={},m=[];for(const x of it){if(seen[x.name])seen[x.name].push(x.g);else{seen[x.name]=[x.g];m.push(x)}}for(const x of m)x.g=join(seen[x.name]);
 await write('skelett.glb',m,.55,.006,TF);fs.writeFileSync('out/bones.txt',m.map(x=>x.name).join('\n'))}
{const it=[];const skin=J.parts.find(x=>x.name==='Skin');it.push({name:'skin',g:bp(skin),r:.25,e:.004});
 const used=new Set();for(const id of ['heart','renal','visceral','portal','cerebral','aortaB','carotid','armA','legA','svcB','ivc','armV','legV','pulm']){const re=new RegExp(VESSELS[id][3]);const xs=J.parts.filter(x=>/arterial|venous|cardiac/.test(x.system)&&!used.has(x.id)&&re.test(x.name.replace(/^(Left|Right) /,'').replace(/\b(left|right) /,'$1 ')));xs.forEach(x=>used.add(x.id));
   console.log(id,xs.length,[...new Set(xs.map(x=>x.name))].slice(0,5).join(' | '));const pv=xs;
   if(pv.length)it.push({name:id,g:join(pv.map(bp))})}
 const rest=s=>J.parts.filter(x=>x.system===s&&!used.has(x.id)&&!/penis|testic|Hepatovenous/.test(x.name));for(const s of['arterial','venous']){const r=rest(s);console.log('Rest',s,r.length);it.push({name:'rest_'+s,g:join(r.map(bp))})}
 await write('kreislauf.glb',it,.4,.0012,TF)}
// Gehirn im Körper (für Nervensystem)
{const ns=J.parts.filter(x=>x.system==='nervous');const g=re=>join(ns.filter(x=>re.test(x.name)).map(bp));
 await write('hirn_klein.glb',[{name:'cortex',g:g(/gyrus|lobe|lobule|insula/i)},{name:'cerebellum',g:g(/^Cerebellum/)},{name:'stem',g:g(/Pons|Medulla|Midbrain|Peduncle/)},{name:'thalamus',g:g(/thalamus$/)},{name:'s1',g:g(/postcentral/)},{name:'m1',g:g(/precentral/)}],.45,.006,TF)}
