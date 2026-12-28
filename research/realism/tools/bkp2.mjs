import { run, Q, rig, THREE, server, D } from './bkpose.mjs';
const base={turn:-1.8,look:[9,3.6,12],pose:{pel:[0,2.98,-0.28],pelRot:[22*D,0,0],spine:[22*D,10*D,0],head:[-16*D,22*D,0],fL:[0.42,0.06,8*D],fR:[-0.36,-0.06,-8*D],kL:[0.08,0,1],kR:[-0.08,0,1],hL:[0.12,3.72,1.38],eL:[0.9,-0.55,-0.35],palmL:[-1,0,0.1],hR:[-0.05,4.02,1.34],eR:[-1,-0.35,-0.35],palmR:[1,0,0.1]}};
export function points(M,size=1.2,heavy=0.4){
  const o=run(M,size,heavy), m=o.m, w=(b,v)=>{const p=m.carry(b,v); return new THREE.Vector3(...p).applyMatrix4(o.G);}, B=rig.boneId, j=n=>o.J(B(n)), px=(b,v)=>Q.px(w(b,v).toArray());
  const p=rig.palmOf(true), h=j('handL'), g=[0,1,2].map(i=>h[i]+p.grip[i]-0.24*p.across[i]), e=t=>g.map((x,i)=>x+p.across[i]*t), hi=j('head');
  const hr=j('handR'), pr=rig.palmOf(false), f=(n,d=[0,0,0])=>px(B(n),j(n).map((x,i)=>x+d[i]));
  const w3=[w(B('handL'),e(0)),w(B('handL'),e(2.83))];
  return { batTop:px(B('handL'),e(2.83)), batEnd:px(B('handL'),e(0)), handL:px(B('handL'),h.map((x,i)=>x+p.grip[i])), handR:px(B('handR'),hr.map((x,i)=>x+pr.grip[i])),
    shoL:f('uarmL'), elbL:f('farmL'), shoR:f('uarmR'), elbR:f('farmR'), capTop:px(B('head'),[0,3.42,0.12]), bill:px(B('head'),[0,3.0,0.95]), chin:px(B('head'),[0,2.5,0.5]), nape:px(B('head'),[0,2.75,-0.25]),
    back:px(B('chest'),[0,1.75,-0.5]), low:px(B('spine'),[0,0.7,-0.45]), belt:px(B('hips'),[0,0.55,0]), seat:px(B('hips'),[0,0.05,-0.55]), kneeL:f('shinL'), kneeR:f('shinR'), ankL:f('footL'), ankR:f('footR'), toeL:f('footL',[0,-0.15,0.6]), heelL:f('footL',[0,-0.15,-0.25]), lean:w3[1].clone().sub(w3[0]).normalize().toArray(), knob:w3[0].toArray() };
}
export const show=r=>{for(const k in r) console.log(k.padEnd(8),r[k].map(x=>+x.toFixed(k==='lean'?3:1)).join(', '));};
export { base, server, D };
if(process.argv[2]==='show'){ show(points(base)); await server.close(); process.exit(0); }
