// Banks's pose against the photograph: joints, hands and the bat's ends put through the solved camera, in its pixels
import fs from 'node:fs'; import zlib from 'node:zlib';
const R='.';
const { load, server, THREE, geom } = await import(R+'/scripts/headless.mjs');
const rig = await load('playerRig'), CT = await load('context');
const buf = f => { const b = fs.readFileSync(R+'/public/data/people/'+f), u = b[0]===0x1f ? zlib.gunzipSync(b) : b; return u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength); };
if (!rig.rigReady()) rig.readMoves(buf('moves.bin'));
const pl = buf('player.bin'), head = JSON.parse(new TextDecoder().decode(new Uint8Array(pl,8,new DataView(pl).getUint32(4,true))));
const joints = head.joints; const D=Math.PI/180;
const cam=[-217.976501,-131.239092,5.43826466,1.82594943,0.109618975,3202.95681,0.0494565519];
const cp=Math.cos(cam[4]),f=[Math.cos(cam[3])*cp,Math.sin(cam[3])*cp,Math.sin(cam[4])],r0=[Math.sin(cam[3]),-Math.cos(cam[3]),0],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],u0=cr(r0,f),c=Math.cos(cam[6]),s=Math.sin(cam[6]),rr=r0.map((x,i)=>x*c+u0[i]*s),uu=u0.map((x,i)=>x*c-r0[i]*s);
const GE=[0.9964,-0.0842],GN=[0.0842,0.9964],fg=(e,n)=>[GE[0]*e+GN[0]*n,GE[1]*e+GN[1]*n];
const at=fg(-258,-37), to=fg(0.49,-0.87), ang=Math.atan2(to[0],-to[1]);
export const Q = { px(X){ const d=[X[0]-cam[0],-X[2]-cam[1],X[1]-cam[2]],z=d[0]*f[0]+d[1]*f[1]+d[2]*f[2]; return [960+cam[5]*(d[0]*rr[0]+d[1]*rr[1]+d[2]*rr[2])/z,720-cam[5]*(d[0]*uu[0]+d[1]*uu[1]+d[2]*uu[2])/z]; } };
export function run(M, size=1.2, heavy=0.3, ph=5){
  const rest=rig.restOf(joints,heavy), a=rig.authored(M.pose,rest), m=new rig.Motion(rest,size,14);
  const cT=Math.cos(M.turn), sT=Math.sin(M.turn), lk=M.look, look=[lk[0]*cT+lk[2]*sT,lk[1],-lk[0]*sT+lk[2]*cT];
  for(let i=0;i<=12;i++) m.step({key:'s',ease:0,pose:o=>o.copy(a),x:0,z:0,face:M.turn,lefty:false,feet:'move',alive:0,look,lookBy:0.05,grip:true},i*0.05);
  const G=new THREE.Matrix4().makeTranslation(at[0],-0.62+ph+0.12,-at[1]).multiply(new THREE.Matrix4().makeRotationY(ang)); const S=m.M, out={};
  const L=new THREE.Matrix4();
  const P=(b,v=[0,0,0])=>{ L.fromArray(S,b*16); const local=new THREE.Vector3(...v).applyMatrix4(L); return local; };
  const J=b=>[...rest.j.slice(b*3,b*3+3)];
  // is M a skinning matrix (rest-relative) or the bone's own frame? find out from the head: try both
  return {G,P,J,rest,S,m};
}
export { rig, THREE, server, D, at };
