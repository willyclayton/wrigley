import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Inferred detailing for the modern walk. Dimensions in feet, local +Z
// faces the queue. Keep the casework inside the old 2.6 ft counter line.
export class ServiceBays {
  private painted: THREE.BufferGeometry[] = [];
  private stainless: THREE.BufferGeometry[] = [];
  private lamps: THREE.BufferGeometry[] = [];

  build(a: THREE.Vector3, b: THREE.Vector3, outward: THREE.Vector3) {
    const center = a.clone().lerp(b, .5), span = a.distanceTo(b);
    const front = b.clone().sub(a).normalize().cross(new THREE.Vector3(0,1,0));
    if (front.dot(outward) < 0) front.negate();
    const yaw = Math.atan2(front.x,front.z);
    const green = 0x174637, trim = 0x346554, dark = 0x151f21, silver = 0xc4c7bf;
    const half = span/2;
    const part = (g: THREE.BufferGeometry, color: number, x: number, y: number, z: number) => {
      const rgb = new THREE.Color(color);
      const colors = new THREE.BufferAttribute(new Float32Array(3*g.attributes.position.count),3);
      for (let i=0;i<colors.count;i++) colors.setXYZ(i,rgb.r,rgb.g,rgb.b);
      g.setAttribute('color',colors);
      g.translate(x,y,z).rotateY(yaw).translate(center.x,0,center.z);
      (color === silver ? this.stainless : color === 0xffebbf ? this.lamps : this.painted).push(g);
    };
    const box = (color:number, w:number, h:number, d:number, x:number, y:number, z:number) =>
      part(new THREE.BoxGeometry(w,h,d),color,x,y,z);
    // Recessed room, steel returns, a rolled-up shutter and its task light.
    box(0x42423f,span,7.4,.16,0,3.8,-3.9);
    box(dark,span,.25,5.5,0,7.55,-1.2);
    for (const side of [-1,1]) {
      box(0x8c8678,.22,7.25,4.2,side*(half-.1),3.85,-1.8);
      box(green,.38,7.55,.45,side*(half-.14),4,.15);
      box(silver,.06,4,.12,side*(half-.3),5.4,.4);
    }
    box(green,span+.32,.47,1.85,0,7.72,.72);
    box(silver,span+.48,.1,1.95,0,7.96,.72);
    for (let i=0;i<4;i++) box(0x819089,span-.5,.09,.15,0,7.12+i*.11,.22);
    box(0xffebbf,span-.7,.085,.3,0,7.41,1.26);
    // Deep green millwork with a stainless lip and recessed kick plate.
    box(dark,span,.48,2.12,0,.46,1.12);
    box(green,span,2.72,2.28,0,2,1.19);
    const panels = Math.ceil(span/2.2);
    for (let k=0;k<=panels;k++) box(trim,.12,2.63,.11,(span-.15)*(k/panels-.5),2,2.37);
    for (const y of [.73,3.15]) box(trim,span,.16,.11,0,y,2.37);
    box(silver,span+.24,.17,2.69,0,3.42,1.22);
    box(dark,span+.14,.055,2.6,0,3.29,1.22);
    // Back bar shelves, bottles, cup stacks, register and card terminal.
    box(silver,span-.26,3.4,1.24,0,1.94,-3.16);
    for (const y of [3.7,4.65]) {
      box(silver,span-.4,.08,1.18,0,y,-3.14);
      for (let i=0;i<8;i++) {
        const x = (i-3.5)*(span-.8)/8;
        const color = [0xa42b20,0x26527d,0x416445,0xc89643][i%4];
        part(new THREE.CylinderGeometry(.11,.13,.46,8),color,x,y+.27,-2.82);
        part(new THREE.CylinderGeometry(.055,.09,.16,8),color,x,y+.58,-2.82);
      }
    }
    const x = span*.27;
    box(dark,1.16,.12,.78,x,3.57,1.12);
    box(dark,.18,.48,.18,x,3.86,1.12);
    part(new THREE.BoxGeometry(1.23,.82,.13).rotateX(.18),dark,x,4.21,1.12);
    part(new THREE.BoxGeometry(.46,.12,.63).rotateX(.38),dark,x,3.73,2.14);
    for (let i=0;i<3;i++) {
      const h = .76+.18*i;
      part(new THREE.CylinderGeometry(.18,.12,h,12),i===1 ? 0x942d28 : 0xf4efe4,-x+i*.44,3.51+h/2,.94);
      part(new THREE.CylinderGeometry(.19,.19,.05,12),0xffffff,-x+i*.44,3.51+h,.94);
    }
    return { center, yaw, front };
  }

  flush(add: (geometry:THREE.BufferGeometry, material:THREE.Material)=>void) {
    if (!this.painted.length) return;
    add(mergeGeometries(this.painted)!,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}));
    add(mergeGeometries(this.stainless)!,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.37,metalness:.48}));
    add(mergeGeometries(this.lamps)!,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  }
}
