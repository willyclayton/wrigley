(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},t={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},n=1e3,r=1001,i=1002,a=1003,o=1004,s=1005,c=1006,l=1007,u=1008,d=1009,f=1010,p=1011,m=1012,h=1013,g=1014,_=1015,v=1016,y=1017,b=1018,x=1020,S=35902,C=35899,w=1021,T=1022,E=1023,D=1026,O=1027,k=1028,A=1029,j=1030,M=1031,N=1033,P=33776,F=33777,I=33778,ee=33779,L=35840,te=35841,ne=35842,re=35843,ie=36196,ae=37492,R=37496,z=37488,oe=37489,se=37490,ce=37491,le=37808,ue=37809,de=37810,fe=37811,pe=37812,me=37813,he=37814,ge=37815,_e=37816,ve=37817,ye=37818,be=37819,xe=37820,Se=37821,Ce=36492,we=36494,Te=36495,Ee=36283,De=36284,Oe=36285,ke=36286,B=2300,Ae=2301,je=2302,Me=2303,V=2400,Ne=2401,Pe=2402,Fe=3200,Ie=`srgb`,Le=`srgb-linear`,Re=`linear`,ze=`srgb`,Be=7680,Ve=35044,He=2e3;function Ue(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function We(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Ge(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Ke(){let e=Ge(`canvas`);return e.style.display=`block`,e}var qe={};function Je(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Ye(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function Xe(...e){e=Ye(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function Ze(...e){e=Ye(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function Qe(...e){let t=e.join(` `);t in qe||(qe[t]=!0,Xe(...e))}function $e(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var et={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},tt=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},nt=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),rt=1234567,it=Math.PI/180,at=180/Math.PI;function ot(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(nt[e&255]+nt[e>>8&255]+nt[e>>16&255]+nt[e>>24&255]+`-`+nt[t&255]+nt[t>>8&255]+`-`+nt[t>>16&15|64]+nt[t>>24&255]+`-`+nt[n&63|128]+nt[n>>8&255]+`-`+nt[n>>16&255]+nt[n>>24&255]+nt[r&255]+nt[r>>8&255]+nt[r>>16&255]+nt[r>>24&255]).toLowerCase()}function H(e,t,n){return Math.max(t,Math.min(n,e))}function st(e,t){return(e%t+t)%t}function ct(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function lt(e,t,n){return e===t?0:(n-e)/(t-e)}function ut(e,t,n){return(1-n)*e+n*t}function dt(e,t,n,r){return ut(e,t,1-Math.exp(-n*r))}function ft(e,t=1){return t-Math.abs(st(e,t*2)-t)}function pt(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function mt(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function ht(e,t){return e+Math.floor(Math.random()*(t-e+1))}function gt(e,t){return e+Math.random()*(t-e)}function _t(e){return e*(.5-Math.random())}function vt(e){e!==void 0&&(rt=e);let t=rt+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function yt(e){return e*it}function bt(e){return e*at}function xt(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function St(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Ct(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function wt(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:Xe(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function Tt(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Et(e,t){if(t.constructor===Float32Array)return e;let n=Tt(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function Dt(e,t){if(t.constructor===Float32Array)return e;let n=Tt(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var Ot={DEG2RAD:it,RAD2DEG:at,generateUUID:ot,clamp:H,euclideanModulo:st,mapLinear:ct,inverseLerp:lt,lerp:ut,damp:dt,pingpong:ft,smoothstep:pt,smootherstep:mt,randInt:ht,randFloat:gt,randFloatSpread:_t,seededRandom:vt,degToRad:yt,radToDeg:bt,isPowerOfTwo:xt,ceilPowerOfTwo:St,floorPowerOfTwo:Ct,setQuaternionFromProperEuler:wt,normalize:Dt,denormalize:Et},U=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},kt=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:Xe(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(H(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},W=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(jt.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(jt.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return At.copy(this).projectOnVector(e),this.sub(At)}reflect(e){return this.sub(At.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},At=new W,jt=new kt,Mt=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return Qe(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Nt.makeScale(e,t)),this}rotate(e){return Qe(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Nt.makeRotation(-e)),this}translate(e,t){return Qe(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Nt.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Nt=new Mt,Pt=new Mt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ft=new Mt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function It(){let e={enabled:!0,workingColorSpace:Le,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Rt(e.r),e.g=Rt(e.g),e.b=Rt(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=zt(e.r),e.g=zt(e.g),e.b=zt(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Re:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[Le]:{primaries:t,whitePoint:r,transfer:Re,toXYZ:Pt,fromXYZ:Ft,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Ie},outputColorSpaceConfig:{drawingBufferColorSpace:Ie}},[Ie]:{primaries:t,whitePoint:r,transfer:ze,toXYZ:Pt,fromXYZ:Ft,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Ie}}}),e}var Lt=It();function Rt(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function zt(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Bt,Vt=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Bt===void 0&&(Bt=Ge(`canvas`)),Bt.width=e.width,Bt.height=e.height;let t=Bt.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Bt}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Ge(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Rt(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Rt(t[e]/255)*255):t[e]=Rt(t[e]);return{data:t,width:e.width,height:e.height}}return Xe(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Ht=0,Ut=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ht++}),this.uuid=ot(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Wt(r[t].image)):e.push(Wt(r[t]))}else e=Wt(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Wt(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Vt.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(Xe(`Texture: Unable to serialize Texture.`),{})}var Gt=0,Kt=new W,qt=class e extends tt{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,i=r,a=r,o=c,s=u,l=E,f=d,p=e.DEFAULT_ANISOTROPY,m=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Gt++}),this.uuid=ot(),this.name=``,this.source=new Ut(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=o,this.minFilter=s,this.anisotropy=p,this.format=l,this.internalFormat=null,this.type=f,this.offset=new U(0,0),this.repeat=new U(1,1),this.center=new U(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Mt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Kt).x}get height(){return this.source.getSize(Kt).y}get depth(){return this.source.getSize(Kt).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Xe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?Xe(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case n:e.x-=Math.floor(e.x);break;case r:e.x=e.x<0?0:1;break;case i:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case n:e.y-=Math.floor(e.y);break;case r:e.y=e.y<0?0:1;break;case i:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};qt.DEFAULT_IMAGE=null,qt.DEFAULT_MAPPING=300,qt.DEFAULT_ANISOTROPY=1;var Jt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this.w=H(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this.w=H(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Yt=class extends tt{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:c,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Jt(0,0,e,t),this.scissorTest=!1,this.viewport=new Jt(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new qt({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:c,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Ut(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Xt=class extends Yt{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Zt=class extends qt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=a,this.minFilter=a,this.wrapR=r,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Qt=class extends qt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=a,this.minFilter=a,this.wrapR=r,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},$t=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/en.setFromMatrixColumn(e,0).length(),i=1/en.setFromMatrixColumn(e,1).length(),a=1/en.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(nn,e,rn)}lookAt(e,t,n){let r=this.elements;return sn.subVectors(e,t),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),an.crossVectors(n,sn),an.lengthSq()===0&&(Math.abs(n.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),an.crossVectors(n,sn)),an.normalize(),on.crossVectors(sn,an),r[0]=an.x,r[4]=on.x,r[8]=sn.x,r[1]=an.y,r[5]=on.y,r[9]=sn.y,r[2]=an.z,r[6]=on.z,r[10]=sn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],I=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*I,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*I,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*I,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=en.set(r[0],r[1],r[2]).length(),o=en.set(r[4],r[5],r[6]).length(),s=en.set(r[8],r[9],r[10]).length();i<0&&(a=-a),tn.copy(this);let c=1/a,l=1/o,u=1/s;return tn.elements[0]*=c,tn.elements[1]*=c,tn.elements[2]*=c,tn.elements[4]*=l,tn.elements[5]*=l,tn.elements[6]*=l,tn.elements[8]*=u,tn.elements[9]*=u,tn.elements[10]*=u,t.setFromRotationMatrix(tn),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=He,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=He,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},en=new W,tn=new $t,nn=new W(0,0,0),rn=new W(1,1,1),an=new W,on=new W,sn=new W,cn=new $t,ln=new kt,un=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(H(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-H(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(H(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-H(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(H(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-H(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:Xe(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return cn.makeRotationFromQuaternion(e),this.setFromRotationMatrix(cn,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ln.setFromEuler(this),this.setFromQuaternion(ln,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};un.DEFAULT_ORDER=`XYZ`;var dn=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},fn=0,pn=new W,mn=new kt,hn=new $t,gn=new W,_n=new W,vn=new W,yn=new kt,bn=new W(1,0,0),xn=new W(0,1,0),Sn=new W(0,0,1),Cn={type:`added`},wn={type:`removed`},Tn={type:`childadded`,child:null},En={type:`childremoved`,child:null},Dn=class e extends tt{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:fn++}),this.uuid=ot(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new W,n=new un,r=new kt,i=new W(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new $t},normalMatrix:{value:new Mt}}),this.matrix=new $t,this.matrixWorld=new $t,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new dn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return mn.setFromAxisAngle(e,t),this.quaternion.multiply(mn),this}rotateOnWorldAxis(e,t){return mn.setFromAxisAngle(e,t),this.quaternion.premultiply(mn),this}rotateX(e){return this.rotateOnAxis(bn,e)}rotateY(e){return this.rotateOnAxis(xn,e)}rotateZ(e){return this.rotateOnAxis(Sn,e)}translateOnAxis(e,t){return pn.copy(e).applyQuaternion(this.quaternion),this.position.add(pn.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(bn,e)}translateY(e){return this.translateOnAxis(xn,e)}translateZ(e){return this.translateOnAxis(Sn,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(hn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?gn.copy(e):gn.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),_n.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hn.lookAt(_n,gn,this.up):hn.lookAt(gn,_n,this.up),this.quaternion.setFromRotationMatrix(hn),r&&(hn.extractRotation(r.matrixWorld),mn.setFromRotationMatrix(hn),this.quaternion.premultiply(mn.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(Ze(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Cn),Tn.child=e,this.dispatchEvent(Tn),Tn.child=null):Ze(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(wn),En.child=e,this.dispatchEvent(En),En.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),hn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),hn.multiply(e.parent.matrixWorld)),e.applyMatrix4(hn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Cn),Tn.child=e,this.dispatchEvent(Tn),Tn.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_n,e,vn),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_n,yn,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};Dn.DEFAULT_UP=new W(0,1,0),Dn.DEFAULT_MATRIX_AUTO_UPDATE=!0,Dn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var On=class extends Dn{constructor(){super(),this.isGroup=!0,this.type=`Group`}},kn={type:`move`},An=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new On,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new On,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new W,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new W),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new On,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new W,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new W,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(kn)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new On;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},jn={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},Mn={h:0,s:0,l:0},Nn={h:0,s:0,l:0};function Pn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var Fn=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ie){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Lt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Lt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Lt.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Lt.workingColorSpace){if(e=st(e,1),t=H(t,0,1),n=H(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Pn(i,r,e+1/3),this.g=Pn(i,r,e),this.b=Pn(i,r,e-1/3)}return Lt.colorSpaceToWorking(this,r),this}setStyle(e,t=Ie){function n(t){t!==void 0&&parseFloat(t)<1&&Xe(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:Xe(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);Xe(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ie){let n=jn[e.toLowerCase()];return n===void 0?Xe(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Rt(e.r),this.g=Rt(e.g),this.b=Rt(e.b),this}copyLinearToSRGB(e){return this.r=zt(e.r),this.g=zt(e.g),this.b=zt(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ie){return Lt.workingToColorSpace(In.copy(this),e),Math.round(H(In.r*255,0,255))*65536+Math.round(H(In.g*255,0,255))*256+Math.round(H(In.b*255,0,255))}getHexString(e=Ie){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Lt.workingColorSpace){Lt.workingToColorSpace(In.copy(this),t);let n=In.r,r=In.g,i=In.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Lt.workingColorSpace){return Lt.workingToColorSpace(In.copy(this),t),e.r=In.r,e.g=In.g,e.b=In.b,e}getStyle(e=Ie){Lt.workingToColorSpace(In.copy(this),e);let t=In.r,n=In.g,r=In.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Mn),this.setHSL(Mn.h+e,Mn.s+t,Mn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Mn),e.getHSL(Nn);let n=ut(Mn.h,Nn.h,t),r=ut(Mn.s,Nn.s,t),i=ut(Mn.l,Nn.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},In=new Fn;Fn.NAMES=jn;var Ln=class extends Dn{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new un,this.environmentIntensity=1,this.environmentRotation=new un,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Rn=new W,zn=new W,Bn=new W,Vn=new W,Hn=new W,Un=new W,Wn=new W,Gn=new W,Kn=new W,qn=new W,Jn=new Jt,Yn=new Jt,Xn=new Jt,Zn=class e{constructor(e=new W,t=new W,n=new W){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Rn.subVectors(e,t),r.cross(Rn);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Rn.subVectors(r,t),zn.subVectors(n,t),Bn.subVectors(e,t);let a=Rn.dot(Rn),o=Rn.dot(zn),s=Rn.dot(Bn),c=zn.dot(zn),l=zn.dot(Bn),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Vn)!==null&&Vn.x>=0&&Vn.y>=0&&Vn.x+Vn.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Vn)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Vn.x),s.addScaledVector(a,Vn.y),s.addScaledVector(o,Vn.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Jn.setScalar(0),Yn.setScalar(0),Xn.setScalar(0),Jn.fromBufferAttribute(e,t),Yn.fromBufferAttribute(e,n),Xn.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Jn,i.x),a.addScaledVector(Yn,i.y),a.addScaledVector(Xn,i.z),a}static isFrontFacing(e,t,n,r){return Rn.subVectors(n,t),zn.subVectors(e,t),Rn.cross(zn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Rn.subVectors(this.c,this.b),zn.subVectors(this.a,this.b),Rn.cross(zn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Hn.subVectors(r,n),Un.subVectors(i,n),Gn.subVectors(e,n);let s=Hn.dot(Gn),c=Un.dot(Gn);if(s<=0&&c<=0)return t.copy(n);Kn.subVectors(e,r);let l=Hn.dot(Kn),u=Un.dot(Kn);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Hn,a);qn.subVectors(e,i);let f=Hn.dot(qn),p=Un.dot(qn);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Un,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Wn.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Wn,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Hn,a).addScaledVector(Un,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Qn=class{constructor(e=new W(1/0,1/0,1/0),t=new W(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(er.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(er.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=er.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,er):er.fromBufferAttribute(r,t),er.applyMatrix4(e.matrixWorld),this.expandByPoint(er);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),tr.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),tr.copy(e.boundingBox)),tr.applyMatrix4(e.matrixWorld),this.union(tr)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,er),er.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(cr),lr.subVectors(this.max,cr),nr.subVectors(e.a,cr),rr.subVectors(e.b,cr),ir.subVectors(e.c,cr),ar.subVectors(rr,nr),or.subVectors(ir,rr),sr.subVectors(nr,ir);let t=[0,-ar.z,ar.y,0,-or.z,or.y,0,-sr.z,sr.y,ar.z,0,-ar.x,or.z,0,-or.x,sr.z,0,-sr.x,-ar.y,ar.x,0,-or.y,or.x,0,-sr.y,sr.x,0];return!fr(t,nr,rr,ir,lr)||(t=[1,0,0,0,1,0,0,0,1],!fr(t,nr,rr,ir,lr))?!1:(ur.crossVectors(ar,or),t=[ur.x,ur.y,ur.z],fr(t,nr,rr,ir,lr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,er).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(er).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||($n[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),$n[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),$n[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),$n[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),$n[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),$n[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),$n[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),$n[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints($n)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},$n=[new W,new W,new W,new W,new W,new W,new W,new W],er=new W,tr=new Qn,nr=new W,rr=new W,ir=new W,ar=new W,or=new W,sr=new W,cr=new W,lr=new W,ur=new W,dr=new W;function fr(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){dr.fromArray(e,a);let o=i.x*Math.abs(dr.x)+i.y*Math.abs(dr.y)+i.z*Math.abs(dr.z),s=t.dot(dr),c=n.dot(dr),l=r.dot(dr);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var pr=new W,mr=new U,hr=0,gr=class extends tt{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:hr++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Ve,this.updateRanges=[],this.gpuType=_,this.version=0,this._normalizationScale=e===void 0?void 0:Tt(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)mr.fromBufferAttribute(this,t),mr.applyMatrix3(e),this.setXY(t,mr.x,mr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)pr.fromBufferAttribute(this,t),pr.applyMatrix3(e),this.setXYZ(t,pr.x,pr.y,pr.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)pr.fromBufferAttribute(this,t),pr.applyMatrix4(e),this.setXYZ(t,pr.x,pr.y,pr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)pr.fromBufferAttribute(this,t),pr.applyNormalMatrix(e),this.setXYZ(t,pr.x,pr.y,pr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)pr.fromBufferAttribute(this,t),pr.transformDirection(e),this.setXYZ(t,pr.x,pr.y,pr.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?Et(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Dt(e,this.array):Math.round(e*t)}},_r=class extends gr{constructor(e,t,n){super(new Uint16Array(e),t,n)}},vr=class extends gr{constructor(e,t,n){super(new Uint32Array(e),t,n)}},G=class extends gr{constructor(e,t,n){super(new Float32Array(e),t,n)}},yr=new Qn,br=new W,xr=new W,Sr=class{constructor(e=new W,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?yr.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;br.subVectors(e,this.center);let t=br.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(br,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(xr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(br.copy(e.center).add(xr)),this.expandByPoint(br.copy(e.center).sub(xr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Cr=0,wr=new $t,Tr=new Dn,Er=new W,Dr=new Qn,Or=new Qn,kr=new W,Ar=class e extends tt{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Cr++}),this.uuid=ot(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(Ue(e)?vr:_r)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new Mt().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return wr.makeRotationFromQuaternion(e),this.applyMatrix4(wr),this}rotateX(e){return wr.makeRotationX(e),this.applyMatrix4(wr),this}rotateY(e){return wr.makeRotationY(e),this.applyMatrix4(wr),this}rotateZ(e){return wr.makeRotationZ(e),this.applyMatrix4(wr),this}translate(e,t,n){return wr.makeTranslation(e,t,n),this.applyMatrix4(wr),this}scale(e,t,n){return wr.makeScale(e,t,n),this.applyMatrix4(wr),this}lookAt(e){return Tr.lookAt(e),Tr.updateMatrix(),this.applyMatrix4(Tr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Er).negate(),this.translate(Er.x,Er.y,Er.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new G(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&Xe(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Qn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)Ze(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new W(-1/0,-1/0,-1/0),new W(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Dr.setFromBufferAttribute(n),this.morphTargetsRelative?(kr.addVectors(this.boundingBox.min,Dr.min),this.boundingBox.expandByPoint(kr),kr.addVectors(this.boundingBox.max,Dr.max),this.boundingBox.expandByPoint(kr)):(this.boundingBox.expandByPoint(Dr.min),this.boundingBox.expandByPoint(Dr.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ze(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Sr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)Ze(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new W,1/0);else if(e){let n=this.boundingSphere.center;if(Dr.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Or.setFromBufferAttribute(n),this.morphTargetsRelative?(kr.addVectors(Dr.min,Or.min),Dr.expandByPoint(kr),kr.addVectors(Dr.max,Or.max),Dr.expandByPoint(kr)):(Dr.expandByPoint(Or.min),Dr.expandByPoint(Or.max))}Dr.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)kr.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(kr));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)kr.fromBufferAttribute(a,t),o&&(Er.fromBufferAttribute(e,t),kr.add(Er)),r=Math.max(r,n.distanceToSquared(kr))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&Ze(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ze(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new gr(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new W,s[e]=new W;let l=new W,u=new W,d=new W,f=new U,p=new U,m=new U,h=new W,g=new W;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new W,b=new W,x=new W,S=new W;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new gr(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new W,i=new W,a=new W,o=new W,s=new W,c=new W,l=new W,u=new W;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)kr.fromBufferAttribute(e,t),kr.normalize(),e.setXYZ(t,kr.x,kr.y,kr.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new gr(a,r,i)}if(this.index===null)return Xe(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},jr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=Ve,this.updateRanges=[],this.version=0,this.uuid=ot()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Mr(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Mr(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Mr(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=ot()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var Nr=new W,Pr=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:Tt(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Nr.fromBufferAttribute(this,t),Nr.applyMatrix4(e),this.setXYZ(t,Nr.x,Nr.y,Nr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Nr.fromBufferAttribute(this,t),Nr.applyNormalMatrix(e),this.setXYZ(t,Nr.x,Nr.y,Nr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Nr.fromBufferAttribute(this,t),Nr.transformDirection(e),this.setXYZ(t,Nr.x,Nr.y,Nr.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){Je(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new gr(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Je(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?Et(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Dt(e,this.data.array):Math.round(e*t)}},Fr=new W,Ir=new W,Lr=new Mt,Rr=class{constructor(e=new W(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Fr.subVectors(n,t).cross(Ir.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Fr),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Lr.getNormalMatrix(e),r=this.coplanarPoint(Fr).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},zr=0,Br=class extends tt{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:zr++}),this.uuid=ot(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Fn(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Be,this.stencilZFail=Be,this.stencilZPass=Be,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Xe(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?Xe(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Fn().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Rr().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new U().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new U().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Vr=class extends Br{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new Fn(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Hr,Ur=new W,Wr=new W,Gr=new W,Kr=new U,qr=new U,Jr=new $t,Yr=new W,Xr=new W,Zr=new W,Qr=new U,$r=new U,ei=new U,ti=class extends Dn{constructor(e=new Vr){if(super(),this.isSprite=!0,this.type=`Sprite`,Hr===void 0){Hr=new Ar;let e=new jr(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);Hr.setIndex([0,1,2,0,2,3]),Hr.setAttribute(`position`,new Pr(e,3,0,!1)),Hr.setAttribute(`uv`,new Pr(e,2,3,!1))}this.geometry=Hr,this.material=e,this.center=new U(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Ze(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),Wr.setFromMatrixScale(this.matrixWorld),Jr.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Gr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Wr.multiplyScalar(-Gr.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;ni(Yr.set(-.5,-.5,0),Gr,a,Wr,r,i),ni(Xr.set(.5,-.5,0),Gr,a,Wr,r,i),ni(Zr.set(.5,.5,0),Gr,a,Wr,r,i),Qr.set(0,0),$r.set(1,0),ei.set(1,1);let o=e.ray.intersectTriangle(Yr,Xr,Zr,!1,Ur);if(o===null&&(ni(Xr.set(-.5,.5,0),Gr,a,Wr,r,i),$r.set(0,1),o=e.ray.intersectTriangle(Yr,Zr,Xr,!1,Ur),o===null))return;let s=e.ray.origin.distanceTo(Ur);s<e.near||s>e.far||t.push({distance:s,point:Ur.clone(),uv:Zn.getInterpolation(Ur,Yr,Xr,Zr,Qr,$r,ei,new U),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function ni(e,t,n,r,i,a){Kr.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?qr.copy(Kr):(qr.x=a*Kr.x-i*Kr.y,qr.y=i*Kr.x+a*Kr.y),e.copy(t),e.x+=qr.x,e.y+=qr.y,e.applyMatrix4(Jr)}var ri=new W,ii=new W,ai=new W,oi=new W,si=class{constructor(e=new W,t=new W(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ri)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ri.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ri.copy(this.origin).addScaledVector(this.direction,t),ri.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ii.copy(e).add(t).multiplyScalar(.5),ai.copy(t).sub(e).normalize(),oi.copy(this.origin).sub(ii);let i=e.distanceTo(t)*.5,a=-this.direction.dot(ai),o=oi.dot(this.direction),s=-oi.dot(ai),c=oi.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ii).addScaledVector(ai,d),f}intersectSphere(e,t){if(e.radius<0)return null;ri.subVectors(e.center,this.origin);let n=ri.dot(this.direction),r=ri.dot(ri)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,ri)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,I=1/w,ee=T-P*D,L=E-F*D,te=O-P*A,ne=k-F*A,re=j-P*N,ie=M-F*N,ae=re*ne-ie*te,R=ee*ie-L*re,z=te*L-ne*ee;if(r){if(ae<0||R<0||z<0)return null}else if((ae<0||R<0||z<0)&&(ae>0||R>0||z>0))return null;let oe=ae+R+z;if(oe===0)return null;let se=I*(ae*D+R*A+z*N);return(oe>0?se<0:se>0)?null:this.at(se/oe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ci=class extends Br{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new Fn(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new un,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},li=new $t,ui=new si,di=new Sr,fi=new W,pi=new W,mi=new W,hi=new W,gi=new W,_i=new W,vi=new W,yi=new W,bi=class extends Dn{constructor(e=new Ar,t=new ci){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){_i.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(gi.fromBufferAttribute(s,e),a?_i.addScaledVector(gi,r):_i.addScaledVector(gi.sub(t),r))}t.add(_i)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),di.copy(n.boundingSphere),di.applyMatrix4(i),ui.copy(e.ray).recast(e.near),di.containsPoint(ui.origin)===!1&&(ui.intersectSphere(di,fi)===null||ui.origin.distanceToSquared(fi)>(e.far-e.near)**2)||(li.copy(i).invert(),ui.copy(e.ray).applyMatrix4(li),(n.boundingBox===null||ui.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,ui)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Si(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Si(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Si(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Si(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function xi(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;yi.copy(s),yi.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(yi);return l<n.near||l>n.far?null:{distance:l,point:yi.clone(),object:e}}function Si(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,pi),e.getVertexPosition(c,mi),e.getVertexPosition(l,hi);let u=xi(e,t,n,r,pi,mi,hi,vi);if(u){let e=new W;Zn.getBarycoord(vi,pi,mi,hi,e),i&&(u.uv=Zn.getInterpolatedAttribute(i,s,c,l,e,new U)),a&&(u.uv1=Zn.getInterpolatedAttribute(a,s,c,l,e,new U)),o&&(u.normal=Zn.getInterpolatedAttribute(o,s,c,l,e,new W),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new W,materialIndex:0};Zn.getNormal(pi,mi,hi,t.normal),u.face=t,u.barycoord=e}return u}var Ci=class extends qt{constructor(e=null,t=1,n=1,r,i,o,s,c,l=a,u=a,d,f){super(null,o,s,c,l,u,r,i,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},wi=class extends gr{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ti=new $t,Ei=new $t,Di=[],Oi=new Qn,ki=new $t,Ai=new bi,ji=new Sr,Mi=class extends bi{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new wi(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,ki)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Qn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ti),Oi.copy(e.boundingBox).applyMatrix4(Ti),this.boundingBox.union(Oi)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Sr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ti),ji.copy(e.boundingSphere).applyMatrix4(Ti),this.boundingSphere.union(ji)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(Ai.geometry=this.geometry,Ai.material=this.material,Ai.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ji.copy(this.boundingSphere),ji.applyMatrix4(n),e.ray.intersectsSphere(ji)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,Ti),Ei.multiplyMatrices(n,Ti),Ai.matrixWorld=Ei,Ai.raycast(e,Di);for(let e=0,n=Di.length;e<n;e++){let n=Di[e];n.instanceId=i,n.object=this,t.push(n)}Di.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new wi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ci(new Float32Array(r*this.count),r,this.count,k,_));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Ni=new Sr,Pi=new U(.5,.5),Fi=new W,Ii=class{constructor(e=new Rr,t=new Rr,n=new Rr,r=new Rr,i=new Rr,a=new Rr){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=He,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ni.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ni.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ni)}intersectsSprite(e){return Ni.center.set(0,0,0),Ni.radius=.7071067811865476+Pi.distanceTo(e.center),Ni.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ni)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Fi.x=r.normal.x>0?e.max.x:e.min.x,Fi.y=r.normal.y>0?e.max.y:e.min.y,Fi.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Fi)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Li=new $t,Ri=class e{constructor(){this.coordinateSystem=He,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];Li.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Ii),n[e].setFromProjectionMatrix(Li,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Ii),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},zi=class extends Br{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new Fn(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Bi=new W,Vi=new W,Hi=new $t,Ui=new si,Wi=new Sr,Gi=new W,Ki=new W,qi=class extends Dn{constructor(e=new Ar,t=new zi){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)Bi.fromBufferAttribute(t,e-1),Vi.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=Bi.distanceTo(Vi);e.setAttribute(`lineDistance`,new G(n,1))}else Xe(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Wi.copy(n.boundingSphere),Wi.applyMatrix4(r),Wi.radius+=i,e.ray.intersectsSphere(Wi)===!1)return;Hi.copy(r).invert(),Ui.copy(e.ray).applyMatrix4(Hi);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=Ji(this,e,Ui,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=Ji(this,e,Ui,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=Ji(this,e,Ui,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=Ji(this,e,Ui,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Ji(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(Bi.fromBufferAttribute(s,i),Vi.fromBufferAttribute(s,a),n.distanceSqToSegment(Bi,Vi,Gi,Ki)>r)return;Gi.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(Gi);if(!(c<t.near||c>t.far))return{distance:c,point:Ki.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var Yi=new W,Xi=new W,Zi=class extends qi{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)Yi.fromBufferAttribute(t,e),Xi.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+Yi.distanceTo(Xi);e.setAttribute(`lineDistance`,new G(n,1))}else Xe(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},Qi=class extends qt{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},$i=class extends qt{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ea=class extends qt{constructor(e,t,n=g,r,i,o,s=a,c=a,l,u=D,d=1){if(u!==1026&&u!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:d},r,i,o,s,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ut(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},ta=class extends ea{constructor(e,t=g,n=301,r,i,o=a,s=a,c,l=D){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,r,i,o,s,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},na=class extends qt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ra=class e extends Ar{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new G(c,3)),this.setAttribute(`normal`,new G(l,3)),this.setAttribute(`uv`,new G(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new W;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},ia=class e extends Ar{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new W,l=new U;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new G(a,3)),this.setAttribute(`normal`,new G(o,3)),this.setAttribute(`uv`,new G(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},aa=class e extends Ar{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new G(u,3)),this.setAttribute(`normal`,new G(d,3)),this.setAttribute(`uv`,new G(f,2));function _(){let a=new W,_=new W,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new U,m=new W,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},oa=class e extends aa{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},sa=class e extends Ar{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new G(i,3)),this.setAttribute(`normal`,new G(i.slice(),3)),this.setAttribute(`uv`,new G(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new W,r=new W,i=new W;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new W;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new W;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new W,t=new W,n=new W,r=new W,o=new U,s=new U,c=new U;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},ca=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Xe(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new U:new W);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new W,r=[],i=[],a=[],o=new W,s=new $t;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new W)}i[0]=new W,a[0]=new W;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(H(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(H(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},la=class extends ca{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new U){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},ua=class extends la{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function da(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var fa=new W,pa=new W,ma=new da,ha=new da,ga=new da,_a=class extends ca{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new W){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(pa.subVectors(r[0],r[1]).add(r[0]),c=pa);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(fa.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=fa),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),ma.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),ha.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),ga.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(ma.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),ha.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),ga.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(ma.calc(s),ha.calc(s),ga.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new W().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function va(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function ya(e,t){let n=1-e;return n*n*t}function ba(e,t){return 2*(1-e)*e*t}function xa(e,t){return e*e*t}function Sa(e,t,n,r){return ya(e,t)+ba(e,n)+xa(e,r)}function Ca(e,t){let n=1-e;return n*n*n*t}function wa(e,t){let n=1-e;return 3*n*n*e*t}function Ta(e,t){return 3*(1-e)*e*e*t}function Ea(e,t){return e*e*e*t}function Da(e,t,n,r,i){return Ca(e,t)+wa(e,n)+Ta(e,r)+Ea(e,i)}var Oa=class extends ca{constructor(e=new U,t=new U,n=new U,r=new U){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new U){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Da(e,r.x,i.x,a.x,o.x),Da(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ka=class extends ca{constructor(e=new W,t=new W,n=new W,r=new W){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new W){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Da(e,r.x,i.x,a.x,o.x),Da(e,r.y,i.y,a.y,o.y),Da(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Aa=class extends ca{constructor(e=new U,t=new U){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new U){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new U){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ja=class extends ca{constructor(e=new W,t=new W){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new W){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new W){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ma=class extends ca{constructor(e=new U,t=new U,n=new U){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new U){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Sa(e,r.x,i.x,a.x),Sa(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Na=class extends ca{constructor(e=new W,t=new W,n=new W){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new W){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Sa(e,r.x,i.x,a.x),Sa(e,r.y,i.y,a.y),Sa(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Pa=class extends ca{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new U){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(va(o,s.x,c.x,l.x,u.x),va(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new U().fromArray(n))}return this}},Fa=Object.freeze({__proto__:null,ArcCurve:ua,CatmullRomCurve3:_a,CubicBezierCurve:Oa,CubicBezierCurve3:ka,EllipseCurve:la,LineCurve:Aa,LineCurve3:ja,QuadraticBezierCurve:Ma,QuadraticBezierCurve3:Na,SplineCurve:Pa}),Ia=class extends ca{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new Fa[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new Fa[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},La=class extends Ia{constructor(e){super(),this.type=`Path`,this.currentPoint=new U,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Aa(this.currentPoint.clone(),new U(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new Ma(this.currentPoint.clone(),new U(e,t),new U(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new Oa(this.currentPoint.clone(),new U(e,t),new U(n,r),new U(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new Pa([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new la(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Ra=class extends La{constructor(e){super(e),this.uuid=ot(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new La().fromJSON(n))}return this}};function za(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=Ba(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l;if(r&&(a=qa(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return Ha(a,o,n,s,c,l,0),o}function Ba(e,t,n,r,i){let a;if(i===vo(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=ho(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=ho(i/r|0,e[i],e[i+1],a);return a&&oo(a,a.next)&&(go(a),a=a.next),a}function Va(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(oo(n,n.next)||ao(n.prev,n,n.next)===0)){if(go(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function Ha(e,t,n,r,i,a,o){if(!e)return;!o&&a&&Qa(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?Wa(e,r,i,a):Ua(e))t.push(c.i,e.i,l.i),go(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=Ga(Va(e),t),Ha(e,t,n,r,i,a,2)):o===2&&Ka(e,t,n,r,i,a):Ha(Va(e),t,n,r,i,a,1);break}}}function Ua(e){let t=e.prev,n=e,r=e.next;if(ao(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&ro(i,s,a,c,o,l,m.x,m.y)&&ao(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Wa(e,t,n,r){let i=e.prev,a=e,o=e.next;if(ao(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=eo(p,m,t,n,r),v=eo(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&ro(s,u,c,d,l,f,y.x,y.y)&&ao(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&ro(s,u,c,d,l,f,b.x,b.y)&&ao(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&ro(s,u,c,d,l,f,y.x,y.y)&&ao(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&ro(s,u,c,d,l,f,b.x,b.y)&&ao(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function Ga(e,t){let n=e;do{let r=n.prev,i=n.next.next;!oo(r,i)&&so(r,n,n.next,i)&&fo(r,i)&&fo(i,r)&&(t.push(r.i,n.i,i.i),go(n),go(n.next),n=e=i),n=n.next}while(n!==e);return Va(n)}function Ka(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&io(o,e)){let s=mo(o,e);o=Va(o,o.next),s=Va(s,s.next),Ha(o,t,n,r,i,a,0),Ha(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function qa(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=Ba(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(to(o))}i.sort(Ja);for(let e=0;e<i.length;e++)n=Ya(i[e],n);return n}function Ja(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y,n===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x))),n}function Ya(e,t){let n=Xa(e,t);if(!n)return t;let r=mo(n,e);return Va(r,r.next),Va(n,n.next)}function Xa(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(oo(e,n))return n;do{if(oo(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&no(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);fo(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&Za(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function Za(e,t){return ao(e.prev,e,t.prev)<0&&ao(t.next,e,e.next)<0}function Qa(e,t,n,r){let i=e;do i.z===0&&(i.z=eo(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,$a(i)}function $a(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ,o);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function eo(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function to(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function no(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function ro(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&no(e,t,n,r,i,a,o,s)}function io(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!uo(e,t)&&(fo(e,t)&&fo(t,e)&&po(e,t)&&(ao(e.prev,e,t.prev)||ao(e,t.prev,t))||oo(e,t)&&ao(e.prev,e,e.next)>0&&ao(t.prev,t,t.next)>0)}function ao(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function oo(e,t){return e.x===t.x&&e.y===t.y}function so(e,t,n,r){let i=lo(ao(e,t,n)),a=lo(ao(e,t,r)),o=lo(ao(n,r,e)),s=lo(ao(n,r,t));return!!(i!==a&&o!==s||i===0&&co(e,n,t)||a===0&&co(e,r,t)||o===0&&co(n,e,r)||s===0&&co(n,t,r))}function co(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function lo(e){return e>0?1:e<0?-1:0}function uo(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&so(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function fo(e,t){return ao(e.prev,e,e.next)<0?ao(e,t,e.next)>=0&&ao(e,e.prev,t)>=0:ao(e,t,e.prev)<0||ao(e,e.next,t)<0}function po(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function mo(e,t){let n=_o(e.i,e.x,e.y),r=_o(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function ho(e,t,n,r){let i=_o(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function go(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function _o(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function vo(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var yo=class{static triangulate(e,t,n=2){return za(e,t,n)}},bo=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];xo(e),So(n,e);let a=e.length;t.forEach(xo);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,So(n,t[e]);let o=yo.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function xo(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function So(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var Co=class e extends Ar{constructor(e=new Ra([new U(.5,.5),new U(-.5,.5),new U(-.5,-.5),new U(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new G(r,3)),this.setAttribute(`uv`,new G(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?wo:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new W,b=new W,x=new W}l||(p=0,u=0,d=0,f=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!bo.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];bo.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||Ze(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new U(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new U(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let M=[],N,P=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];N=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),N[e]=A(t[e],t[r],t[i]);M.push(N),P=P.concat(N)}let F;if(p===0)F=bo.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);re(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];N=M[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],N[e],a);re(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}F=bo.triangulateShape(e,t)}let I=F.length,ee=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],P[e],ee):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),re(x.x,x.y,x.z)):re(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],P[t],ee):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),re(x.x,x.y,x.z)):re(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);re(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];N=M[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],N[e],r);_?re(i.x,i.y+g[s-1].y,g[s-1].x+n):re(i.x,i.y,c+n)}}}L(),te();function L(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<I;e++){let n=F[e];ie(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<I;e++){let n=F[e];ie(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<I;e++){let t=F[e];ie(t[2],t[1],t[0])}for(let e=0;e<I;e++){let t=F[e];ie(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)}function te(){let e=r.length/3,t=0;ne(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];ne(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}function ne(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);ae(t+r+n,t+i+n,t+i+a,t+r+a)}}}function re(e,t,n){a.push(e),a.push(t),a.push(n)}function ie(e,t,i){R(e),R(t),R(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);z(o[0]),z(o[1]),z(o[2])}function ae(e,t,i,a){R(e),R(t),R(a),R(t),R(i),R(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);z(s[0]),z(s[1]),z(s[3]),z(s[1]),z(s[2]),z(s[3])}function R(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function z(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return To(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Fa[i.type]().fromJSON(i)),new e(r,t.options)}},wo={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new U(a,o),new U(s,c),new U(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new U(o,1-c),new U(l,1-d),new U(f,1-m),new U(h,1-_)]:[new U(s,1-c),new U(u,1-d),new U(p,1-m),new U(g,1-_)]}};function To(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var Eo=class e extends sa{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Do=class e extends Ar{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new G(p,3)),this.setAttribute(`normal`,new G(m,3)),this.setAttribute(`uv`,new G(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Oo=class e extends Ar{constructor(e=new Ra([new U(0,.5),new U(-.5,-.5),new U(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new G(r,3)),this.setAttribute(`normal`,new G(i,3)),this.setAttribute(`uv`,new G(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;bo.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];bo.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=bo.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return ko(this.parameters.shapes,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}};function ko(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}var Ao=class e extends Ar{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new W,d=new W,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new G(p,3)),this.setAttribute(`normal`,new G(m,3)),this.setAttribute(`uv`,new G(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},jo=class e extends Ar{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new W,f=new W,p=new W;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new G(c,3)),this.setAttribute(`normal`,new G(l,3)),this.setAttribute(`uv`,new G(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function Mo(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(Po(i))i.isRenderTargetTexture?(Xe(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(Po(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function No(e){let t={};for(let n=0;n<e.length;n++){let r=Mo(e[n]);for(let e in r)t[e]=r[e]}return t}function Po(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Fo(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Io(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Lt.workingColorSpace}var Lo={clone:Mo,merge:No},Ro=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,zo=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Bo=class extends Br{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ro,this.fragmentShader=zo,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Mo(e.uniforms),this.uniformsGroups=Fo(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new Fn().setHex(r.value);break;case`v2`:this.uniforms[n].value=new U().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new W().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Jt().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new Mt().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new $t().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Vo=class extends Bo{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Ho=class extends Br{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new Fn(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Fn(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new U(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new un,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Uo=class extends Br{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=Fe,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Wo=class extends Br{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Go(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Ko(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var qo=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},Jo=class extends qo{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:V,endingEnd:V}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ne:i=e,o=2*t-n;break;case Pe:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case Ne:a=e,s=2*n-t;break;case Pe:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Yo=class extends qo{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Xo=class extends qo{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Zo=class extends qo{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=es(n,t,g,y,r);i[p]=Qo(x,o,_,b,m)}return i}};function Qo(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function $o(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function es(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Qo(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=$o(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var ts=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Go(t,this.TimeBufferType),this.values=Go(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Go(e.times,Array),values:Go(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Ko(e.settings)&&(n.settings={inTangents:Go(e.settings.inTangents,Array),outTangents:Go(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Xo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Yo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Jo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Zo(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case B:t=this.InterpolantFactoryMethodDiscrete;break;case Ae:t=this.InterpolantFactoryMethodLinear;break;case je:t=this.InterpolantFactoryMethodSmooth;break;case Me:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return Xe(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return B;case this.InterpolantFactoryMethodLinear:return Ae;case this.InterpolantFactoryMethodSmooth:return je;case this.InterpolantFactoryMethodBezier:return Me}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;Ko(this.settings)&&(ns(this.settings.inTangents,e),ns(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Ko(this.settings)&&(rs(this.settings.inTangents,e),rs(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ze(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(Ze(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){Ze(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){Ze(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&We(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){Ze(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===je,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,Ko(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function ns(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function rs(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}ts.prototype.ValueTypeName=``,ts.prototype.TimeBufferType=Float32Array,ts.prototype.ValueBufferType=Float32Array,ts.prototype.DefaultInterpolation=Ae;var is=class extends ts{constructor(e,t,n){super(e,t,n)}};is.prototype.ValueTypeName=`bool`,is.prototype.ValueBufferType=Array,is.prototype.DefaultInterpolation=B,is.prototype.InterpolantFactoryMethodLinear=void 0,is.prototype.InterpolantFactoryMethodSmooth=void 0;var as=class extends ts{constructor(e,t,n,r){super(e,t,n,r)}};as.prototype.ValueTypeName=`color`;var os=class extends ts{constructor(e,t,n,r){super(e,t,n,r)}};os.prototype.ValueTypeName=`number`;var ss=class extends qo{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)kt.slerpFlat(i,0,a,c-o,a,c,s);return i}},cs=class extends ts{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new ss(this.times,this.values,this.getValueSize(),e)}};cs.prototype.ValueTypeName=`quaternion`,cs.prototype.InterpolantFactoryMethodSmooth=void 0;var ls=class extends ts{constructor(e,t,n){super(e,t,n)}};ls.prototype.ValueTypeName=`string`,ls.prototype.ValueBufferType=Array,ls.prototype.DefaultInterpolation=B,ls.prototype.InterpolantFactoryMethodLinear=void 0,ls.prototype.InterpolantFactoryMethodSmooth=void 0;var us=class extends ts{constructor(e,t,n,r){super(e,t,n,r)}};us.prototype.ValueTypeName=`vector`;var ds=class extends Dn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new Fn(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},fs=class extends ds{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(Dn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Fn(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},ps=new $t,ms=new W,hs=new W,gs=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new U(512,512),this.mapType=d,this.map=null,this.mapPass=null,this.matrix=new $t,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ii,this._frameExtents=new U(1,1),this._viewportCount=1,this._viewports=[new Jt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;ms.setFromMatrixPosition(e.matrixWorld),t.position.copy(ms),hs.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(hs),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){ps.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(ps,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(ps)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},_s=new W,vs=new kt,ys=new W,bs=class extends Dn{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new $t,this.projectionMatrix=new $t,this.projectionMatrixInverse=new $t,this.coordinateSystem=He,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(_s,vs,ys),ys.x===1&&ys.y===1&&ys.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_s,vs,ys.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(_s,vs,ys),ys.x===1&&ys.y===1&&ys.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_s,vs,ys.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},xs=new W,Ss=new U,Cs=new U,ws=class extends bs{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=at*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(it*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return at*2*Math.atan(Math.tan(it*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){xs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(xs.x,xs.y).multiplyScalar(-e/xs.z),xs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(xs.x,xs.y).multiplyScalar(-e/xs.z)}getViewSize(e,t){return this.getViewBounds(e,Ss,Cs),t.subVectors(Cs,Ss)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(it*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Ts=class extends bs{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Es=class extends gs{constructor(){super(new Ts(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ds=class extends ds{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Dn.DEFAULT_UP),this.updateMatrix(),this.target=new Dn,this.shadow=new Es}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Os=-90,ks=1,As=class extends Dn{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new ws(Os,ks,e,t);r.layers=this.layers,this.add(r);let i=new ws(Os,ks,e,t);i.layers=this.layers,this.add(i);let a=new ws(Os,ks,e,t);a.layers=this.layers,this.add(a);let o=new ws(Os,ks,e,t);o.layers=this.layers,this.add(o);let s=new ws(Os,ks,e,t);s.layers=this.layers,this.add(s);let c=new ws(Os,ks,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},js=class extends ws{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Ms=`\\[\\]\\.:\\/`,Ns=RegExp(`[\\[\\]\\.:\\/]`,`g`),Ps=`[^\\[\\]\\.:\\/]`,Fs=`[^`+Ms.replace(`\\.`,``)+`]`,Is=`((?:WC+[\\/:])*)`.replace(`WC`,Ps),Ls=`(WCOD+)?`.replace(`WCOD`,Fs),Rs=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Ps),zs=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Ps),Bs=RegExp(`^`+Is+Ls+Rs+zs+`$`),Vs=[`material`,`materials`,`bones`,`map`],Hs=class{constructor(e,t,n){let r=n||Us.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Us=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Ns,``)}static parseTrackName(e){let t=Bs.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Vs.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Xe(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){Ze(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){Ze(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){Ze(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){Ze(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){Ze(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){Ze(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){Ze(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){Ze(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){Ze(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){Ze(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Us.Composite=Hs,Us.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Us.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Us.prototype.GetterByBindingType=[Us.prototype._getValue_direct,Us.prototype._getValue_array,Us.prototype._getValue_arrayElement,Us.prototype._getValue_toArray],Us.prototype.SetterByBindingTypeAndVersioning=[[Us.prototype._setValue_direct,Us.prototype._setValue_direct_setNeedsUpdate,Us.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Us.prototype._setValue_array,Us.prototype._setValue_array_setNeedsUpdate,Us.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Us.prototype._setValue_arrayElement,Us.prototype._setValue_arrayElement_setNeedsUpdate,Us.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Us.prototype._setValue_fromArray,Us.prototype._setValue_fromArray_setNeedsUpdate,Us.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ws=new $t,Gs=class{constructor(e,t,n=0,r=1/0){this.ray=new si(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new dn,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Ze(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return Ws.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Ws),this}intersectObject(e,t=!0,n=[]){return qs(e,this,n,t),n.sort(Ks),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)qs(e[r],this,n,t);return n.sort(Ks),n}};function Ks(e,t){return e.distance-t.distance}function qs(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)qs(r[e],t,n,!0)}}var Js=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){let e=1e-6;return this.phi=H(this.phi,e,Math.PI-e),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(H(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});var Ys=class extends tt{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Xs(e,t,n,r){let i=Zs(r);switch(n){case w:return e*t;case k:case A:return e*t/i.components*i.byteLength;case j:case M:return e*t*2/i.components*i.byteLength;case T:return e*t*3/i.components*i.byteLength;case E:case N:return e*t*4/i.components*i.byteLength;case P:case F:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case I:case ee:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case te:case re:return Math.max(e,16)*Math.max(t,8)/4;case L:case ne:return Math.max(e,8)*Math.max(t,8)/2;case ie:case ae:case z:case oe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case R:case se:case ce:case le:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ue:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case de:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case fe:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case pe:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case me:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case he:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case ge:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case _e:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case ve:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case ye:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case be:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case xe:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Se:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Ce:case we:case Te:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Ee:case De:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Oe:case ke:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Zs(e){switch(e){case d:case f:return{byteLength:1,components:1};case m:case p:case v:return{byteLength:2,components:1};case y:case b:return{byteLength:2,components:4};case g:case h:case _:return{byteLength:4,components:1};case S:case C:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?Xe(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function Qs(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function $s(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var ec={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},K={common:{diffuse:{value:new Fn(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new Mt},alphaMap:{value:null},alphaMapTransform:{value:new Mt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Mt}},envmap:{envMap:{value:null},envMapRotation:{value:new Mt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Mt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Mt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Mt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Mt},normalScale:{value:new U(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Mt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Mt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Mt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Mt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Fn(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Fn(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Mt},alphaTest:{value:0},uvTransform:{value:new Mt}},sprite:{diffuse:{value:new Fn(0xffffff)},opacity:{value:1},center:{value:new U(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Mt},alphaMap:{value:null},alphaMapTransform:{value:new Mt},alphaTest:{value:0}}},tc={basic:{uniforms:No([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.fog]),vertexShader:ec.meshbasic_vert,fragmentShader:ec.meshbasic_frag},lambert:{uniforms:No([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.fog,K.lights,{emissive:{value:new Fn(0)},envMapIntensity:{value:1}}]),vertexShader:ec.meshlambert_vert,fragmentShader:ec.meshlambert_frag},phong:{uniforms:No([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.fog,K.lights,{emissive:{value:new Fn(0)},specular:{value:new Fn(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ec.meshphong_vert,fragmentShader:ec.meshphong_frag},standard:{uniforms:No([K.common,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.roughnessmap,K.metalnessmap,K.fog,K.lights,{emissive:{value:new Fn(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ec.meshphysical_vert,fragmentShader:ec.meshphysical_frag},toon:{uniforms:No([K.common,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.gradientmap,K.fog,K.lights,{emissive:{value:new Fn(0)}}]),vertexShader:ec.meshtoon_vert,fragmentShader:ec.meshtoon_frag},matcap:{uniforms:No([K.common,K.bumpmap,K.normalmap,K.displacementmap,K.fog,{matcap:{value:null}}]),vertexShader:ec.meshmatcap_vert,fragmentShader:ec.meshmatcap_frag},points:{uniforms:No([K.points,K.fog]),vertexShader:ec.points_vert,fragmentShader:ec.points_frag},dashed:{uniforms:No([K.common,K.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ec.linedashed_vert,fragmentShader:ec.linedashed_frag},depth:{uniforms:No([K.common,K.displacementmap]),vertexShader:ec.depth_vert,fragmentShader:ec.depth_frag},normal:{uniforms:No([K.common,K.bumpmap,K.normalmap,K.displacementmap,{opacity:{value:1}}]),vertexShader:ec.meshnormal_vert,fragmentShader:ec.meshnormal_frag},sprite:{uniforms:No([K.sprite,K.fog]),vertexShader:ec.sprite_vert,fragmentShader:ec.sprite_frag},background:{uniforms:{uvTransform:{value:new Mt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ec.background_vert,fragmentShader:ec.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Mt}},vertexShader:ec.backgroundCube_vert,fragmentShader:ec.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ec.cube_vert,fragmentShader:ec.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ec.equirect_vert,fragmentShader:ec.equirect_frag},distance:{uniforms:No([K.common,K.displacementmap,{referencePosition:{value:new W},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ec.distance_vert,fragmentShader:ec.distance_frag},shadow:{uniforms:No([K.lights,K.fog,{color:{value:new Fn(0)},opacity:{value:1}}]),vertexShader:ec.shadow_vert,fragmentShader:ec.shadow_frag}};tc.physical={uniforms:No([tc.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Mt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Mt},clearcoatNormalScale:{value:new U(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Mt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Mt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Mt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Mt},sheen:{value:0},sheenColor:{value:new Fn(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Mt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Mt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Mt},transmissionSamplerSize:{value:new U},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Mt},attenuationDistance:{value:0},attenuationColor:{value:new Fn(0)},specularColor:{value:new Fn(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Mt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Mt},anisotropyVector:{value:new U},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Mt}}]),vertexShader:ec.meshphysical_vert,fragmentShader:ec.meshphysical_frag};var nc={r:0,b:0,g:0},rc=new $t,ic=new Mt;ic.set(-1,0,0,0,1,0,0,0,1);function ac(e,t,n,r,i,a){let o=new Fn(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new bi(new ra(1,1,1),new Bo({name:`BackgroundCubeMaterial`,uniforms:Mo(tc.backgroundCube.uniforms),vertexShader:tc.backgroundCube.vertexShader,fragmentShader:tc.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(rc.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ic),l.material.toneMapped=Lt.getTransfer(i.colorSpace)!==ze,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new bi(new Do(2,2),new Bo({name:`BackgroundMaterial`,uniforms:Mo(tc.background.uniforms),vertexShader:tc.background.vertexShader,fragmentShader:tc.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Lt.getTransfer(i.colorSpace)!==ze,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(nc,Io(e)),n.buffers.color.setClear(nc.r,nc.g,nc.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function oc(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function sc(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function cc(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(Xe(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&Xe(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&Xe(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function lc(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Rr,s=new Mt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var uc=class extends Xt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Qi(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new ra(5,5,5),i=new Bo({name:`CubemapFromEquirect`,uniforms:Mo(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new bi(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=c),new As(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},dc=256,fc=3,pc=20,mc=256,hc=16,gc=3,_c=new W,vc=new Fn,yc=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new As(1,10,null),this._boxMesh=new bi(new ra(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=_c}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(vc));let h=new As(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ec(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Tc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(dc,Ct(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?dc:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=bc(e,!1,!1),n=Math.log2(e)-fc;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=bc(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ec()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Tc()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Sc(),this._integrationMaterial=Cc());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/hc);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-gc)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(mc*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=wc());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function bc(e,t,n){return new uc(e,{minFilter:u,generateMipmaps:t,type:v,colorSpace:Le,depthBuffer:n})}function xc(e,t,n){return new Bo({name:e,uniforms:t,vertexShader:ec.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Sc(){return xc(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${mc}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Cc(){return xc(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:hc}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function wc(){return xc(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${pc}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Tc(){return xc(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Ec(){return xc(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Dc(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new uc(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new yc(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new yc(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Oc(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Qe(`WebGLRenderer: `+e+` extension not supported.`),t}}}function kc(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?vr:_r)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function Ac(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function jc(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:Ze(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Mc(e,t,n){let r=new WeakMap,i=new Jt;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Zt(h,p,m,u);g.type=_,g.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new U(p,m)},r.set(o,d);function y(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function Nc(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var Pc={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Fc(e,t,n,r,i,a){let o=new Xt(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new Ar;u.setAttribute(`position`,new G([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new G([0,2,0,0,2,0],2));let d=new Vo({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new bi(u,d),p=new Ts(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,y=null,b=[],S=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<b.length;n++){let r=b[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){b=e,S=b.length>0&&b[0].isRenderPass===!0;let t=o.width,n=o.height;b.length>0&&s===null&&(s=new Xt(t,n,{type:v,depthBuffer:!1,stencilBuffer:!1}),c=new Xt(t,n,{type:v,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&b.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new ea(t,n),a===!0&&(l.format=O,l.type=x)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<b.length;e++){let i=b[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&b.length===0)return!1;if(y=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return S===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return S},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<b.length;i++){let a=b[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Lt.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=Pc[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(y),e.render(f,p),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var Ic=new qt,Lc=new ea(1,1),Rc=new ta(1),zc=new Zt,Bc=new Qt,Vc=new Qi,Hc=[],Uc=[],Wc=new Float32Array(16),Gc=new Float32Array(9),Kc=new Float32Array(4);function qc(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Hc[i];if(a===void 0&&(a=new Float32Array(i),Hc[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Jc(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Yc(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Xc(e,t){let n=Uc[t];n===void 0&&(n=new Int32Array(t),Uc[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Zc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Qc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Jc(n,t))return;e.uniform2fv(this.addr,t),Yc(n,t)}}function $c(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Jc(n,t))return;e.uniform3fv(this.addr,t),Yc(n,t)}}function el(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Jc(n,t))return;e.uniform4fv(this.addr,t),Yc(n,t)}}function tl(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Jc(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Yc(n,t)}else{if(Jc(n,r))return;Kc.set(r),e.uniformMatrix2fv(this.addr,!1,Kc),Yc(n,r)}}function nl(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Jc(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Yc(n,t)}else{if(Jc(n,r))return;Gc.set(r),e.uniformMatrix3fv(this.addr,!1,Gc),Yc(n,r)}}function rl(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Jc(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Yc(n,t)}else{if(Jc(n,r))return;Wc.set(r),e.uniformMatrix4fv(this.addr,!1,Wc),Yc(n,r)}}function il(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function al(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Jc(n,t))return;e.uniform2iv(this.addr,t),Yc(n,t)}}function ol(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Jc(n,t))return;e.uniform3iv(this.addr,t),Yc(n,t)}}function sl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Jc(n,t))return;e.uniform4iv(this.addr,t),Yc(n,t)}}function cl(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function ll(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Jc(n,t))return;e.uniform2uiv(this.addr,t),Yc(n,t)}}function ul(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Jc(n,t))return;e.uniform3uiv(this.addr,t),Yc(n,t)}}function dl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Jc(n,t))return;e.uniform4uiv(this.addr,t),Yc(n,t)}}function fl(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function pl(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?fl(Lc):Ic,n.setTexture2D(t||a,i)}function ml(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Bc,i)}function hl(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?fl(Rc):Vc,n.setTextureCube(t||a,i)}function gl(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||zc,i)}function _l(e){switch(e){case 5126:return Zc;case 35664:return Qc;case 35665:return $c;case 35666:return el;case 35674:return tl;case 35675:return nl;case 35676:return rl;case 5124:case 35670:return il;case 35667:case 35671:return al;case 35668:case 35672:return ol;case 35669:case 35673:return sl;case 5125:return cl;case 36294:return ll;case 36295:return ul;case 36296:return dl;case 35678:case 36198:case 36298:case 36306:case 35682:return pl;case 35679:case 36299:case 36307:return ml;case 35680:case 36300:case 36308:case 36293:return hl;case 36289:case 36303:case 36311:case 36292:return gl}}function vl(e,t){e.uniform1fv(this.addr,t)}function yl(e,t){let n=qc(t,this.size,2);e.uniform2fv(this.addr,n)}function bl(e,t){let n=qc(t,this.size,3);e.uniform3fv(this.addr,n)}function xl(e,t){let n=qc(t,this.size,4);e.uniform4fv(this.addr,n)}function Sl(e,t){let n=qc(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Cl(e,t){let n=qc(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function wl(e,t){let n=qc(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Tl(e,t){e.uniform1iv(this.addr,t)}function El(e,t){e.uniform2iv(this.addr,t)}function Dl(e,t){e.uniform3iv(this.addr,t)}function Ol(e,t){e.uniform4iv(this.addr,t)}function kl(e,t){e.uniform1uiv(this.addr,t)}function Al(e,t){e.uniform2uiv(this.addr,t)}function jl(e,t){e.uniform3uiv(this.addr,t)}function Ml(e,t){e.uniform4uiv(this.addr,t)}function Nl(e,t,n){let r=this.cache,i=t.length,a=Xc(n,i);Jc(r,a)||(e.uniform1iv(this.addr,a),Yc(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?fl(Lc):Ic;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Pl(e,t,n){let r=this.cache,i=t.length,a=Xc(n,i);Jc(r,a)||(e.uniform1iv(this.addr,a),Yc(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Bc,a[e])}function Fl(e,t,n){let r=this.cache,i=t.length,a=Xc(n,i);Jc(r,a)||(e.uniform1iv(this.addr,a),Yc(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?fl(Rc):Vc;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Il(e,t,n){let r=this.cache,i=t.length,a=Xc(n,i);Jc(r,a)||(e.uniform1iv(this.addr,a),Yc(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||zc,a[e])}function Ll(e){switch(e){case 5126:return vl;case 35664:return yl;case 35665:return bl;case 35666:return xl;case 35674:return Sl;case 35675:return Cl;case 35676:return wl;case 5124:case 35670:return Tl;case 35667:case 35671:return El;case 35668:case 35672:return Dl;case 35669:case 35673:return Ol;case 5125:return kl;case 36294:return Al;case 36295:return jl;case 36296:return Ml;case 35678:case 36198:case 36298:case 36306:case 35682:return Nl;case 35679:case 36299:case 36307:return Pl;case 35680:case 36300:case 36308:case 36293:return Fl;case 36289:case 36303:case 36311:case 36292:return Il}}var Rl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=_l(t.type)}},zl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Ll(t.type)}},Bl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Vl=/(\w+)(\])?(\[|\.)?/g;function Hl(e,t){e.seq.push(t),e.map[t.id]=t}function Ul(e,t,n){let r=e.name,i=r.length;for(Vl.lastIndex=0;;){let a=Vl.exec(r),o=Vl.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Hl(n,l===void 0?new Rl(s,e,t):new zl(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Bl(s),Hl(n,e)),n=e}}}var Wl=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Ul(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Gl(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Kl=37297,ql=0;function Jl(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Yl=new Mt;function Xl(e){Lt._getMatrix(Yl,Lt.workingColorSpace,e);let t=`mat3( ${Yl.elements.map(e=>e.toFixed(4))} )`;switch(Lt.getTransfer(e)){case Re:return[t,`LinearTransferOETF`];case ze:return[t,`sRGBTransferOETF`];default:return Xe(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Zl(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Jl(e.getShaderSource(t),r)}return i}function Ql(e,t){let n=Xl(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var $l={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function eu(e,t){let n=$l[t];return n===void 0?(Xe(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var tu=new W;function nu(){return Lt.getLuminanceCoefficients(tu),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${tu.x.toFixed(4)}, ${tu.y.toFixed(4)}, ${tu.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function ru(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(ou).join(`
`)}function iu(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function au(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function ou(e){return e!==``}function su(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function cu(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var lu=/^[ \t]*#include +<([\w\d./]+)>/gm;function uu(e){return e.replace(lu,du)}function du(e,t){let n=ec[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return uu(n)}var fu=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function pu(e){return e.replace(fu,mu)}function mu(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function hu(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var gu={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function _u(e){return gu[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var vu={302:`ENVMAP_MODE_REFRACTION`};function yu(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:vu[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var bu={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function xu(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:bu[e.combine]||`ENVMAP_BLENDING_NONE`}function Su(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=_u(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=yu(n),d=xu(n),f=ru(n),p=iu(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(ou).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(ou).join(`
`),g.length>0&&(g+=`
`)):(h=[hu(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(ou).join(`
`),g=[hu(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:ec.tonemapping_pars_fragment,n.toneMapping===0?``:eu(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,ec.colorspace_pars_fragment,Ql(`linearToOutputTexel`,n.outputColorSpace),nu(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(ou).join(`
`)),o=uu(o),o=su(o,n),o=cu(o,n),s=uu(s),s=su(s,n),s=cu(s,n),o=pu(o),s=pu(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=Gl(i,i.VERTEX_SHADER,v),x=Gl(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=Zl(i,b,`vertex`),n=Zl(i,x,`fragment`);Ze(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):Xe(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new Wl(i,m),w=au(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,Kl)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=ql++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Cu=0,wu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Tu(e),t.set(e,n)),n}},Tu=class{constructor(e){this.id=Cu++,this.code=e,this.usedTimes=0}};function Eu(e){return e===1030||e===37490||e===36285}function Du(e,t,n,r,i,a){let o=new dn,s=new wu,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&Xe(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=tc[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,F=!!i.matcap,I=!!b,ee=I&&b.isPMREMTexture===!0,L=!!i.aoMap,te=!!i.lightMap,ne=!!i.bumpMap&&i.wireframe===!1,re=!!i.normalMap,ie=!!i.displacementMap,ae=!!i.emissiveMap,R=!!i.metalnessMap,z=!!i.roughnessMap,oe=i.anisotropy>0,se=i.clearcoat>0,ce=i.diffuseRoughness>0,le=i.dispersion>0,ue=i.retroreflectivity>0,de=i.iridescence>0,fe=i.sheen>0,pe=i.transmission>0,me=oe&&!!i.anisotropyMap,he=se&&!!i.clearcoatMap,ge=se&&!!i.clearcoatNormalMap,_e=se&&!!i.clearcoatRoughnessMap,ve=ce&&!!i.diffuseRoughnessMap,ye=de&&!!i.iridescenceMap,be=de&&!!i.iridescenceThicknessMap,xe=fe&&!!i.sheenColorMap,Se=fe&&!!i.sheenRoughnessMap,Ce=!!i.specularMap,we=!!i.specularColorMap,Te=!!i.specularIntensityMap,Ee=pe&&!!i.transmissionMap,De=pe&&!!i.thicknessMap,Oe=!!i.gradientMap,ke=!!i.alphaMap,B=i.alphaTest>0,Ae=!!i.alphaHash,je=!!i.extensions,Me=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Me=e.toneMapping);let V=ee?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Ne={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Lt.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:F,envMap:I,envMapMode:I&&b.mapping,envMapPMREM:ee,envMapMaxLod:ee?V.length-1:null,envMapSize:ee?V[0].width:null,aoMap:L,lightMap:te,bumpMap:ne,normalMap:re,displacementMap:ie,emissiveMap:ae,normalMapObjectSpace:re&&i.normalMapType===1,normalMapTangentSpace:re&&i.normalMapType===0,packedNormalMap:re&&i.normalMapType===0&&Eu(i.normalMap.format),metalnessMap:R,roughnessMap:z,anisotropy:oe,anisotropyMap:me,clearcoat:se,clearcoatMap:he,clearcoatNormalMap:ge,clearcoatRoughnessMap:_e,diffuseRoughness:ce,diffuseRoughnessMap:ve,dispersion:le,retroreflection:ue,iridescence:de,iridescenceMap:ye,iridescenceThicknessMap:be,sheen:fe,sheenColorMap:xe,sheenRoughnessMap:Se,specularMap:Ce,specularColorMap:we,specularIntensityMap:Te,transmission:pe,transmissionMap:Ee,thicknessMap:De,gradientMap:Oe,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:ke,alphaTest:B,alphaHash:Ae,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:L&&p(i.aoMap.channel),lightMapUv:te&&p(i.lightMap.channel),bumpMapUv:ne&&p(i.bumpMap.channel),normalMapUv:re&&p(i.normalMap.channel),displacementMapUv:ie&&p(i.displacementMap.channel),emissiveMapUv:ae&&p(i.emissiveMap.channel),metalnessMapUv:R&&p(i.metalnessMap.channel),roughnessMapUv:z&&p(i.roughnessMap.channel),anisotropyMapUv:me&&p(i.anisotropyMap.channel),clearcoatMapUv:he&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ge&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:_e&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ve&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:ye&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:be&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:xe&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Se&&p(i.sheenRoughnessMap.channel),specularMapUv:Ce&&p(i.specularMap.channel),specularColorMapUv:we&&p(i.specularColorMap.channel),specularIntensityMapUv:Te&&p(i.specularIntensityMap.channel),transmissionMapUv:Ee&&p(i.transmissionMap.channel),thicknessMapUv:De&&p(i.thicknessMap.channel),alphaMapUv:ke&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(re||oe),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(P||ke),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&re===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Me,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&Lt.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ae&&i.emissiveMap.isVideoTexture===!0&&Lt.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:je&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(je&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Ne.vertexUv1s=c.has(1),Ne.vertexUv2s=c.has(2),Ne.vertexUv3s=c.has(3),c.clear(),Ne}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=tc[t];n=Lo.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Su(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Ou(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function ku(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Au(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function ju(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||ku),r.length>1&&r.sort(t||Au),i.length>1&&i.sort(t||Au)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Mu(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new ju,e.set(t,[i])):n>=r.length?(i=new ju,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Nu(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new W,color:new Fn};break;case`SpotLight`:n={position:new W,direction:new W,color:new Fn,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new W,color:new Fn,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new W,skyColor:new Fn,groundColor:new Fn};break;case`RectAreaLight`:n={color:new Fn,position:new W,halfWidth:new W,halfHeight:new W}}return e[t.id]=n,n}}}function Pu(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Fu=0;function Iu(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Lu(e){let t=new Nu,n=Pu(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new W);let i=new W,a=new $t,o=new $t;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Iu);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=K.LTC_FLOAT_1,r.rectAreaLTC2=K.LTC_FLOAT_2):(r.rectAreaLTC1=K.LTC_HALF_1,r.rectAreaLTC2=K.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Fu++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Ru(e){let t=new Lu(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function zu(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Ru(e),t.set(n,[a])):r>=i.length?(a=new Ru(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var Bu=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Vu=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Hu=[new W(1,0,0),new W(-1,0,0),new W(0,1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1)],Uu=[new W(0,-1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1),new W(0,-1,0),new W(0,-1,0)],Wu=new $t,Gu=new W,Ku=new W;function qu(e,t,n){let r=new Ii,i=new U,o=new U,s=new Jt,l=new Uo,u=new Wo,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},m=new Bo({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new U},radius:{value:4}},vertexShader:Bu,fragmentShader:Vu}),h=m.clone();h.defines.HORIZONTAL_PASS=1;let y=new Ar;y.setAttribute(`position`,new gr(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new bi(y,m),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,n,l){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||t.length===0)return;this.type===2&&(Xe(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.state;m.setBlending(0),m.buffers.depth.getReversed()===!0?m.buffers.color.setClear(0,0,0,0):m.buffers.color.setClear(1,1,1,1),m.buffers.depth.setTest(!0),m.setScissorTest(!1);let h=S!==this.type;h&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let u=0,d=t.length;u<d;u++){let d=t[u],p=d.shadow;if(p===void 0){Xe(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;i.copy(p.mapSize);let y=p.getFrameExtents();i.multiply(y),o.copy(p.mapSize),(i.x>f||i.y>f)&&(i.x>f&&(o.x=Math.floor(f/y.x),i.x=o.x*y.x,p.mapSize.x=o.x),i.y>f&&(o.y=Math.floor(f/y.y),i.y=o.y*y.y,p.mapSize.y=o.y));let b=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=b,p.map===null||h===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){Xe(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new Xt(i.x,i.y,{format:j,type:v,minFilter:c,magFilter:c,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new ea(i.x,i.y,_),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=D,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=a,p.map.depthTexture.magFilter=a}else d.isPointLight?(p.map=new uc(i.x),p.map.depthTexture=new ta(i.x,g)):(p.map=new Xt(i.x,i.y),p.map.depthTexture=new ea(i.x,i.y,g)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=D,this.type===1?(p.map.depthTexture.compareFunction=b?518:515,p.map.depthTexture.minFilter=c,p.map.depthTexture.magFilter=c):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=a,p.map.depthTexture.magFilter=a);p.camera.updateProjectionMatrix()}p.map.isWebGLCubeRenderTarget!==!0&&(p.map.width!==i.x||p.map.height!==i.y)&&p.map.setSize(i.x,i.y);let x=p.map.isWebGLCubeRenderTarget?6:p.getViewportCount();d.isPointLight!==!0&&p.updateMatrices(d,l);let S=p.camera.layers.mask&0xfffffffe?p.camera.layers:l.layers;for(let t=0;t<x;t++){let i=p.getCamera(t);if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Gu.setFromMatrixPosition(d.matrixWorld),e.position.copy(Gu),Ku.copy(e.position),Ku.add(Hu[t]),e.up.copy(Uu[t]),e.lookAt(Ku),e.updateMatrixWorld(),n.makeTranslation(-Gu.x,-Gu.y,-Gu.z),Wu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(Wu,e.coordinateSystem,e.reversedDepth)}if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);s.set(o.x*n.x,o.y*n.y,o.x*n.z,o.y*n.w),m.viewport(s)}r=p.getFrustum(t),T(n,l,i,d,S,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,l),p.needsUpdate=!1}S=this.type,x.needsUpdate=!1,e.setRenderTarget(u,d,p)};function C(n,r){let a=t.update(b);m.defines.VSM_SAMPLES!==n.blurSamples&&(m.defines.VSM_SAMPLES=n.blurSamples,h.defines.VSM_SAMPLES=n.blurSamples,m.needsUpdate=!0,h.needsUpdate=!0),n.mapPass===null?n.mapPass=new Xt(i.x,i.y,{format:j,type:v}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),m.uniforms.shadow_pass.value=n.map.depthTexture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,m,b,null),h.uniforms.shadow_pass.value=n.mapPass.texture,h.uniforms.resolution.value.set(n.map.width,n.map.height),h.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,h,b,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:l,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,E)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function T(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=w(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)T(l[e],i,a,o,s,c)}function E(e){e.target.removeEventListener(`dispose`,E);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Ju(e,t){function n(){let t=!1,n=new Jt,r=null,i=new Jt(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?R(e.DEPTH_TEST):z(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=et[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?R(e.STENCIL_TEST):z(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new Fn(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,P=0,F=e.getParameter(e.VERSION);F.indexOf(`WebGL`)===-1?F.indexOf(`OpenGL ES`)!==-1&&(P=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),N=P>=2):(P=parseFloat(/^WebGL (\d)/.exec(F)[1]),N=P>=1);let I=null,ee={},L=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),ne=new Jt().fromArray(L),re=new Jt().fromArray(te);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ae={};ae[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),ae[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ae[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ae[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),R(e.DEPTH_TEST),o.setFunc(3),pe(!1),me(1),R(e.CULL_FACE),de(0);function R(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function z(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function oe(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function se(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function ce(t){return h!==t&&(e.useProgram(t),h=t,!0)}let le={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};le[103]=e.MIN,le[104]=e.MAX;let ue={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function de(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(z(e.BLEND),g=!1);else if(g===!1&&(R(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:Ze(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:Ze(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:Ze(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:Ze(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(le[n],le[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(ue[r],ue[i],ue[o],ue[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function fe(t,n){t.side===2?z(e.CULL_FACE):R(e.CULL_FACE);let r=t.side===1;n&&(r=!r),pe(r),t.blending===1&&t.transparent===!1?de(0):de(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ge(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?R(e.SAMPLE_ALPHA_TO_COVERAGE):z(e.SAMPLE_ALPHA_TO_COVERAGE)}function pe(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function me(t){t===0?z(e.CULL_FACE):(R(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function he(t){t!==k&&(N&&e.lineWidth(t),k=t)}function ge(t,n,r){t?(R(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):z(e.POLYGON_OFFSET_FILL)}function _e(t){t?R(e.SCISSOR_TEST):z(e.SCISSOR_TEST)}function ve(t){t===void 0&&(t=e.TEXTURE0+M-1),I!==t&&(e.activeTexture(t),I=t)}function ye(t,n,r){r===void 0&&(r=I===null?e.TEXTURE0+M-1:I);let i=ee[r];i===void 0&&(i={type:void 0,texture:void 0},ee[r]=i),(i.type!==t||i.texture!==n)&&(I!==r&&(e.activeTexture(r),I=r),e.bindTexture(t,n||ae[t]),i.type=t,i.texture=n)}function be(){let t=ee[I];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function xe(){try{e.compressedTexImage2D(...arguments)}catch(e){Ze(`WebGLState:`,e)}}function Se(){try{e.compressedTexImage3D(...arguments)}catch(e){Ze(`WebGLState:`,e)}}function Ce(){try{e.texSubImage2D(...arguments)}catch(e){Ze(`WebGLState:`,e)}}function we(){try{e.texSubImage3D(...arguments)}catch(e){Ze(`WebGLState:`,e)}}function Te(){try{e.compressedTexSubImage2D(...arguments)}catch(e){Ze(`WebGLState:`,e)}}function Ee(){try{e.compressedTexSubImage3D(...arguments)}catch(e){Ze(`WebGLState:`,e)}}function De(){try{e.texStorage2D(...arguments)}catch(e){Ze(`WebGLState:`,e)}}function Oe(){try{e.texStorage3D(...arguments)}catch(e){Ze(`WebGLState:`,e)}}function ke(){try{e.texImage2D(...arguments)}catch(e){Ze(`WebGLState:`,e)}}function B(){try{e.texImage3D(...arguments)}catch(e){Ze(`WebGLState:`,e)}}function Ae(t){return d[t]===void 0?e.getParameter(t):d[t]}function je(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Me(t){ne.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ne.copy(t))}function V(t){re.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),re.copy(t))}function Ne(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Pe(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Fe(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},I=null,ee={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new Fn(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ne.set(0,0,e.canvas.width,e.canvas.height),re.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:R,disable:z,bindFramebuffer:oe,drawBuffers:se,useProgram:ce,setBlending:de,setMaterial:fe,setFlipSided:pe,setCullFace:me,setLineWidth:he,setPolygonOffset:ge,setScissorTest:_e,activeTexture:ve,bindTexture:ye,unbindTexture:be,compressedTexImage2D:xe,compressedTexImage3D:Se,texImage2D:ke,texImage3D:B,pixelStorei:je,getParameter:Ae,updateUBOMapping:Ne,uniformBlockBinding:Pe,texStorage2D:De,texStorage3D:Oe,texSubImage2D:Ce,texSubImage3D:we,compressedTexSubImage2D:Te,compressedTexSubImage3D:Ee,scissor:Me,viewport:V,reset:Fe}}function Yu(e,t,d,f,p,m,h){let g=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,_=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),v=new U,y=new WeakMap,b=new Set,x,S=new WeakMap,C=new Set,w=new FinalizationRegistry(e=>C.delete(e)),T=!1;try{T=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function E(e,t){return T?new OffscreenCanvas(e,t):Ge(`canvas`)}function D(e,t,n){let r=1,i=Ee(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);x===void 0&&(x=E(n,a));let o=t?E(n,a):x;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),Xe(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&Xe(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function k(e){return e.generateMipmaps}function A(t){e.generateMipmap(t)}function j(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function M(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];Xe(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||Xe(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Re:Lt.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function N(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,Xe(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function P(e,t){return k(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function F(e){let t=new WeakRef(e);f.get(e).__ref=t,C.add(t),w.register(e,t,t)}function I(e){let t=f.get(e).__ref;t!==void 0&&(C.delete(t),w.unregister(t))}function ee(e){te(e.target)}function L(e){ne(e.target)}function te(e){e.removeEventListener(`dispose`,ee),I(e),re(e),e.isVideoTexture&&y.delete(e),e.isHTMLTexture&&b.delete(e)}function ne(e){e.removeEventListener(`dispose`,L),I(e),ae(e)}function re(e){let t=f.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=S.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&ie(e),Object.keys(r).length===0&&S.delete(n)}f.remove(e)}function ie(t){let n=f.get(t);e.deleteTexture(n.__webglTexture);let r=t.source,i=S.get(r);delete i[n.__cacheKey],h.memory.textures--}function ae(t){let n=f.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let r=t.depthTexture;if(r&&r.renderTarget===t&&te(r),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=f.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),h.memory.textures--),f.remove(i[t])}f.remove(t)}let R=0;function z(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function oe(t,n){let r=f.get(t);if(t.isVideoTexture&&we(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&r.__version!==t.version){let e=t.image;if(e===null)Xe(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)Xe(`WebGLRenderer: Texture marked for update but image is incomplete`);else{he(r,t,n);return}}else t.isExternalTexture&&(r.__webglTexture=t.sourceTexture?t.sourceTexture:null);d.bindTexture(e.TEXTURE_2D,r.__webglTexture,e.TEXTURE0+n)}function se(t,n){let r=f.get(t);t.version>0&&r.__version!==t.version?ge(r,t,n):d.bindTexture(e.TEXTURE_CUBE_MAP,r.__webglTexture,e.TEXTURE0+n)}let ce={[n]:e.REPEAT,[r]:e.CLAMP_TO_EDGE,[i]:e.MIRRORED_REPEAT},le={[a]:e.NEAREST,[o]:e.NEAREST_MIPMAP_NEAREST,[s]:e.NEAREST_MIPMAP_LINEAR,[c]:e.LINEAR,[l]:e.LINEAR_MIPMAP_NEAREST,[u]:e.LINEAR_MIPMAP_LINEAR},ue={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function de(n,r){if(r.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(r.magFilter===1006||r.magFilter===1007||r.magFilter===1005||r.magFilter===1008||r.minFilter===1006||r.minFilter===1007||r.minFilter===1005||r.minFilter===1008)&&Xe(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,ce[r.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ce[r.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ce[r.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,le[r.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,le[r.minFilter]),r.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ue[r.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(r.magFilter===1003||r.minFilter!==1005&&r.minFilter!==1008||r.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(r.anisotropy>1||f.get(r).__currentAnisotropy){let i=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(r.anisotropy,p.getMaxAnisotropy())),f.get(r).__currentAnisotropy=r.anisotropy}}}function fe(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,ee),F(n));let i=n.source,a=S.get(i);a===void 0&&(a={},S.set(i,a));let o=z(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},h.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&ie(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function pe(e,t,n){return Math.floor(Math.floor(e/n)/t)}function me(t,n,r,i){let a=t.updateRanges;if(a.length===0)d.texSubImage2D(e.TEXTURE_2D,0,0,0,n.width,n.height,r,i,n.data);else{a.sort((e,t)=>e.start-t.start);let o=0;for(let e=1;e<a.length;e++){let t=a[o],r=a[e],i=t.start+t.count,s=pe(r.start,n.width,4),c=pe(t.start,n.width,4);r.start<=i+1&&s===c&&pe(r.start+r.count-1,n.width,4)===s?t.count=Math.max(t.count,r.start+r.count-t.start):(++o,a[o]=r)}a.length=o+1;let s=d.getParameter(e.UNPACK_ROW_LENGTH),c=d.getParameter(e.UNPACK_SKIP_PIXELS),l=d.getParameter(e.UNPACK_SKIP_ROWS);d.pixelStorei(e.UNPACK_ROW_LENGTH,n.width);for(let t=0,o=a.length;t<o;t++){let o=a[t],s=Math.floor(o.start/4),c=Math.ceil(o.count/4),l=s%n.width,u=Math.floor(s/n.width),f=c;d.pixelStorei(e.UNPACK_SKIP_PIXELS,l),d.pixelStorei(e.UNPACK_SKIP_ROWS,u),d.texSubImage2D(e.TEXTURE_2D,0,l,u,f,1,r,i,n.data)}t.clearUpdateRanges(),d.pixelStorei(e.UNPACK_ROW_LENGTH,s),d.pixelStorei(e.UNPACK_SKIP_PIXELS,c),d.pixelStorei(e.UNPACK_SKIP_ROWS,l)}}function he(t,n,r){let i=e.TEXTURE_2D;(n.isDataArrayTexture||n.isCompressedArrayTexture)&&(i=e.TEXTURE_2D_ARRAY),n.isData3DTexture&&(i=e.TEXTURE_3D);let a=fe(t,n),o=n.source;d.bindTexture(i,t.__webglTexture,e.TEXTURE0+r);let s=f.get(o);if(o.version!==s.__version||a===!0){if(d.activeTexture(e.TEXTURE0+r),!(typeof ImageBitmap<`u`&&n.image instanceof ImageBitmap)){let t=Lt.getPrimaries(Lt.workingColorSpace),r=n.colorSpace===``?null:Lt.getPrimaries(n.colorSpace),i=n.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;d.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,n.flipY),d.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),d.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}d.pixelStorei(e.UNPACK_ALIGNMENT,n.unpackAlignment);let t=D(n.image,!1,p.maxTextureSize);t=Te(n,t);let c=m.convert(n.format,n.colorSpace),l=m.convert(n.type),u=M(n.internalFormat,c,l,n.normalized,n.colorSpace,n.isVideoTexture);de(i,n);let f,h=n.mipmaps,g=n.isVideoTexture!==!0,_=s.__version===void 0||a===!0,v=o.dataReady,y=P(n,t);if(n.isDepthTexture)u=N(n.format===O,n.type),_&&(g?d.texStorage2D(e.TEXTURE_2D,1,u,t.width,t.height):d.texImage2D(e.TEXTURE_2D,0,u,t.width,t.height,0,c,l,null));else if(n.isDataTexture){if(h.length>0){g&&_&&d.texStorage2D(e.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let t=0,n=h.length;t<n;t++)f=h[t],g?v&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,f.width,f.height,c,l,f.data):d.texImage2D(e.TEXTURE_2D,t,u,f.width,f.height,0,c,l,f.data);n.generateMipmaps=!1}else g?(_&&d.texStorage2D(e.TEXTURE_2D,y,u,t.width,t.height),v&&me(n,t,c,l)):d.texImage2D(e.TEXTURE_2D,0,u,t.width,t.height,0,c,l,t.data)}else if(n.isCompressedTexture){if(n.isCompressedArrayTexture){g&&_&&d.texStorage3D(e.TEXTURE_2D_ARRAY,y,u,h[0].width,h[0].height,t.depth);for(let r=0,i=h.length;r<i;r++)if(f=h[r],n.format!==1023){if(c!==null){if(g){if(v){if(n.layerUpdates.size>0){let t=Xs(f.width,f.height,n.format,n.type);for(let i of n.layerUpdates){let n=f.data.subarray(i*t/f.data.BYTES_PER_ELEMENT,(i+1)*t/f.data.BYTES_PER_ELEMENT);d.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,r,0,0,i,f.width,f.height,1,c,n)}}else d.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,r,0,0,0,f.width,f.height,t.depth,c,f.data)}}else d.compressedTexImage3D(e.TEXTURE_2D_ARRAY,r,u,f.width,f.height,t.depth,0,f.data,0,0)}else Xe(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else g?v&&d.texSubImage3D(e.TEXTURE_2D_ARRAY,r,0,0,0,f.width,f.height,t.depth,c,l,f.data):d.texImage3D(e.TEXTURE_2D_ARRAY,r,u,f.width,f.height,t.depth,0,c,l,f.data);n.layerUpdates.size>0&&n.clearLayerUpdates()}else{g&&_&&d.texStorage2D(e.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let t=0,r=h.length;t<r;t++)f=h[t],n.format===1023?g?v&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,f.width,f.height,c,l,f.data):d.texImage2D(e.TEXTURE_2D,t,u,f.width,f.height,0,c,l,f.data):c===null?Xe(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):g?v&&d.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,f.width,f.height,c,f.data):d.compressedTexImage2D(e.TEXTURE_2D,t,u,f.width,f.height,0,f.data)}}else if(n.isDataArrayTexture){if(g){if(_&&d.texStorage3D(e.TEXTURE_2D_ARRAY,y,u,t.width,t.height,t.depth),v){if(n.layerUpdates.size>0){let r=Xs(t.width,t.height,n.format,n.type);for(let i of n.layerUpdates){let n=t.data.subarray(i*r/t.data.BYTES_PER_ELEMENT,(i+1)*r/t.data.BYTES_PER_ELEMENT);d.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,t.width,t.height,1,c,l,n)}n.clearLayerUpdates()}else d.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,c,l,t.data)}}else d.texImage3D(e.TEXTURE_2D_ARRAY,0,u,t.width,t.height,t.depth,0,c,l,t.data)}else if(n.isData3DTexture)g?(_&&d.texStorage3D(e.TEXTURE_3D,y,u,t.width,t.height,t.depth),v&&d.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,c,l,t.data)):d.texImage3D(e.TEXTURE_3D,0,u,t.width,t.height,t.depth,0,c,l,t.data);else if(n.isFramebufferTexture){if(_){if(g)d.texStorage2D(e.TEXTURE_2D,y,u,t.width,t.height);else{let n=t.width,r=t.height;for(let t=0;t<y;t++)d.texImage2D(e.TEXTURE_2D,t,u,n,r,0,c,l,null),n>>=1,r>>=1}}}else if(n.isHTMLTexture){if(`texElementImage2D`in e){let r=e.canvas;if(r.hasAttribute(`layoutsubtree`)||r.setAttribute(`layoutsubtree`,`true`),t.parentNode!==r){r.appendChild(t),b.add(n),r.onpaint=e=>{let t=e.changedElements;for(let e of b)t.includes(e.image)&&(e.needsUpdate=!0)},r.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(h.length>0){if(g&&_){let t=Ee(h[0]);d.texStorage2D(e.TEXTURE_2D,y,u,t.width,t.height)}for(let t=0,n=h.length;t<n;t++)f=h[t],g?v&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,c,l,f):d.texImage2D(e.TEXTURE_2D,t,u,c,l,f);n.generateMipmaps=!1}else if(g){if(_){let n=Ee(t);d.texStorage2D(e.TEXTURE_2D,y,u,n.width,n.height)}v&&d.texSubImage2D(e.TEXTURE_2D,0,0,0,c,l,t)}else d.texImage2D(e.TEXTURE_2D,0,u,c,l,t);k(n)&&n.mipmapsAutoUpdate===!0&&A(i),s.__version=o.version,n.onUpdate&&n.onUpdate(n)}t.__version=n.version}function ge(t,n,r){if(n.image.length!==6)return;let i=fe(t,n),a=n.source;d.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+r);let o=f.get(a);if(a.version!==o.__version||i===!0){d.activeTexture(e.TEXTURE0+r);let t=Lt.getPrimaries(Lt.workingColorSpace),s=n.colorSpace===``?null:Lt.getPrimaries(n.colorSpace),c=n.colorSpace===``||t===s?e.NONE:e.BROWSER_DEFAULT_WEBGL;d.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,n.flipY),d.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),d.pixelStorei(e.UNPACK_ALIGNMENT,n.unpackAlignment),d.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,c);let l=n.isCompressedTexture||n.image[0].isCompressedTexture,u=n.image[0]&&n.image[0].isDataTexture,f=[];for(let e=0;e<6;e++)!l&&!u?f[e]=D(n.image[e],!0,p.maxCubemapSize):f[e]=u?n.image[e].image:n.image[e],f[e]=Te(n,f[e]);let h=f[0],g=m.convert(n.format,n.colorSpace),_=m.convert(n.type),v=M(n.internalFormat,g,_,n.normalized,n.colorSpace),y=n.isVideoTexture!==!0,b=o.__version===void 0||i===!0,x=a.dataReady,S=P(n,h);de(e.TEXTURE_CUBE_MAP,n);let C;if(n.isDepthTexture){if(v=N(n.format===O,n.type),b){if(y)d.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(l){y&&b&&d.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=f[t].mipmaps;for(let r=0;r<C.length;r++){let i=C[r];n.format===1023?y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?Xe(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&d.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):d.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(C=n.mipmaps,y&&b){C.length>0&&S++;let t=Ee(f[0]);d.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(u){y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,f[t].width,f[t].height,g,_,f[t].data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,f[t].width,f[t].height,0,g,_,f[t].data);for(let n=0;n<C.length;n++){let r=C[n].image[t].image;y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,0,0,r.width,r.height,g,_,r.data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,v,r.width,r.height,0,g,_,r.data)}}else{y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,f[t]):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,f[t]);for(let n=0;n<C.length;n++){let r=C[n];y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,0,0,g,_,r.image[t]):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,v,g,_,r.image[t])}}}k(n)&&n.mipmapsAutoUpdate===!0&&A(e.TEXTURE_CUBE_MAP),o.__version=a.version,n.onUpdate&&n.onUpdate(n)}t.__version=n.version}function _e(t,n,r,i,a,o){let s=m.convert(r.format,r.colorSpace),c=m.convert(r.type),l=M(r.internalFormat,s,c,r.normalized,r.colorSpace),u=f.get(n),p=f.get(r);if(p.__renderTarget=n,!u.__hasExternalTextures){let t=Math.max(1,n.width>>o),r=Math.max(1,n.height>>o);a===e.TEXTURE_3D||a===e.TEXTURE_2D_ARRAY?d.texImage3D(a,o,l,t,r,n.depth,0,s,c,null):d.texImage2D(a,o,l,t,r,0,s,c,null)}d.bindFramebuffer(e.FRAMEBUFFER,t),Ce(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,i,a,p.__webglTexture,0,Se(n)):(a===e.TEXTURE_2D||a>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&a<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,i,a,p.__webglTexture,o),d.bindFramebuffer(e.FRAMEBUFFER,null)}function ve(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=N(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Ce(n)?g.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Se(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Se(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],o=m.convert(a.format,a.colorSpace),s=m.convert(a.type),c=M(a.internalFormat,o,s,a.normalized,a.colorSpace);Ce(n)?g.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Se(n),c,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Se(n),c,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,c,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ye(t,n,r){let i=n.isWebGLCubeRenderTarget===!0;if(d.bindFramebuffer(e.FRAMEBUFFER,t),!(n.depthTexture&&n.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let a=f.get(n.depthTexture);a.__renderTarget=n;let o=i?n.depthTexture.image[0]:n.depthTexture.image;a.__webglTexture&&o.width===n.width&&o.height===n.height||(o.width=n.width,o.height=n.height,n.depthTexture.needsUpdate=!0),i?se(n.depthTexture,0):oe(n.depthTexture,0);let s=a.__webglTexture,c=Se(n),l=i?e.TEXTURE_CUBE_MAP_POSITIVE_X+r:e.TEXTURE_2D,u=n.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(n.depthTexture.format===1026)Ce(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,u,l,s,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,u,l,s,0);else if(n.depthTexture.format===1027)Ce(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,u,l,s,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,u,l,s,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function be(t){let n=f.get(t),r=t.isWebGLCubeRenderTarget===!0;if(n.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(n.__depthDisposeCallback&&n.__depthDisposeCallback(),e){let t=()=>{delete n.__boundDepthTexture,delete n.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),n.__depthDisposeCallback=t}n.__boundDepthTexture=e}if(t.depthTexture&&!n.__autoAllocateDepthBuffer){if(r)for(let e=0;e<6;e++)ye(n.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ye(n.__webglFramebuffer[0],t,0):ye(n.__webglFramebuffer,t,0)}else if(r){n.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer[r]),n.__webglDepthbuffer[r]===void 0)n.__webglDepthbuffer[r]=e.createRenderbuffer(),ve(n.__webglDepthbuffer[r],t,!1);else{let i=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=n.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,i,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer[0]):d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer),n.__webglDepthbuffer===void 0)n.__webglDepthbuffer=e.createRenderbuffer(),ve(n.__webglDepthbuffer,t,!1);else{let r=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,i=n.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,i),e.framebufferRenderbuffer(e.FRAMEBUFFER,r,e.RENDERBUFFER,i)}d.bindFramebuffer(e.FRAMEBUFFER,null)}let xe=[];function Se(e){return Math.min(p.maxSamples,e.samples)}function Ce(e){let n=f.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function we(e){let t=h.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}function Te(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Lt.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&Xe(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):Ze(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ee(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(v.width=e.naturalWidth||e.width,v.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(v.width=e.displayWidth,v.height=e.displayHeight):(v.width=e.width,v.height=e.height),v}this.allocateTextureUnit=function(){let e=R;return e>=p.maxTextures&&Xe(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+p.maxTextures),R+=1,e},this.resetTextureUnits=function(){R=0},this.getTextureUnits=function(){return R},this.setTextureUnits=function(e){R=e},this.setTexture2D=oe,this.setTexture2DArray=function(t,n){let r=f.get(t);t.isRenderTargetTexture===!1&&t.version>0&&r.__version!==t.version?he(r,t,n):(t.isExternalTexture&&(r.__webglTexture=t.sourceTexture?t.sourceTexture:null),d.bindTexture(e.TEXTURE_2D_ARRAY,r.__webglTexture,e.TEXTURE0+n))},this.setTexture3D=function(t,n){let r=f.get(t);t.isRenderTargetTexture===!1&&t.version>0&&r.__version!==t.version?he(r,t,n):d.bindTexture(e.TEXTURE_3D,r.__webglTexture,e.TEXTURE0+n)},this.setTextureCube=se,this.rebindTextures=function(t,n,r){let i=f.get(t);n!==void 0&&_e(i.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),r!==void 0&&be(t)},this.setupRenderTarget=function(t){let n=t.texture,r=f.get(t),i=f.get(n);t.addEventListener(`dispose`,L),F(t);let a=t.textures,o=t.isWebGLCubeRenderTarget===!0,s=a.length>1;if(s||(i.__webglTexture===void 0&&(i.__webglTexture=e.createTexture()),i.__version=n.version,h.memory.textures++),o){r.__webglFramebuffer=[];for(let t=0;t<6;t++)if(n.mipmaps.length>0){r.__webglFramebuffer[t]=[];for(let i=0;i<n.mipmaps.length;i++)r.__webglFramebuffer[t][i]=e.createFramebuffer()}else r.__webglFramebuffer[t]=e.createFramebuffer()}else{if(n.mipmaps.length>0){r.__webglFramebuffer=[];for(let t=0;t<n.mipmaps.length;t++)r.__webglFramebuffer[t]=e.createFramebuffer()}else r.__webglFramebuffer=e.createFramebuffer();if(s)for(let t=0,n=a.length;t<n;t++){let n=f.get(a[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),h.memory.textures++)}if(t.samples>0&&Ce(t)===!1){r.__webglMultisampledFramebuffer=e.createFramebuffer(),r.__webglColorRenderbuffer=[],d.bindFramebuffer(e.FRAMEBUFFER,r.__webglMultisampledFramebuffer);for(let n=0;n<a.length;n++){let i=a[n];r.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,r.__webglColorRenderbuffer[n]);let o=m.convert(i.format,i.colorSpace),s=m.convert(i.type),c=M(i.internalFormat,o,s,i.normalized,i.colorSpace,t.isXRRenderTarget===!0),l=Se(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,l,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,r.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(r.__webglDepthRenderbuffer=e.createRenderbuffer(),ve(r.__webglDepthRenderbuffer,t,!0)),d.bindFramebuffer(e.FRAMEBUFFER,null)}}if(o){d.bindTexture(e.TEXTURE_CUBE_MAP,i.__webglTexture),de(e.TEXTURE_CUBE_MAP,n);for(let i=0;i<6;i++)if(n.mipmaps.length>0)for(let a=0;a<n.mipmaps.length;a++)_e(r.__webglFramebuffer[i][a],t,n,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+i,a);else _e(r.__webglFramebuffer[i],t,n,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+i,0);k(n)?A(e.TEXTURE_CUBE_MAP):n.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,n.mipmaps.length-1),d.unbindTexture()}else if(s){for(let n=0,i=a.length;n<i;n++){let i=a[n],o=f.get(i),s=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(s=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),d.bindTexture(s,o.__webglTexture),de(s,i),_e(r.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0+n,s,0),k(i)&&A(s)}d.unbindTexture()}else{let a=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(a=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),d.bindTexture(a,i.__webglTexture),de(a,n),n.mipmaps.length>0)for(let i=0;i<n.mipmaps.length;i++)_e(r.__webglFramebuffer[i],t,n,e.COLOR_ATTACHMENT0,a,i);else _e(r.__webglFramebuffer,t,n,e.COLOR_ATTACHMENT0,a,0);k(n)?A(a):n.mipmaps.length>0&&e.texParameteri(a,e.TEXTURE_MAX_LEVEL,n.mipmaps.length-1),d.unbindTexture()}t.depthBuffer&&be(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(k(r)&&r.mipmapsAutoUpdate===!0){let t=j(e),n=f.get(r).__webglTexture;d.bindTexture(t,n),A(t),d.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(Ce(t)===!1){let n=t.textures,r=t.width,i=t.height,a=e.COLOR_BUFFER_BIT,o=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,s=f.get(t),c=n.length>1;if(c)for(let t=0;t<n.length;t++)d.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),d.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);d.bindFramebuffer(e.READ_FRAMEBUFFER,s.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglFramebuffer[0]):d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglFramebuffer);for(let l=0;l<n.length;l++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(a|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(a|=e.STENCIL_BUFFER_BIT)),c){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,s.__webglColorRenderbuffer[l]);let t=f.get(n[l]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,r,i,0,0,r,i,a,e.NEAREST),_===!0&&(xe.length=0,xe.push(e.COLOR_ATTACHMENT0+l),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&xe.push(o),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,xe))}if(d.bindFramebuffer(e.READ_FRAMEBUFFER,null),d.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),c)for(let t=0;t<n.length;t++){d.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,s.__webglColorRenderbuffer[t]);let r=f.get(n[t]).__webglTexture;d.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,r,0)}d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&_){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=be,this.setupFrameBufferTexture=_e,this.useMultisampledRTT=Ce,this.dispose=function(){for(let e of C){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?ne(t):te(t))}C.clear(),b.clear()}}function Xu(e,t){function n(n,r=``){let i,a=Lt.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Zu=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Qu=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,$u=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new na(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Bo({vertexShader:Zu,fragmentShader:Qu,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new bi(new Do(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ed=class extends tt{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,f=null,p=null,m=null,h=typeof XRWebGLBinding<`u`,_=new $u,v={},y=t.getContextAttributes(),b=null,S=null,C=[],w=[],T=new U,k=null,A=null,j=new ws;j.viewport=new Jt;let M=new ws;M.viewport=new Jt;let N=[j,M],P=new js,F=null,I=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new An,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new An,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new An,C[e]=t),t.getHandSpace()};function ee(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function L(){r.removeEventListener(`select`,ee),r.removeEventListener(`selectstart`,ee),r.removeEventListener(`selectend`,ee),r.removeEventListener(`squeeze`,ee),r.removeEventListener(`squeezestart`,ee),r.removeEventListener(`squeezeend`,ee),r.removeEventListener(`end`,L),r.removeEventListener(`inputsourceschange`,te);for(let e=0;e<C.length;e++){let t=w[e];t!==null&&(w[e]=null,C[e].disconnect(t))}F=null,I=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(b),p=null,f=null,u=null,r=null,S=null,R.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(T.width,T.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&Xe(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&Xe(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return u===null&&h&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(b=e.getRenderTarget(),r.addEventListener(`select`,ee),r.addEventListener(`selectstart`,ee),r.addEventListener(`selectend`,ee),r.addEventListener(`squeeze`,ee),r.addEventListener(`squeezestart`,ee),r.addEventListener(`squeezeend`,ee),r.addEventListener(`end`,L),r.addEventListener(`inputsourceschange`,te),y.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(T),h&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;y.depth&&(o=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=y.stencil?O:D,a=y.stencil?x:g);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),f=u.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new Xt(f.textureWidth,f.textureHeight,{format:E,type:d,depthTexture:new ea(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new Xt(p.framebufferWidth,p.framebufferHeight,{format:E,type:d,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),R.setContext(r),R.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function te(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}function ne(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),P.near=M.near=j.near=t,P.far=M.far=j.far=n,(F!==P.near||I!==P.far)&&(r.updateRenderState({depthNear:P.near,depthFar:P.far}),F=P.near,I=P.far),P.layers.mask=e.layers.mask|6,j.layers.mask=P.layers.mask&-5,M.layers.mask=P.layers.mask&-3;let i=e.parent,a=P.cameras;ne(P,i);for(let e=0;e<a.length;e++)ne(a[e],i);P.projectionMatrix.copy(j.projectionMatrix),P.projectionMatrixInverse.copy(j.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),re(e,P,i)};function re(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=at*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(P)},this.getCameraTexture=function(e){return v[e]};let ie=null;function ae(t,i){if(l=i.getViewerPose(c||a),m=i,l!==null){let t=l.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==P.cameras.length&&(P.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=u.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=N[n];o===void 0&&(o=new ws,o.layers.enable(n),o.viewport=new Jt,N[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(P.matrix.copy(o.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),i===!0&&P.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&h){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&h){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new na,v[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=w[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ie&&ie(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),m=null}let R=new Qs;R.setAnimationLoop(ae),this.setAnimationLoop=function(e){ie=e},this.dispose=function(){}}},td=new $t,nd=new Mt;nd.set(-1,0,0,0,1,0,0,0,1);function rd(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Io(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(td.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(nd),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function id(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?Xe(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):Xe(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var ad=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),od=null;function sd(){return od===null&&(od=new Ci(ad,16,16,j,v),od.name=`DFG_LUT`,od.minFilter=c,od.magFilter=c,od.wrapS=r,od.wrapT=r,od.generateMipmaps=!1,od.needsUpdate=!0),od}var cd=class{constructor(e={}){let{canvas:t=Ke(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:p=!1,outputBufferType:h=d}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);_=n.getContextAttributes().alpha}else _=a;let S=h,C=new Set([N,M,A]),w=new Set([d,g,m,x,y,b]),T=new Uint32Array(4),E=new Int32Array(4),D={textures:[],min:[],max:[],resolution:[]},O=null,k=null,j=[],P=[],F=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let I=this,ee=!1,L=null,te=null,ne=null,re=null;this._outputColorSpace=Ie;let ie=0,ae=0,R=null,z=-1,oe=null,se=new Jt,ce=new Jt,le=null,ue=new Fn(0),de=0,fe=t.width,pe=t.height,me=1,he=null,ge=null,_e=new Jt(0,0,fe,pe),ve=new Jt(0,0,fe,pe),ye=!1,be=new Ii,xe=new Ri,Se=!1,Ce=!1,we=new $t,Te=new W,Ee=new Jt,De={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Oe=!1;function ke(){return R===null?me:1}let B=n;function Ae(e,n){return t.getContext(e,n)}let je,Me,V,Ne,Pe,Fe,Le,Re,ze,Be,Ve,Ue,We,Ge,qe,Ye,Qe,et,tt,nt,rt,it,at;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:f};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,st,!1),t.addEventListener(`webglcontextrestored`,ct,!1),t.addEventListener(`webglcontextcreationerror`,lt,!1),B===null){let t=`webgl2`;if(B=Ae(t,e),B===null)throw Ae(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ot()}catch(e){throw t.removeEventListener(`webglcontextlost`,st,!1),t.removeEventListener(`webglcontextrestored`,ct,!1),t.removeEventListener(`webglcontextcreationerror`,lt,!1),Ze(`WebGLRenderer: `+e.message),e}function ot(){je=new Oc(B),je.init(),rt=new Xu(B,je),Me=new cc(B,je,e,rt),V=new Ju(B,je),Me.reversedDepthBuffer&&p&&V.buffers.depth.setReversed(!0),te=B.createFramebuffer(),ne=B.createFramebuffer(),re=B.createFramebuffer(),Ne=new jc(B),Pe=new Ou,Fe=new Yu(B,je,V,Pe,Me,rt,Ne),Le=new Dc(I),Re=new $s(B),it=new oc(B,Re),ze=new kc(B,Re,Ne,it),Be=new Nc(B,ze,Re,it,Ne),et=new Mc(B,Me,Fe),qe=new lc(Pe),Ve=new Du(I,Le,je,Me,it,qe),Ue=new rd(I,Pe),We=new Mu,Ge=new zu(je),Qe=new ac(I,Le,V,Be,_,s),Ye=new qu(I,Be,Me),at=new id(B,Ne,Me,V),tt=new sc(B,je,Ne),nt=new Ac(B,je,Ne),Ne.programs=Ve.programs,I.capabilities=Me,I.extensions=je,I.properties=Pe,I.renderLists=We,I.shadowMap=Ye,I.state=V,I.info=Ne}S!==1009&&(F=new Fc(S,t.width,t.height,o,r,i));let H=new ed(I,B);this.xr=H,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let e=je.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=je.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return me},this.setPixelRatio=function(e){e!==void 0&&(me=e,this.setSize(fe,pe,!1))},this.getSize=function(e){return e.set(fe,pe)},this.setSize=function(e,n,r=!0){H.isPresenting?Xe(`WebGLRenderer: Can't change size while VR device is presenting.`):(fe=e,pe=n,t.width=Math.floor(e*me),t.height=Math.floor(n*me),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),F!==null&&F.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(fe*me,pe*me).floor()},this.setDrawingBufferSize=function(e,n,r){fe=e,pe=n,me=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(S===1009)Ze(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){Xe(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}F.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(se)},this.getViewport=function(e){return e.copy(_e)},this.setViewport=function(e,t,n,r){e.isVector4?_e.set(e.x,e.y,e.z,e.w):_e.set(e,t,n,r),V.viewport(se.copy(_e).multiplyScalar(ke()).round())},this.getScissor=function(e){return e.copy(ve)},this.setScissor=function(e,t,n,r){e.isVector4?ve.set(e.x,e.y,e.z,e.w):ve.set(e,t,n,r),V.scissor(ce.copy(ve).multiplyScalar(ke()).round())},this.getScissorTest=function(){return ye},this.setScissorTest=function(e){V.setScissorTest(ye=e)},this.setOpaqueSort=function(e){he=e},this.setTransparentSort=function(e){ge=e},this.getClearColor=function(e){return e.copy(Qe.getClearColor())},this.setClearColor=function(){Qe.setClearColor(...arguments)},this.getClearAlpha=function(){return Qe.getClearAlpha()},this.setClearAlpha=function(){Qe.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(R!==null){let t=R.texture.format;e=C.has(t)}if(e){let e=R.texture.type,t=w.has(e),n=Qe.getClearColor(),r=Qe.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(T[0]=i,T[1]=a,T[2]=o,T[3]=r,B.clearBufferuiv(B.COLOR,0,T)):(E[0]=i,E[1]=a,E[2]=o,E[3]=r,B.clearBufferiv(B.COLOR,0,E))}else r|=B.COLOR_BUFFER_BIT}t&&(r|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&B.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),L=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,st,!1),t.removeEventListener(`webglcontextrestored`,ct,!1),t.removeEventListener(`webglcontextcreationerror`,lt,!1),Qe.dispose(),We.dispose(),Ge.dispose(),Fe.dispose(),Pe.dispose(),Le.dispose(),Be.dispose(),ze.dispose(),it.dispose(),at.dispose(),Ve.dispose(),H.dispose(),H.removeEventListener(`sessionstart`,gt),H.removeEventListener(`sessionend`,_t),vt.stop()};function st(e){e.preventDefault(),Je(`WebGLRenderer: Context Lost.`),ee=!0}function ct(){Je(`WebGLRenderer: Context Restored.`),ee=!1;let e=Ne.autoReset,t=Ye.enabled,n=Ye.autoUpdate,r=Ye.needsUpdate,i=Ye.type;ot(),Ne.autoReset=e,Ye.enabled=t,Ye.autoUpdate=n,Ye.needsUpdate=r,Ye.type=i}function lt(e){Ze(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ut(e){let t=e.target;t.removeEventListener(`dispose`,ut),dt(t)}function dt(e){ft(e),Pe.remove(e)}function ft(e){let t=Pe.get(e).programs;t!==void 0&&(t.forEach(function(e){Ve.releaseProgram(e)}),e.isShaderMaterial&&Ve.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=De);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=U(e,t,n,r,i);V.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=ze.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;it.setup(i,r,s,n,c);let h,g=tt;if(c!==null&&(h=Re.get(c),g=nt,g.setIndex(h)),i.isMesh)r.wireframe===!0?(V.setLineWidth(r.wireframeLinewidth*ke()),g.setMode(B.LINES)):g.setMode(B.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),V.setLineWidth(e*ke()),i.isLineSegments?g.setMode(B.LINES):i.isLineLoop?g.setMode(B.LINE_LOOP):g.setMode(B.LINE_STRIP)}else i.isPoints?g.setMode(B.POINTS):i.isSprite&&g.setMode(B.TRIANGLES);if(i.isBatchedMesh){if(je.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Re.get(c).bytesPerElement:1,o=Pe.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(B,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function pt(e,t,n,r){L!==null&&e.isNodeMaterial&&L.setObject(r,e),Se===!0&&qe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Tt(e,t,r),e.side=0,e.needsUpdate=!0,Tt(e,t,r),e.side=2):Tt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),L!==null&&L.renderStart(e,t,n),k=Ge.get(n),k.init(t),P.push(k),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),k.setupLights(),L!==null&&L.updateLights(k.state.lightsArray),Ce=this.localClippingEnabled,Se=qe.init(this.clippingPlanes,Ce),Se===!0&&qe.setGlobalState(this.clippingPlanes,t),L!==null&&Ye.render(k.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];pt(o,n,t,e),r.add(o)}else pt(i,n,t,e),r.add(i)}}),k=P.pop(),L!==null&&L.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=Pe.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}je.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let mt=null;function ht(e){mt&&mt(e)}function gt(){vt.stop()}function _t(){vt.start()}let vt=new Qs;vt.setAnimationLoop(ht),typeof self<`u`&&vt.setContext(self),this.setAnimationLoop=function(e){mt=e,H.setAnimationLoop(e),e===null?vt.stop():vt.start()},H.addEventListener(`sessionstart`,gt),H.addEventListener(`sessionend`,_t),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){Ze(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ee===!0)return;L!==null&&L.renderStart(e,t);let n=H.enabled===!0&&H.isPresenting===!0,r=F!==null&&(R===null||n)&&F.begin(I,R);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),H.enabled===!0&&H.isPresenting===!0&&(F===null||F.isCompositing()===!1)&&(H.cameraAutoUpdate===!0&&H.updateCamera(t),t=H.getCamera()),e.isScene===!0&&e.onBeforeRender(I,e,t,R),k=Ge.get(e,P.length),k.init(t),k.state.textureUnits=Fe.getTextureUnits(),P.push(k),we.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?xe.setFromArrayCamera(t):be.setFromProjectionMatrix(we,He,t.reversedDepth),Ce=this.localClippingEnabled,Se=qe.init(this.clippingPlanes,Ce),O=We.get(e,j.length),O.init(),j.push(O),this.info.render.frame++,H.enabled===!0&&H.isPresenting===!0){let e=I.xr.getDepthSensingMesh();e!==null&&yt(e,t,-1/0,I.sortObjects)}yt(e,t,0,I.sortObjects),O.finish(),L!==null&&L.updateLights(k.state.lightsArray),I.sortObjects===!0&&O.sort(he,ge),Oe=H.enabled===!1||H.isPresenting===!1||H.hasDepthSensing()===!1,Oe&&Qe.addToRenderList(O,e),this.info.autoReset===!0&&this.info.reset(),Se===!0&&qe.beginShadows();let i=k.state.shadowsArray;if(Ye.render(i,e,t),Se===!0&&qe.endShadows(),(r&&F.hasRenderPass())===!1){let n=O.opaque,r=O.transmissive;if(k.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)xt(n,r,e,i[t]);Oe&&Qe.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];bt(O,e,n,n.viewport)}}else r.length>0&&xt(n,r,e,t),Oe&&Qe.render(e),bt(O,e,t)}R!==null&&ae===0&&(Fe.updateMultisampleRenderTarget(R),Fe.updateRenderTargetMipmap(R)),r&&F.end(I),e.isScene===!0&&e.onAfterRender(I,e,t),it.resetDefaultState(),z=-1,oe=null,P.pop(),P.length>0?(k=P[P.length-1],Fe.setTextureUnits(k.state.textureUnits),Se===!0&&qe.setGlobalState(I.clippingPlanes,k.state.camera)):k=null,j.pop(),O=j.length>0?j[j.length-1]:null,L!==null&&L.renderEnd()};function yt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)k.pushLight(e),e.castShadow&&k.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?xe:be;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&Ee.setFromMatrixPosition(e.matrixWorld).applyMatrix4(we);let i=Be.update(e),a=e.material;a.visible&&O.push(e,i,a,n,Ee.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?xe:be;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Be.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Ee.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Ee.copy(e.boundingSphere.center)),Ee.applyMatrix4(e.matrixWorld).applyMatrix4(we)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&O.push(e,i,c,n,Ee.z,s,t)}}else a.visible&&O.push(e,i,a,n,Ee.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)yt(i[e],t,n,r)}function bt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;k.setupLightsView(n),Se===!0&&qe.setGlobalState(I.clippingPlanes,n),r&&V.viewport(se.copy(r)),i.length>0&&St(i,t,n),a.length>0&&St(a,t,n),o.length>0&&St(o,t,n),V.buffers.depth.setTest(!0),V.buffers.depth.setMask(!0),V.buffers.color.setMask(!0),V.setPolygonOffset(!1)}function xt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(k.state.transmissionRenderTarget[r.id]===void 0){let e=je.has(`EXT_color_buffer_half_float`)||je.has(`EXT_color_buffer_float`);k.state.transmissionRenderTarget[r.id]=new Xt(1,1,{generateMipmaps:!0,type:e?v:d,minFilter:u,samples:Math.max(4,Me.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Lt.workingColorSpace})}let a=k.state.transmissionRenderTarget[r.id],o=r.viewport||se;a.setSize(o.z*I.transmissionResolutionScale,o.w*I.transmissionResolutionScale);let s=I.getRenderTarget(),c=I.getActiveCubeFace(),l=I.getActiveMipmapLevel();I.setRenderTarget(a),I.getClearColor(ue),de=I.getClearAlpha(),de<1&&I.setClearColor(0xffffff,.5),I.clear(),Oe&&Qe.render(n);let f=I.toneMapping;I.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),k.setupLightsView(r),Se===!0&&qe.setGlobalState(I.clippingPlanes,r),St(e,n,r),Fe.updateMultisampleRenderTarget(a),Fe.updateRenderTargetMipmap(a),je.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Ct(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Fe.updateMultisampleRenderTarget(a),Fe.updateRenderTargetMipmap(a))}I.setRenderTarget(s,c,l),I.setClearColor(ue,de),p!==void 0&&(r.viewport=p),I.toneMapping=f}function St(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Ct(o,t,n,s,l,c)}}function Ct(e,t,n,r,i,a){L!==null&&i.isNodeMaterial&&L.setObject(e,i),e.onBeforeRender(I,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(I,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,I.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,I.renderBufferDirect(n,t,r,i,e,a),i.side=2):I.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(I,t,n,r,i,a)}function wt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Tt(e,t,n){t.isScene!==!0&&(t=De);let r=Pe.get(e),i=k.state.lights,a=k.state.shadowsArray,o=i.state.version,s=Ve.getParameters(e,i.state,a,t,n,k.state.lightProbeGridArray),c=Ve.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Le.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ut),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Ot(e,s),d}else s.uniforms=Ve.getUniforms(e),L!==null&&e.isNodeMaterial&&L.build(e,n,s),e.onBeforeCompile(s,I),d=Ve.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=qe.uniform),Ot(e,s),r.needsLights=At(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=wt(k.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Et(e,t,n,r,i){let a=Pe.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Tt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function Dt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Wl.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Ot(e,t){let n=Pe.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function U(e,t,n,r,i){t.isScene!==!0&&(t=De),Fe.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=R===null?I.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:Lt.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Le.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(h=I.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=Pe.get(r),y=k.state.lights;if(Se===!0&&(Ce===!0||e!==oe)){let t=e===oe&&r.id===z;qe.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==qe.numPlanes||v.numIntersection!==qe.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===wt(k.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?Et(r,t,i,s,h):Tt(r,t,i),L&&r.isNodeMaterial&&L.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),O=v.uniforms;if(V.useProgram(S.program)&&(C=!0,w=!0,T=!0),r.id!==z&&(z=r.id,w=!0),C||oe!==e){V.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(B,`projectionMatrix`,e.projectionMatrix),E.setValue(B,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(B,Te.setFromMatrixPosition(e.matrixWorld)),Me.logarithmicDepthBuffer&&E.setValue(B,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(B,`isOrthographic`,e.isOrthographicCamera===!0),oe!==e&&(oe=e,w=!0,T=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(B,`sunShadowMap`,y.state.sunShadowMap,Fe),y.state.directionalShadowMap.length>0&&E.setValue(B,`directionalShadowMap`,y.state.directionalShadowMap,Fe),y.state.spotShadowMap.length>0&&E.setValue(B,`spotShadowMap`,y.state.spotShadowMap,Fe),y.state.pointShadowMap.length>0&&E.setValue(B,`pointShadowMap`,y.state.pointShadowMap,Fe)),i.isSkinnedMesh){E.setOptional(B,i,`bindMatrix`),E.setOptional(B,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(B,`boneTexture`,e.boneTexture,Fe))}i.isBatchedMesh&&(E.setOptional(B,i,`batchingTexture`),E.setValue(B,`batchingTexture`,i._matricesTexture,Fe),E.setOptional(B,i,`batchingIdTexture`),E.setValue(B,`batchingIdTexture`,i._indirectTexture,Fe),E.setOptional(B,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(B,`batchingColorTexture`,i._colorsTexture,Fe));let A=n.morphAttributes;if((A.position!==void 0||A.normal!==void 0||A.color!==void 0)&&et.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(B,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(O.envMapIntensity.value=t.environmentIntensity),O.dfgLUT!==void 0&&(O.dfgLUT.value=sd()),w){if(E.setValue(B,`toneMappingExposure`,I.toneMappingExposure),v.needsLights&&kt(O,T),a&&r.fog===!0&&Ue.refreshFogUniforms(O,a),Ue.refreshMaterialUniforms(O,r,me,pe,k.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=D,t=0;for(let n of k.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;O.probesSH.value=e.textures,O.probesMin.value=e.min,O.probesMax.value=e.max,O.probesResolution.value=e.resolution}Wl.upload(B,Dt(v),O,Fe)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Wl.upload(B,Dt(v),O,Fe),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(B,`center`,i.center),E.setValue(B,`modelViewMatrix`,i.modelViewMatrix),E.setValue(B,`normalMatrix`,i.normalMatrix),E.setValue(B,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];at.update(n,S),at.bind(n,S)}}return S}function kt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function At(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return ie},this.getActiveMipmapLevel=function(){return ae},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(e,t,n){let r=Pe.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),Pe.get(e.texture).__webglTexture=t,Pe.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=Pe.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){R=e,ie=t,ae=n;let r=null,i=!1,a=!1;if(e){let o=Pe.get(e);if(o.__useDefaultFramebuffer!==void 0){V.bindFramebuffer(B.FRAMEBUFFER,o.__webglFramebuffer),se.copy(e.viewport),ce.copy(e.scissor),le=e.scissorTest,V.viewport(se),V.scissor(ce),V.setScissorTest(le),z=-1;return}if(o.__webglFramebuffer===void 0)Fe.setupRenderTarget(e);else if(o.__hasExternalTextures)Fe.rebindTextures(e,Pe.get(e.texture).__webglTexture,Pe.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&Pe.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Fe.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=Pe.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Fe.useMultisampledRTT(e)===!1?Pe.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,se.copy(e.viewport),ce.copy(e.scissor),le=e.scissorTest}else se.copy(_e).multiplyScalar(me).floor(),ce.copy(ve).multiplyScalar(me).floor(),le=ye;if(n!==0&&(r=te),V.bindFramebuffer(B.FRAMEBUFFER,r)&&V.drawBuffers(e,r),V.viewport(se),V.scissor(ce),V.setScissorTest(le),i){let r=Pe.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=Pe.get(e.textures[t]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=Pe.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,t.__webglTexture,n)}z=-1};function jt(e){let t=Pe.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Me.textureFormatReadable(e.format),t.__typeReadable=Me.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){Ze(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=Pe.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){V.bindFramebuffer(B.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s);let u=jt(o);if(u.__formatReadable===!1){Ze(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){Ze(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&B.readPixels(t,n,r,i,rt.convert(c),rt.convert(l),a)}finally{let e=R===null?null:Pe.get(R).__webglFramebuffer;V.bindFramebuffer(B.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=Pe.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){V.bindFramebuffer(B.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s);let d=jt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,f),B.bufferData(B.PIXEL_PACK_BUFFER,a.byteLength,B.STREAM_READ),B.readPixels(t,n,r,i,rt.convert(l),rt.convert(u),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null);let p=R===null?null:Pe.get(R).__webglFramebuffer;V.bindFramebuffer(B.FRAMEBUFFER,p);let m=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await $e(B,m,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,f),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,a),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(f),B.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Fe.setTexture2D(e,0),B.copyTexSubImage2D(B.TEXTURE_2D,n,0,0,o,s,i,a),V.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=rt.convert(t.format),_=rt.convert(t.type),v;t.isData3DTexture?(Fe.setTexture3D(t,0),v=B.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Fe.setTexture2DArray(t,0),v=B.TEXTURE_2D_ARRAY):(Fe.setTexture2D(t,0),v=B.TEXTURE_2D),V.activeTexture(B.TEXTURE0),V.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,t.flipY),V.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),V.pixelStorei(B.UNPACK_ALIGNMENT,t.unpackAlignment);let y=V.getParameter(B.UNPACK_ROW_LENGTH),b=V.getParameter(B.UNPACK_IMAGE_HEIGHT),x=V.getParameter(B.UNPACK_SKIP_PIXELS),S=V.getParameter(B.UNPACK_SKIP_ROWS),C=V.getParameter(B.UNPACK_SKIP_IMAGES);V.pixelStorei(B.UNPACK_ROW_LENGTH,h.width),V.pixelStorei(B.UNPACK_IMAGE_HEIGHT,h.height),V.pixelStorei(B.UNPACK_SKIP_PIXELS,l),V.pixelStorei(B.UNPACK_SKIP_ROWS,u),V.pixelStorei(B.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=Pe.get(e),r=Pe.get(t),h=Pe.get(n.__renderTarget),g=Pe.get(r.__renderTarget);V.bindFramebuffer(B.READ_FRAMEBUFFER,h.__webglFramebuffer),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Pe.get(e).__webglTexture,i,d+n),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Pe.get(t).__webglTexture,a,m+n)),B.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,B.DEPTH_BUFFER_BIT,B.NEAREST);V.bindFramebuffer(B.READ_FRAMEBUFFER,null),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||Pe.has(e)){let n=Pe.get(e),r=Pe.get(t);V.bindFramebuffer(B.READ_FRAMEBUFFER,ne),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,re);for(let e=0;e<c;e++)w?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,n.__webglTexture,i),T?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,r.__webglTexture,a),i===0?T?B.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):B.copyTexSubImage2D(v,a,f,p,l,u,o,s):B.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,B.COLOR_BUFFER_BIT,B.NEAREST);V.bindFramebuffer(B.READ_FRAMEBUFFER,null),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?B.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h);V.pixelStorei(B.UNPACK_ROW_LENGTH,y),V.pixelStorei(B.UNPACK_IMAGE_HEIGHT,b),V.pixelStorei(B.UNPACK_SKIP_PIXELS,x),V.pixelStorei(B.UNPACK_SKIP_ROWS,S),V.pixelStorei(B.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&B.generateMipmap(v),V.unbindTexture()},this.initRenderTarget=function(e){Pe.get(e).__webglFramebuffer===void 0&&Fe.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Fe.setTextureCube(e,0):e.isData3DTexture?Fe.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Fe.setTexture2DArray(e,0):Fe.setTexture2D(e,0),V.unbindTexture()},this.resetState=function(){ie=0,ae=0,R=null,V.reset(),it.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return He}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Lt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Lt._getUnpackColorSpace()}},ld={type:`change`},ud={type:`start`},dd={type:`end`},fd=new si,pd=new Rr,md=Math.cos(70*Ot.DEG2RAD),hd=new W,gd=2*Math.PI,_d={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},vd=1e-6,yd=class extends Ys{constructor(n,r=null){super(n,r),this.state=_d.NONE,this.target=new W,this.cursor=new W,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:`ArrowLeft`,UP:`ArrowUp`,RIGHT:`ArrowRight`,BOTTOM:`ArrowDown`},this.mouseButtons={LEFT:e.ROTATE,MIDDLE:e.DOLLY,RIGHT:e.PAN},this.touches={ONE:t.ROTATE,TWO:t.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle=`auto`,this._domElementKeyEvents=null,this._lastPosition=new W,this._lastQuaternion=new kt,this._lastTargetPosition=new W,this._quat=new kt().setFromUnitVectors(n.up,new W(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Js,this._sphericalDelta=new Js,this._scale=1,this._panOffset=new W,this._rotateStart=new U,this._rotateEnd=new U,this._rotateDelta=new U,this._panStart=new U,this._panEnd=new U,this._panDelta=new U,this._dollyStart=new U,this._dollyEnd=new U,this._dollyDelta=new U,this._dollyDirection=new W,this._mouse=new U,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=xd.bind(this),this._onPointerDown=bd.bind(this),this._onPointerUp=Sd.bind(this),this._onContextMenu=kd.bind(this),this._onMouseWheel=Td.bind(this),this._onKeyDown=Ed.bind(this),this._onTouchStart=Dd.bind(this),this._onTouchMove=Od.bind(this),this._onMouseDown=Cd.bind(this),this._onMouseMove=wd.bind(this),this._interceptControlDown=Ad.bind(this),this._interceptControlUp=jd.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e===`grab`?this.domElement.style.cursor=`grab`:this.domElement.style.cursor=`auto`}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener(`pointerdown`,this._onPointerDown),this.domElement.addEventListener(`pointercancel`,this._onPointerUp),this.domElement.addEventListener(`contextmenu`,this._onContextMenu),this.domElement.addEventListener(`wheel`,this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener(`keydown`,this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction=`none`}disconnect(){this.state=_d.NONE,this.domElement.removeEventListener(`pointerdown`,this._onPointerDown),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.domElement.removeEventListener(`pointercancel`,this._onPointerUp),this.domElement.removeEventListener(`wheel`,this._onMouseWheel),this.domElement.removeEventListener(`contextmenu`,this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener(`keydown`,this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener(`keyup`,this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction=``,this.domElement.style.cursor=`auto`}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(ld),this.update(),this.state=_d.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;hd.copy(t).sub(this.target),hd.applyQuaternion(this._quat),this._spherical.setFromVector3(hd),this.autoRotate&&this.state===_d.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,r=this.maxAzimuthAngle;isFinite(n)&&isFinite(r)&&(n<-Math.PI?n+=gd:n>Math.PI&&(n-=gd),r<-Math.PI?r+=gd:r>Math.PI&&(r-=gd),n<=r?this._spherical.theta=Math.max(n,Math.min(r,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+r)/2?Math.max(n,this._spherical.theta):Math.min(r,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let i=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let e=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),i=e!=this._spherical.radius}if(hd.setFromSpherical(this._spherical),hd.applyQuaternion(this._quatInverse),t.copy(this.target).add(hd),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let e=null;if(this.object.isPerspectiveCamera){let t=hd.length();e=this._clampDistance(t*this._scale);let n=t-e;this.object.position.addScaledVector(this._dollyDirection,n),this.object.updateMatrixWorld(),i=!!n}else if(this.object.isOrthographicCamera){let t=new W(this._mouse.x,this._mouse.y,0);t.unproject(this.object);let n=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),i=n!==this.object.zoom;let r=new W(this._mouse.x,this._mouse.y,0);r.unproject(this.object),this.object.position.sub(r).add(t),this.object.updateMatrixWorld(),e=hd.length()}else console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled.`),this.zoomToCursor=!1;e!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(e).add(this.object.position):(fd.origin.copy(this.object.position),fd.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(fd.direction))<md?this.object.lookAt(this.target):(pd.setFromNormalAndCoplanarPoint(this.object.up,this.target),fd.intersectPlane(pd,this.target))))}else if(this.object.isOrthographicCamera){let e=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),e!==this.object.zoom&&(this.object.updateProjectionMatrix(),i=!0)}return this._scale=1,this._performCursorZoom=!1,i||this._lastPosition.distanceToSquared(this.object.position)>vd||8*(1-this._lastQuaternion.dot(this.object.quaternion))>vd||this._lastTargetPosition.distanceToSquared(this.target)>vd?(this.dispatchEvent(ld),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e===null?gd/60/60*this.autoRotateSpeed:gd/60*this.autoRotateSpeed*e}_getZoomScale(e){let t=Math.abs(e*.01);return .95**(this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){hd.setFromMatrixColumn(t,0),hd.multiplyScalar(-e),this._panOffset.add(hd)}_panUp(e,t){this.screenSpacePanning===!0?hd.setFromMatrixColumn(t,1):(hd.setFromMatrixColumn(t,0),hd.crossVectors(this.object.up,hd)),hd.multiplyScalar(e),this._panOffset.add(hd)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let r=this.object.position;hd.copy(r).sub(this.target);let i=hd.length();i*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*i/n.clientHeight,this.object.matrix),this._panUp(2*t*i/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - pan disabled.`),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),r=e-n.left,i=t-n.top,a=n.width,o=n.height;this._mouse.x=r/a*2-1,this._mouse.y=-(i/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(gd*this._rotateDelta.x/t.clientHeight),this._rotateUp(gd*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(gd*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-gd*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(gd*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-gd*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateStart.set(n,r)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panStart.set(n,r)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyStart.set(0,i)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateEnd.set(n,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(gd*this._rotateDelta.x/t.clientHeight),this._rotateUp(gd*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panEnd.set(n,r)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyEnd.set(0,i),this._dollyDelta.set(0,(this._dollyEnd.y/this._dollyStart.y)**+this.zoomSpeed),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new U,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function bd(e){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(e.pointerId),this.domElement.ownerDocument.addEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.addEventListener(`pointerup`,this._onPointerUp)),this._isTrackingPointer(e)||(this._addPointer(e),e.pointerType===`touch`?this._onTouchStart(e):this._onMouseDown(e),this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grabbing`)))}function xd(e){this.enabled!==!1&&(e.pointerType===`touch`?this._onTouchMove(e):this._onMouseMove(e))}function Sd(e){switch(this._removePointer(e),this._pointers.length){case 0:this.domElement.releasePointerCapture(e.pointerId),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.dispatchEvent(dd),this.state=_d.NONE,this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grab`);break;case 1:let t=this._pointers[0],n=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:n.x,pageY:n.y})}}function Cd(t){let n;switch(t.button){case 0:n=this.mouseButtons.LEFT;break;case 1:n=this.mouseButtons.MIDDLE;break;case 2:n=this.mouseButtons.RIGHT;break;default:n=-1}switch(n){case e.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(t),this.state=_d.DOLLY;break;case e.ROTATE:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=_d.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=_d.ROTATE}break;case e.PAN:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=_d.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=_d.PAN}break;default:this.state=_d.NONE}this.state!==_d.NONE&&this.dispatchEvent(ud)}function wd(e){switch(this.state){case _d.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(e);break;case _d.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(e);break;case _d.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(e)}}function Td(e){this.enabled!==!1&&this.enableZoom!==!1&&this.state===_d.NONE&&(e.preventDefault(),this.dispatchEvent(ud),this._handleMouseWheel(this._customWheelEvent(e)),this.dispatchEvent(dd))}function Ed(e){this.enabled!==!1&&this._handleKeyDown(e)}function Dd(e){switch(this._trackPointer(e),this._pointers.length){case 1:switch(this.touches.ONE){case t.ROTATE:if(this.enableRotate===!1){this.state=_d.NONE;break}this._handleTouchStartRotate(e),this.state=_d.TOUCH_ROTATE;break;case t.PAN:if(this.enablePan===!1){this.state=_d.NONE;break}this._handleTouchStartPan(e),this.state=_d.TOUCH_PAN;break;default:this.state=_d.NONE}break;case 2:switch(this.touches.TWO){case t.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(e),this.state=_d.TOUCH_DOLLY_PAN;break;case t.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(e),this.state=_d.TOUCH_DOLLY_ROTATE;break;default:this.state=_d.NONE}break;default:this.state=_d.NONE}this.state!==_d.NONE&&this.dispatchEvent(ud)}function Od(e){switch(this._trackPointer(e),this.state){case _d.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(e),this.update();break;case _d.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(e),this.update();break;case _d.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(e),this.update();break;case _d.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(e),this.update();break;default:this.state=_d.NONE}}function kd(e){this.enabled!==!1&&e.preventDefault()}function Ad(e){e.key===`Control`&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}function jd(e){e.key===`Control`&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}function Md(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new Ar;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Nd(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Nd(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Nd(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new gr(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function Pd(e,t=1e-4){t=Math.max(t,2**-52);let n={},r=e.getIndex(),i=e.getAttribute(`position`),a=r?r.count:i.count,o=0,s=Object.keys(e.attributes),c=[],l=new Map,u=[],d=[`getX`,`getY`,`getZ`,`getW`],f=t*.5,p=10**Math.log10(1/t),m=f*p;for(let t=0;t<a;t++){let i=r?r.getX(t):t,a=``;for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.getAttribute(n),o=r.itemSize;for(let e=0;e<o;e++)a+=`${Math.trunc(r[d[e]](i)*p+m)},`}a in n?u.push(n[a]):(c.push(i),n[a]=o,u.push(o),o++)}let h=e.clone();for(let t in e.attributes)h.setAttribute(t,Fd(e.attributes[t],c,l));for(let t in e.morphAttributes)h.morphAttributes[t]=e.morphAttributes[t].map(e=>Fd(e,c,l));return h.setIndex(u),h}function Fd(e,t,n=new Map){let r=e.isInterleavedBufferAttribute,i=r?e.data:e,a=r?i.stride:e.itemSize,o=r?n.get(i):void 0;if(o===void 0){let s=new i.array.constructor(t.length*a);for(let e=0;e<t.length;e++)for(let n=0;n<a;n++)s[e*a+n]=i.array[t[e]*a+n];o=r?new i.constructor(s,a,i.meshPerAttribute):new e.constructor(s,e.itemSize,e.normalized,e.meshPerAttribute),o.setUsage(i.usage),r&&n.set(i,o)}let s=r?new e.constructor(o,e.itemSize,e.offset,e.normalized):o;return s.name=e.name,r||(s.gpuType=e.gpuType),s}var Id=(e,t,n=0)=>new W(e,n,-t),Ld=(e,t,n)=>e+(t-e)*n,Rd=(e,t,n)=>[Ld(e[0],t[0],n),Ld(e[1],t[1],n)],zd=(e,t)=>Math.hypot(e[0]-t[0],e[1]-t[1]);function Bd(e,t){let n=[],r=t=>e[Math.max(0,Math.min(e.length-1,t))];for(let i=0;i<e.length-1;i++){let e=r(i-1),a=r(i),o=r(i+1),s=r(i+2);for(let r=0;r<t;r++){let i=r/t,c=i*i,l=c*i,u=(e,t,n,r)=>.5*(2*t+(-e+n)*i+(2*e-5*t+4*n-r)*c+(-e+3*t-3*n+r)*l);n.push([u(e[0],a[0],o[0],s[0]),u(e[1],a[1],o[1],s[1])])}}return n.push(e[e.length-1]),n}function Vd(e,t){let n=[];for(let r=0;r<e.length-1;r++){let i=Math.max(1,Math.ceil(zd(e[r],e[r+1])/t));for(let t=0;t<i;t++)n.push(Rd(e[r],e[r+1],t/i))}return n.push(e[e.length-1]),n}function q(e,t,n=[1,1],r=!1){let i=[],a=[],o=[],s=Math.floor(e.length/2),c=e[Math.max(0,s-1)],l=e[Math.min(e.length-1,s+1)];(l.a[0]-c.a[0])*(e[s].b[1]-e[s].a[1])-(l.a[1]-c.a[1])*(e[s].b[0]-e[s].a[0])<0&&(r=!r);let u=e.map((e,n)=>t(zd(e.a,e.b),e,n)),d=u[0].length,f=[0];for(let t=1;t<e.length;t++){let n=Rd(e[t-1].a,e[t-1].b,.4),r=Rd(e[t].a,e[t].b,.4);f.push(f[t-1]+zd(n,r))}for(let t=0;t<d-1;t++){let s=i.length/3;for(let r=0;r<e.length;r++){let o=e[r],s=zd(o.a,o.b)||1,c=[(o.b[0]-o.a[0])/s,(o.b[1]-o.a[1])/s],l=u[r],d=0;for(let e=0;e<t;e++)d+=Math.hypot(l[e+1][0]-l[e][0],l[e+1][1]-l[e][1]);let p=Math.hypot(l[t+1][0]-l[t][0],l[t+1][1]-l[t][1]);for(let[e,s]of[[l[t],d],[l[t+1],d+p]])i.push(o.a[0]+c[0]*e[0],e[1],-(o.a[1]+c[1]*e[0])),a.push(f[r]/n[0],s/n[1])}for(let t=0;t<e.length-1;t++){let e=s+t*2,n=e+1,i=e+2,a=e+3;r?o.push(e,n,i,n,a,i):o.push(e,i,n,n,i,a)}}let p=new Ar;return p.setAttribute(`position`,new G(i,3)),p.setAttribute(`uv`,new G(a,2)),p.setIndex(o),p.computeVertexNormals(),p}function Hd(e,t,n=1,r=[0,0]){let i=e.map(e=>new U(e[0],e[1])),a=bo.triangulateShape(i,[]),o=[],s=[],c=[];for(let i of e)o.push(i[0],t,-i[1]),s.push((i[0]-r[0])/n,(i[1]-r[1])/n);for(let e of a)c.push(e[0],e[1],e[2]);let l=new Ar;return l.setAttribute(`position`,new G(o,3)),l.setAttribute(`uv`,new G(s,2)),l.setIndex(c),l.computeVertexNormals(),l}function Ud(e,t){let n=!1;for(let r=0,i=t.length-1;r<t.length;i=r++){let a=t[r],o=t[i];a[1]>e[1]!=o[1]>e[1]&&e[0]<(o[0]-a[0])*(e[1]-a[1])/(o[1]-a[1])+a[0]&&(n=!n)}return n}function J(e){let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)}var Wd=new Map;function Gd(e,t,r,i,a=!0){let o=Wd.get(e);if(o)return o;let s=document.createElement(`canvas`);s.width=t,s.height=r,i(s.getContext(`2d`),t,r);let c=new $i(s);return c.colorSpace=Ie,c.anisotropy=8,a&&(c.wrapS=c.wrapT=n),Wd.set(e,c),c}function Kd(e,t,n,r,i,a=1){for(let o=0;o<r;o++){let r=J(o*3+a)*t,s=J(o*7+a+5)*n,c=J(o*13+a);e.fillStyle=c>.5?`rgba(255,255,255,${i*c})`:`rgba(0,0,0,${i*(1-c)})`,e.fillRect(r,s,1+c*2,1+c*2)}}var qd=-100;function Jd(e){return e<1937?{dirt:`#a78b68`,grass:`#617f3d`,grass2:`#57753a`}:e<1970?{dirt:`#b79a72`,grass:`#55803a`,grass2:`#4d7836`}:e<2008?{dirt:`#c2a57c`,grass:`#4a7f36`,grass2:`#427632`}:{dirt:`#b3845c`,grass:`#3f7c33`,grass2:`#35702c`}}function Yd(e,t){let n=e<1937?0:e<1970?1:e<1990?2:e<2008?3:4,r=t.length+`:`+t.reduce((e,t)=>e+t[0]*3+t[1],0).toFixed(0),i=e>=1937&&e<2017,a=e<1950,o=e<1937?5:e<1950?7:e<1990?11:15;return Gd(`field3`+n+(i?`b`:``)+(a?`k`:``)+o+r,2048,2048,(r,s)=>{let c=s/560,{dirt:l,grass:u,grass2:d}=Jd(e);r.fillStyle=l,r.fillRect(0,0,s,s),r.setTransform(c,0,0,-c,100*c,460*c);let f=()=>{r.beginPath(),t.forEach((e,t)=>t?r.lineTo(e[0],e[1]):r.moveTo(e[0],e[1])),r.closePath()},p=e=>{if(n===0){for(let e=0;e<420;e++)r.fillStyle=J(e)>.5?`rgba(160,150,80,0.07)`:`rgba(30,60,20,0.08)`,r.beginPath(),r.ellipse(J(e*3)*480-70,J(e*5)*480-70,8+J(e*7)*30,6+J(e*11)*18,J(e)*3,0,7),r.fill();if(!e)for(let[e,t,n]of[[60,290,16],[215,215,18],[290,60,16],[118,62,9],[62,118,9]]){let i=r.createRadialGradient(e,t,0,e,t,n);i.addColorStop(0,`rgba(150,125,85,0.5)`),i.addColorStop(1,`rgba(150,125,85,0)`),r.fillStyle=i,r.fillRect(e-n,t-n,2*n,2*n)}}else if(n===1){r.save(),r.rotate(Math.PI/4);for(let e=-60;e<60;e++)r.fillStyle=e%2?`rgba(255,255,210,0.022)`:`rgba(0,30,0,0.03)`,r.fillRect(-700,e*9,1400,9);r.restore();for(let e=0;e<200;e++)r.fillStyle=J(e)>.5?`rgba(170,160,90,0.05)`:`rgba(20,60,20,0.06)`,r.beginPath(),r.ellipse(J(e*3)*480-70,J(e*5)*480-70,10+J(e*7)*34,8+J(e*11)*20,J(e)*3,0,7),r.fill()}else if(n===2||n===3){r.save(),r.rotate(Math.PI/4);let t=e?9:16;for(let e=-50;e<50;e++)r.fillStyle=e%2?`rgba(255,255,210,${n===2?.035:.06})`:`rgba(0,30,0,${n===2?.04:.07})`,r.fillRect(-700,e*t,1400,t);r.restore()}else{let t=e?9:15;for(let e of[!0,!1])for(let n=-8;n<40;n++)r.fillStyle=n%2?`rgba(235,255,190,0.06)`:`rgba(0,28,0,0.06)`,e?r.fillRect(-120,n*t,700,t):r.fillRect(n*t,-120,t,700)}};f(),r.fillStyle=u,r.fill(),r.save(),f(),r.clip();for(let e=0;e<40;e++){let t=J(e*3.3)*480-70,n=J(e*7.7)*480-70,i=40+J(e*1.3)*90,a=r.createRadialGradient(t,n,0,t,n,i);a.addColorStop(0,d+`66`),a.addColorStop(1,d+`00`),r.fillStyle=a,r.fillRect(t-i,n-i,2*i,2*i)}p(!1),r.restore(),f(),r.strokeStyle=l,r.lineWidth=o*2,r.lineJoin=`round`,r.stroke(),r.save(),r.beginPath(),r.rect(-3,-3,300,300),r.clip(),r.fillStyle=l,r.beginPath(),r.arc(42.78,42.78,95,0,7),r.fill(),r.restore(),r.fillStyle=u,r.fillRect(3,3,84,84),r.save(),r.beginPath(),r.rect(3,3,84,84),r.clip(),p(!0),r.restore(),r.fillStyle=l;for(let[e,t,n]of[[0,0,13],[90,0,13],[0,90,13],[90,90,13],[41.7,41.7,9]])r.beginPath(),r.arc(e,t,n,0,7),r.fill();a&&(r.save(),r.rotate(Math.PI/4),r.fillRect(8,-2.2,45,4.4),r.restore()),i&&(r.fillRect(-12,186,10,78),r.fillRect(186,-12,78,10));for(let[e,t]of[[37,-22],[-22,37]])r.beginPath(),r.arc(e,t,2.6,0,7),r.fill();r.save(),r.globalCompositeOperation=`source-atop`;for(let e=0;e<90;e++){let t=J(e*2.9)*300-60,n=J(e*6.1)*300-60,i=6+J(e*1.1)*22,a=r.createRadialGradient(t,n,0,t,n,i),o=J(e*4.7)>.5;a.addColorStop(0,o?`rgba(60,40,20,0.10)`:`rgba(255,240,210,0.10)`),a.addColorStop(1,`rgba(0,0,0,0)`),r.fillStyle=a,r.fillRect(t-i,n-i,2*i,2*i)}r.restore(),r.setTransform(1,0,0,1,0,0),Kd(r,s,s,7e4,.045,3)},!1)}function Xd(e,t){return Gd(`bench`+e+t,128,64,(n,r,i)=>{n.fillStyle=t,n.fillRect(0,0,r,i),n.fillStyle=e,n.fillRect(0,10,r,22),n.fillStyle=`rgba(0,0,0,0.3)`,n.fillRect(0,32,r,5),n.fillStyle=`rgba(0,0,0,0.2)`,n.fillRect(0,i-4,r,4),n.fillStyle=`rgba(0,0,0,0.18)`,n.fillRect(r-3,0,3,i)})}var Zd=e=>e>=2016?`r`:e>=1959?`p`:e>=1938?`g`:e>=1927?`c`:`o`;function Qd(e){let t=Zd(e);return Gd(`facade3`+t,512,1192,(e,n,r)=>{e.scale(2,2);let i=n/2,a=r/2,o=e=>a-e/45.5*a,s=(t,n,r)=>{e.fillStyle=r,e.fillRect(0,o(n),i,o(t)-o(n))},c=t===`o`?`#2f4a3c`:t===`g`?`#3a4a44`:`#1f3a2c`;if(t===`o`){s(0,45.5,`#22272a`),s(0,11,`#d9d6cc`),e.fillStyle=`#39413f`;for(let t=0;t<4;t++)e.fillRect(20+t*60,o(9),34,o(4.5)-o(9));e.strokeStyle=`#51605a`,e.lineWidth=5;for(let t of[14,26,38])e.beginPath(),e.moveTo(0,o(t)),e.lineTo(i,o(t)),e.stroke();e.lineWidth=3,e.beginPath(),e.moveTo(0,o(14)),e.lineTo(i,o(38)),e.stroke()}else if(t===`c`||t===`g`){let n=t===`c`?`#e9dfc2`:`#d9d6cc`,r=t===`c`?`#2f5a40`:`#c8502e`;s(0,25,n),s(25,42,`#20262a`),s(42,45.5,n),e.strokeStyle=`#59635f`,e.lineWidth=2;for(let t=1;t<6;t++)e.beginPath(),e.moveTo(t*i/6,o(42)),e.lineTo(t*i/6,o(25)),e.stroke();e.beginPath(),e.moveTo(0,o(29)),e.lineTo(i,o(29)),e.stroke(),e.fillStyle=`#3b4444`;for(let t of[60,150])e.fillRect(t,o(19),34,o(14)-o(19));e.fillStyle=`#14181a`,e.fillRect(150,o(9),90,o(0)-o(9)),e.fillStyle=n,e.fillRect(22,o(9),96,o(0)-o(9)),e.fillStyle=`#2a3030`,e.fillRect(46,o(7),48,o(3.4)-o(7)),e.fillStyle=t===`c`?`#9c4a2e`:`#8f4a34`,e.fillRect(0,o(11.5),i,o(9)-o(11.5)),e.fillStyle=r,e.fillRect(0,o(25.6),i,5),e.fillRect(0,o(42.4),i,4)}else if(t===`p`){s(0,10,`#a9a69e`),s(10,25,`#bbb8b4`),s(25,42,`#b3b0a8`),s(42,45.5,`#d1d1d4`),e.fillStyle=`#a5a29a`,e.fillRect(12,o(41),i-24,o(26)-o(41)),e.fillStyle=`#5a6468`;for(let t of[58,160])e.fillRect(t,o(19),30,o(14)-o(19));e.fillStyle=`#14181a`,e.fillRect(140,o(8),96,o(0)-o(8)),e.fillStyle=`#2a3030`;for(let t of[22,78])e.fillRect(t,o(7.2),40,o(3.2)-o(7.2));e.fillStyle=c,e.fillRect(0,o(10),i,8),e.fillRect(0,o(25),i,6),e.fillRect(0,o(42),i,4)}else{s(0,10,`#d9d2bc`),s(10,23,`#d9d2bc`),s(23,25,`#a8563a`),s(25,42,`#1b2422`),s(42,45.5,`#d1d1d4`),e.strokeStyle=c,e.lineWidth=3;for(let t=0;t<=6;t++)e.beginPath(),e.moveTo(t*i/6,o(42)),e.lineTo(t*i/6,o(25)),e.stroke();for(let t of[29,42])e.beginPath(),e.moveTo(0,o(t)),e.lineTo(i,o(t)),e.stroke();e.fillStyle=`#22382e`;for(let t of[54,156])e.fillRect(t,o(20),40,o(14)-o(20));e.fillStyle=`#14201a`,e.fillRect(36,o(8.6),i-72,o(0)-o(8.6)),e.strokeStyle=`#2f5b43`,e.lineWidth=2.5;for(let t=0;t<=10;t++)e.beginPath(),e.moveTo(36+t*(i-72)/10,o(8.6)),e.lineTo(36+t*(i-72)/10,o(0)),e.stroke();e.fillStyle=`#b4502f`,e.fillRect(0,o(12),i,o(9)-o(12))}if(t!==`p`){let n=o(t===`o`?38:42),r=o(t===`o`?14:25),a=e.createLinearGradient(0,n,0,r);a.addColorStop(0,`rgba(0,0,0,0.45)`),a.addColorStop(.5,`rgba(0,0,0,0)`),a.addColorStop(1,`rgba(120,130,120,0.16)`),e.fillStyle=a,e.fillRect(0,n,i,r-n),e.strokeStyle=t===`r`?`#2c5a41`:`#56665e`,e.lineWidth=2.2,e.beginPath(),e.moveTo(0,r),e.lineTo(i/2,n),e.lineTo(i,r),e.stroke(),e.lineWidth=1.2,e.strokeStyle=`rgba(170,175,165,0.5)`,e.beginPath(),e.moveTo(0,r-14),e.lineTo(i,r-14),e.moveTo(0,r-26),e.lineTo(i,r-26),e.stroke()}if(t!==`o`)for(let n of t===`r`?[54,156]:t===`p`?[58,160]:[60,150]){let r=t===`r`?40:t===`p`?30:34,i=o(t===`r`?20:19),a=o(14)-i,s=e.createLinearGradient(0,i,0,i+a);s.addColorStop(0,`rgba(150,180,200,0.35)`),s.addColorStop(1,`rgba(20,30,40,0.1)`),e.fillStyle=s,e.fillRect(n,i,r,a),e.strokeStyle=t===`r`?`#22382e`:`#e6e2d6`,e.lineWidth=2,e.strokeRect(n,i,r,a),e.beginPath(),e.moveTo(n+r/2,i),e.lineTo(n+r/2,i+a),e.moveTo(n,i+a/2),e.lineTo(n+r,i+a/2),e.stroke(),e.fillStyle=`rgba(0,0,0,0.18)`,e.fillRect(n-2,i+a,r+4,3)}if(t===`r`){for(let t=0;t<4;t++)for(let n=0;n<16;n++){let r=J(t*7+n*3);e.fillStyle=`rgb(${150+r*30|0},${70+r*20|0},${52+r*14|0})`,e.fillRect(n*16+(t%2?8:0)-8,o(3)+t*10,15,9)}e.fillStyle=`#14201a`,e.fillRect(36,o(8.6),i-72,o(0)-o(8.6)),e.strokeStyle=`#2f5b43`,e.lineWidth=2;for(let t=0;t<=14;t++)e.beginPath(),e.moveTo(36+t*(i-72)/14,o(8.6)),e.lineTo(36+t*(i-72)/14,o(0)),e.stroke();e.lineWidth=3;for(let t of[8.4,4.4,.6])e.beginPath(),e.moveTo(36,o(t)),e.lineTo(i-36,o(t)),e.stroke()}for(let t=0;t<26;t++){let n=J(t*3.1)*i,r=[o(42),o(25),o(10)][t%3],a=14+J(t*5.3)*46,s=e.createLinearGradient(0,r,0,r+a);s.addColorStop(0,`rgba(50,44,36,0.16)`),s.addColorStop(1,`rgba(50,44,36,0)`),e.fillStyle=s,e.fillRect(n,r,2+J(t)*5,a)}let l=e.createLinearGradient(0,o(3.5),0,a);l.addColorStop(0,`rgba(40,36,30,0)`),l.addColorStop(1,`rgba(40,36,30,0.28)`),e.fillStyle=l,e.fillRect(0,o(3.5),i,a),e.fillStyle=`rgba(0,0,0,0.18)`,e.fillRect(0,0,i,5),Kd(e,i,a,9e3,.05)})}var $d=e=>e>=2016?`#d9d2bc`:e>=1959?`#c4c1ba`:e>=1938?`#d9d6cc`:`#e9dfc2`;function ef(e){let t=$d(e);return Gd(`arch`+t,256,256,(e,n,r)=>{e.fillStyle=t,e.fillRect(0,0,n,r),e.fillStyle=`rgba(40,48,46,0.82)`,e.beginPath(),e.moveTo(48,r-30),e.lineTo(48,110),e.quadraticCurveTo(n/2,40,n-48,110),e.lineTo(n-48,r-30),e.closePath(),e.fill(),e.fillStyle=`rgba(0,0,0,0.18)`,e.fillRect(0,0,n,14),e.fillRect(0,0,5,r),Kd(e,n,r,2e3,.05)})}function tf(e){return Gd(`sign`+e,1024,64,(t,n,r)=>{t.fillStyle=`#20302a`,t.fillRect(0,0,n,r),t.fillStyle=`#f2efe4`,t.textAlign=`center`,t.textBaseline=`middle`,t.font=`700 34px Arial, sans-serif`,t.fillText(e,n/2,r/2+2,n-30)},!1)}function nf(e,t){return Gd(`oldboard`+e+t,800,560,(n,r,i)=>{n.fillStyle=`#1c3a2c`,n.fillRect(0,0,r,i),n.strokeStyle=`#e8e4d6`,n.lineWidth=4,n.strokeRect(8,8,r-16,i-16),n.fillStyle=`#e8e4d6`,n.textBaseline=`middle`,n.textAlign=`left`,n.font=`700 30px Arial, sans-serif`,[`BATTER`,`BALL`,`STRIKE`,`OUT`,`UMPIRE`].forEach((e,t)=>{n.fillText(e,30,70+t*96),n.fillStyle=`#0b1410`,n.fillRect(190,46+t*96,70,48),n.fillStyle=`#e8e4d6`}),n.font=`700 22px Arial, sans-serif`,[t.toUpperCase(),e.toUpperCase(),`ST. LOUIS`,`KANSAS CITY`,`BROOKLYN`,`BUFFALO`,`PITTSBURGH`,`BALTIMORE`].forEach((e,t)=>{let r=60+t*60;n.fillStyle=`#e8e4d6`,n.fillText(e,300,r,150);for(let e=0;e<9;e++)n.fillStyle=`#0b1410`,n.fillRect(462+e*35,r-20,28,40),t<2&&e<6&&(n.fillStyle=`#e8e4d6`,n.fillText(String(Math.floor(J(t*7+e)*2.2)),470+e*35,r))}),Kd(n,r,i,3e3,.05)},!1)}function rf(){return Gd(`glass`,64,64,(e,t,n)=>{e.fillStyle=`#b9c2c6`,e.fillRect(0,0,t,n);let r=e.createLinearGradient(0,0,0,n);r.addColorStop(0,`#5d7f96`),r.addColorStop(1,`#2c4254`),e.fillStyle=r,e.fillRect(4,5,t-8,n-10)})}function af(){return Gd(`usflag`,190,100,(e,t,n)=>{for(let r=0;r<13;r++)e.fillStyle=r%2?`#f4f2ea`:`#b22234`,e.fillRect(0,r*n/13,t,n/13+1);e.fillStyle=`#2b3a6e`,e.fillRect(0,0,t*.4,n*7/13),e.fillStyle=`#f4f2ea`;for(let t=0;t<5;t++)for(let n=0;n<6;n++)e.fillRect(6+n*12,5+t*10,3,3)},!1)}function of(e,t,n){let r=e>=1944,i=e<1961?4:e<1969?5:6;return Gd(`sb2`+(r?`g`:`b`)+i+(e>=2010)+t+n,2048,738,(a,o,s)=>{let c=o/75,l=e=>e*c,u=e=>e*c,d=`#f4f2ea`,f=`#0b130f`;a.fillStyle=r?`#1d4a37`:`#6a3b2b`,a.fillRect(0,0,o,s),Kd(a,o,s,6e3,.04);let p=(e,t=800)=>`${t} ${e}px "Arial Narrow", "Helvetica Neue", Arial, sans-serif`,m=(e,t,n,r,i=`center`,o=d,s=.82)=>{a.save(),a.translate(l(t),u(n)),a.scale(s,1),a.font=p(r),a.textAlign=i,a.textBaseline=`middle`,a.fillStyle=o,a.fillText(e,0,0),a.restore()},h=(e,t,n,r,i=d,o=.22)=>{a.strokeStyle=i,a.lineWidth=o*c,a.beginPath(),a.moveTo(l(e),u(t)),a.lineTo(l(n),u(r)),a.stroke()};m(`NATIONAL`,18.5,2.1,62,`center`,d,.9),m(`AMERICAN`,56.5,2.1,62,`center`,d,.9),m(`UMPIRES`,37.5,2.4,40);let g=e<1953?[`BOSTON`,`BROOKLYN`,`NEW YORK`,`PHILADELPHIA`,`PITTSBURGH`,`CINCINNATI`,`ST. LOUIS`,`CHICAGO`]:e<1958?[`MILWAUKEE`,`BROOKLYN`,`NEW YORK`,`PHILADELPHIA`,`PITTSBURGH`,`CINCINNATI`,`ST. LOUIS`,`CHICAGO`]:e<1969?[`LOS ANGELES`,`SAN FRANCISCO`,`MILWAUKEE`,`CINCINNATI`,`NEW YORK`,`HOUSTON`,`PHILADELPHIA`,`PITTSBURGH`,`ST. LOUIS`,`CHICAGO`]:[`SAN DIEGO`,`ATLANTA`,`SAN FRANCISCO`,`ST. LOUIS`,`NEW YORK`,`CINCINNATI`,`LOS ANGELES`,`PITTSBURGH`,`PHILADELPHIA`,`HOUSTON`,`MONTREAL`,`CHICAGO`],_=e<1954?[`NEW YORK`,`BOSTON`,`CLEVELAND`,`DETROIT`,`WASHINGTON`,`CHICAGO`,`ST. LOUIS`,`PHILADELPHIA`]:e<1961?[`NEW YORK`,`BOSTON`,`CLEVELAND`,`DETROIT`,`WASHINGTON`,`CHICAGO`,`KANSAS CITY`,`BALTIMORE`]:e<1969?[`NEW YORK`,`BOSTON`,`CLEVELAND`,`DETROIT`,`MINNESOTA`,`CHICAGO`,`KANSAS CITY`,`BALTIMORE`,`LOS ANGELES`,`WASHINGTON`]:[`NEW YORK`,`BOSTON`,`CLEVELAND`,`DETROIT`,`MINNESOTA`,`CHICAGO`,`KANSAS CITY`,`BALTIMORE`,`CALIFORNIA`,`OAKLAND`,`MILWAUKEE`,`TEXAS`],v=g.slice(0,i*2),y=_.slice(0,i*2);v[i*2-2]=n.toUpperCase(),v[i*2-1]=t.toUpperCase()===`CHICAGO`?e>=1969?`CUBS`:`CHICAGO`:t.toUpperCase();let b=3.9,x=20.700000000000003/(i*2),S=Math.min(34,x*c*.74),C=(e,t,n,r)=>{let o=t=>e+13.4+t*1.52;for(let i=0;i<t.length;i++){let s=b+(i+.5)*x,c=n?8:Math.floor(J(r+(i>>1)*7.7)*9);J(r+i*3.1)>.25&&m(String(1+Math.floor(J(r+i*5.3)*58)),e+1.3,s,S,`center`),J(r+i*9.7)>.7&&m(String(1+Math.floor(J(r+i*2.9)*58)),e+3.7,s,S,`center`),m(t[i],e+5.4,s,S,`left`);for(let e=1;e<=10;e++)e<=c?m(String([0,0,0,1,0,2,0,1,0,3,0,4][Math.floor(J(r+i*13+e*3.7)*12)]),o(e),s,S):e>8&&J(r+i*1.7+e)>.6&&(a.fillStyle=f,a.fillRect(l(o(e)-.55),u(s-x*.36),l(1.1),u(x*.72)))}for(let t=0;t<=i;t++){let r=b+t*2*x,a=n&&t>=i-1;h(e,r,e+29.4,r,a?`#d8352a`:d,a?.3:.22)}for(let e of[3.5,6.5,9.5,10.5])h(o(e),b,o(e),24.6);m(`SP`,e+1.3,25.7,26),m(`RP`,e+3.7,25.7,26),m(`INNING`,e+5.4,25.7,26,`left`);for(let e=1;e<=10;e++)m(String(e),o(e),25.7,30)};C(1.6,v,!0,3.3+e),C(44,y,!1,11.9+e);for(let[e,t]of[`PLATE`,`1ST`,`2ND`,`3RD`].entries())m(t,33.2+e*2.9,4.2,17),m(String([10,2,15,11][e]),33.2+e*2.9,5.6,30);m(`BATTER`,37.5,7.6,44);let w=(e,t,n,r,i)=>{a.fillStyle=f,a.fillRect(l(e-n/2),u(t-r/2),l(n),u(r)),i&&(a.fillStyle=`#e9e7df`,a.font=p(r*c*.9,700),a.textAlign=`center`,a.textBaseline=`middle`,a.fillText(i,l(e),u(t+.05)))};w(36.4,10.1,1.9,2.6,``),w(38.6,10.1,1.9,2.6,`5`),m(`BALL`,34.6,12.9,26),m(`STRIKE`,40.4,12.9,26),w(34.6,15,1.7,2.4,``),w(37.5,15,1.7,2.4,``),w(40.4,15,1.7,2.4,`1`),m(`OUT`,37.5,17.6,26),w(37.5,19.7,1.7,2.4,``),e>=2010&&(m(`VIS`,34,23.6,28,`center`,`#f0c93a`),m(`1`,35.9,23.6,28,`center`,`#f0c93a`),m(`HITS`,37.6,23.6,26,`center`,`#f0c93a`),m(`2`,39.3,23.6,28,`center`,`#f0c93a`),m(`CUBS`,41.3,23.6,28,`center`,`#f0c93a`))},!1)}function sf(e){let t=e>=2016?5:e>=1982?4:e>=1960?3:e>=1938?2:1;return Gd(`marquee3`+t,1440,916,(e,n,r)=>{let i=e=>r-e*40,a=e=>n/2+e*40,o=[``,`#44724f`,`#2b3a55`,`#b01525`,`#b01525`,`#d8352a`][t],s=t===1?`#e6cf8a`:`#f5f4f7`;e.fillStyle=o,e.fillRect(0,0,n,r),e.fillStyle=s;for(let t of[-1,1])for(let n=0;n<3;n++)for(let[r,o]of[[15.3,14.2],[16.5,12.8]])e.fillRect(a(t*r)-(t<0?44:0),i(o+n*.45),44,5);e.strokeStyle=s,e.lineWidth=5,e.beginPath();let c=[[17.5,11.9],[16.9,12.9],[15.9,14.3],[14.7,16.5],[14.7,20.5],[13.2,20.5],[12.6,19.5],[11,20.1],[8,21.1],[4,22.1],[0,22.4]];c.slice().reverse().forEach((t,n)=>n?e.lineTo(a(-t[0]),i(t[1])):e.moveTo(a(-t[0]),i(t[1]))),c.slice(0,-1).forEach(t=>e.lineTo(a(t[0]),i(t[1]))),e.stroke(),e.fillStyle=s,e.textAlign=`center`,e.textBaseline=`middle`;let l=`WRIGLEY FIELD`;e.font=`900 128px "Arial Black", Arial, sans-serif`;let u=2960,d=i(19.3)+u,f=l.split(``).map(t=>e.measureText(t).width*.93),p=f.reduce((e,t)=>e+t,0)*(1080/f.reduce((e,t)=>e+t,0)),m=-p/2,h=p/f.reduce((e,t)=>e+t,0);if(l.split(``).forEach((t,r)=>{let i=f[r]*h,a=(m+i/2)/u;e.save(),e.translate(n/2+Math.sin(a)*u,d-Math.cos(a)*u),e.rotate(a),e.scale(h*.93,1),e.fillText(t,0,0),e.restore(),m+=i}),e.font=`900 64px "Arial Black", Arial, sans-serif`,e.fillText(`H O M E   O F`,n/2,i(16.2),480),e.font=`900 120px "Arial Black", Arial, sans-serif`,e.fillText(t===1?`THE CUBS`:`CHICAGO CUBS`,n/2,i(13.3),(t===1?19:28)*40),e.fillStyle=t>=4?`#111216`:`#1a1d22`,e.fillRect(a(-15.6),i(11.4),1248,264),t>=4){if(e.fillStyle=t===5?`#f3f1ea`:`#e8a030`,e.font=t===5?`700 96px Georgia, serif`:`700 92px "Courier New", monospace`,e.fillText(`WELCOME TO`,n/2,i(9.7)),e.fillText(`WRIGLEY FIELD`,n/2,i(6.6)),t===4){e.fillStyle=`rgba(17,18,22,0.35)`;for(let t=0;t<80;t++)e.fillRect(a(-15.6)+t*15.6,i(11.4),4,264);for(let t=0;t<17;t++)e.fillRect(a(-15.6),i(11.4)+t*15.6,1248,4)}e.fillStyle=s,e.fillRect(a(-18),i(4.7),1440,6),e.fillRect(a(-18),i(4.3),1440,6)}else e.strokeStyle=`rgba(245,244,247,0.25)`,e.lineWidth=3,e.beginPath(),e.moveTo(a(-15.6),i(8.1)),e.lineTo(a(15.6),i(8.1)),e.stroke(),e.fillStyle=`#f5f4f7`,e.font=`700 96px Arial, sans-serif`,e.fillText(`BUY YOUR TICKETS EARLY`,n/2,i(9.7),1160),e.fillText(`PLAYING HERE TODAY`,n/2,i(6.5),1160);Kd(e,n,r,3e3,.03)},!1)}function cf(e,t,n){return Gd(`vb`+e+t+n,1024,448,(r,i,a)=>{let o=r.createLinearGradient(0,0,i,a);o.addColorStop(0,`#0d2a6b`),o.addColorStop(1,`#06163a`),r.fillStyle=o,r.fillRect(0,0,i,a),r.fillStyle=`rgba(255,255,255,0.06)`;for(let e=0;e<12;e++)r.fillRect(0,e*40,i,2);r.fillStyle=`#fff`,r.textBaseline=`middle`,e===`lf`?(r.font=`700 54px Arial`,r.textAlign=`left`,r.fillText(n.toUpperCase(),60,90),r.fillText(t.toUpperCase(),60,170),r.textAlign=`right`,r.fillText(`2`,i-60,90),r.fillText(`3`,i-60,170),r.fillStyle=`#c8102e`,r.fillRect(60,220,i-120,6),r.fillStyle=`#fff`,r.font=`600 34px Arial`,r.textAlign=`left`,[`1  CF`,`2  SS`,`3  LF`,`4  RF`,`5  1B`].forEach((e,t)=>r.fillText(e,60,270+t*36)),r.textAlign=`right`,r.fillText(`BOTTOM 5TH`,i-60,270),r.fillText(`1 OUT`,i-60,310)):(r.font=`700 70px Arial`,r.textAlign=`center`,r.fillText(`NOW BATTING`,i/2,130),r.font=`600 46px Arial`,r.fillText(`AVG .281   HR 14   RBI 52`,i/2,260),r.fillStyle=`#c8102e`,r.fillRect(120,320,i-240,8))},!1)}function lf(e,t,r,i,a){let o=Wd.get(e);if(o)return o;let s=document.createElement(`canvas`);s.width=t,s.height=r;let c=s.getContext(`2d`);a(c,t,r);let l=c.getImageData(0,0,t,r).data,u=document.createElement(`canvas`);u.width=t,u.height=r;let d=u.getContext(`2d`),f=d.createImageData(t,r),p=(e,n)=>l[((n+r)%r*t+(e+t)%t)*4]/255;for(let e=0;e<r;e++)for(let n=0;n<t;n++){let r=(p(n-1,e)-p(n+1,e))*i,a=(p(n,e-1)-p(n,e+1))*i,o=Math.hypot(r,a,1),s=(e*t+n)*4;f.data[s]=(r/o*.5+.5)*255,f.data[s+1]=(-a/o*.5+.5)*255,f.data[s+2]=(1/o*.5+.5)*255,f.data[s+3]=255}d.putImageData(f,0,0);let m=new $i(u);return m.wrapS=m.wrapT=n,m.anisotropy=4,Wd.set(e,m),m}var uf=(e,t,n)=>`rgb(${e|0},${t|0},${n|0})`;function df(e,t,n,r,i,a,o=10,s=50){for(let c=0;c<r;c++){let r=J(c*3.3+a)*t,l=J(c*7.1+a)*n,u=o+J(c*1.7+a)*(s-o),d=e.createRadialGradient(r,l,0,r,l,u),f=J(c*5.3+a)>.5;d.addColorStop(0,f?`rgba(0,0,0,${i})`:`rgba(255,255,255,${i})`),d.addColorStop(1,`rgba(0,0,0,0)`),e.fillStyle=d;for(let i of[-t,0,t])for(let t of[-n,0,n])e.setTransform(1,0,0,1,i,t),e.fillRect(r-u,l-u,u*2,u*2)}e.setTransform(1,0,0,1,0,0)}function ff(e){return Gd(`brickD`+e,512,512,(t,n,r)=>{t.fillStyle=e===`new`?`#b9aea0`:e===`wall`?`#8d8073`:`#9a8d80`,t.fillRect(0,0,n,r);let i=512/12;for(let n=0;n<36;n++)for(let r=-1;r<13;r++){let a=J(n*31.7+(r+13)%12*7.3+n%2*3),o=J(n*11.1+(r+13)%12*3.7),s;s=e===`wall`?[118+a*38,62+a*22,46+a*16]:e===`old`?[132+a*34,80+a*24,60+a*18]:e===`new`?[150+a*30,70+a*18,52+a*14]:[140+a*32,64+a*20,48+a*16],o>.9?s=s.map(e=>e*.72):o<.06&&(s=s.map(e=>e*1.16+8)),t.fillStyle=uf(s[0],s[1],s[2]),t.fillRect(r*i+(n%2?i/2:0)+1,n*14.222222222222221+1,40.666666666666664,12.222222222222221)}df(t,n,r,26,.05,4,30,110),Kd(t,n,r,9e3,.07,9)})}function pf(){return lf(`brickN`,512,512,2.2,(e,t,n)=>{e.fillStyle=`#404040`,e.fillRect(0,0,t,n);let r=512/12;for(let t=0;t<36;t++)for(let n=-1;n<13;n++){let i=170+J(t*31.7+(n+13)%12*7.3+t%2*3)*60;e.fillStyle=uf(i,i,i),e.fillRect(n*r+(t%2?r/2:0)+1.5,t*14.222222222222221+1.5,39.666666666666664,11.222222222222221)}Kd(e,t,n,6e3,.12,2)})}function mf(){return Gd(`ivyLeaf`,1024,512,(e,t,n)=>{e.fillStyle=`#0f2410`,e.fillRect(0,0,t,n);let r=(t,n,r,i,a,o)=>{e.save(),e.translate(t,n),e.rotate(i),e.fillStyle=a,e.beginPath(),e.moveTo(0,r),e.quadraticCurveTo(-r*.9,r*.5,-r,-r*.2),e.lineTo(-r*.45,-r*.25),e.lineTo(0,-r),e.lineTo(r*.45,-r*.25),e.lineTo(r,-r*.2),e.quadraticCurveTo(r*.9,r*.5,0,r),e.fill(),e.strokeStyle=o,e.lineWidth=1,e.beginPath(),e.moveTo(0,r*.8),e.lineTo(0,-r*.8),e.stroke(),e.restore()};for(let e=0;e<5200;e++){let i=e/5200,a=J(e*3.17)*t,o=J(e*5.71)*n,s=J(e*9.3),c=7+J(e*2.3)*7,l=.5+i*.55+(s-.5)*.25,u=uf(30*l+s*26,92*l+s*34,20*l+s*12),d=`rgba(190,220,130,${.1+i*.12})`;for(let e of[-t,0,t])for(let i of[-n,0,n])a+e>-20&&a+e<t+20&&o+i>-20&&o+i<n+20&&r(a+e,o+i,c,Math.PI+(s-.5)*1.6,u,d)}df(e,t,n,40,.16,12,30,90)})}function hf(){return lf(`ivyN`,512,256,3.2,(e,t,n)=>{e.fillStyle=`#202020`,e.fillRect(0,0,t,n);for(let r=0;r<2600;r++){let i=J(r*3.17)*t,a=J(r*5.71)*n,o=4+J(r*2.3)*4,s=90+r/2600*150;for(let r of[-t,0,t])for(let t of[-n,0,n]){let n=e.createRadialGradient(i+r,a+t,0,i+r,a+t,o);n.addColorStop(0,uf(s,s,s)),n.addColorStop(1,`rgba(0,0,0,0)`),e.fillStyle=n,e.fillRect(i+r-o,a+t-o,o*2,o*2)}}})}function gf(e){return Gd(`ivyYoung`+e.toFixed(2),1024,512,(t,n,r)=>{t.clearRect(0,0,n,r);let i=Math.floor(5200*e);for(let a=0;a<i;a++){let i=Math.floor(J(a*1.3)*46),o=(i+.5)/46*n+(J(a*4.4)-.5)*34,s=r*Math.min(1,e*(.5+1*J(i*7.7))),c=r-J(a*5.7)**1.25*s,l=J(a*9.3),u=5+l*6;t.fillStyle=uf(34+l*40,88+l*62,24+l*24);for(let e of[-n,0,n])t.beginPath(),t.ellipse(o+e,c,u,u*.8,l*6,0,7),t.fill()}t.strokeStyle=`rgba(70,58,40,0.8)`,t.lineWidth=1.5;for(let i=0;i<46;i++){let a=(i+.5)/46*n;t.beginPath(),t.moveTo(a,r),t.bezierCurveTo(a+8,r*.66,a-8,r*.33,a+(J(i)-.5)*16,r*(1-Math.min(1,e*1.6+.3))),t.stroke()}})}function _f(e,t,n){return Gd(`seatAtlas`+e+t+n,256,256,(r,i)=>{if(r.fillStyle=n,r.fillRect(0,0,i,64),r.fillStyle=`rgba(0,0,0,0.16)`,r.fillRect(0,0,i,10),r.fillStyle=`rgba(255,255,255,0.08)`,r.fillRect(0,58,i,6),e===`chair`)for(let e=0;e<4;e++)r.fillStyle=`rgba(0,0,0,0.30)`,r.fillRect(e*64+5,2,54,22),r.fillStyle=t,r.fillRect(e*64+7,0,50,16),r.fillStyle=`rgba(20,24,22,0.85)`,r.fillRect(e*64,0,4,30);if(r.fillStyle=e===`chair`?`#1a1d1b`:t,r.fillRect(0,64,i,64),e===`chair`)for(let e=0;e<4;e++){r.fillStyle=t,r.fillRect(e*64+6,67,52,38),r.fillStyle=`rgba(0,0,0,0.22)`;for(let t=1;t<4;t++)r.fillRect(e*64+6,67+t*9.5,52,1.5);r.fillStyle=`rgba(255,255,255,0.14)`,r.fillRect(e*64+6,67,52,3),r.fillStyle=t,r.fillRect(e*64+8,108,48,12),r.fillStyle=`rgba(0,0,0,0.3)`,r.fillRect(e*64+8,108,48,12),r.fillStyle=`#23302a`,r.fillRect(e*64,86,5,42)}else{r.fillStyle=`rgba(0,0,0,0.18)`,r.fillRect(0,94,i,2),r.fillRect(0,64,i,3),r.fillStyle=`rgba(255,255,255,0.10)`,r.fillRect(0,122,i,6);for(let e=0;e<40;e++)r.fillStyle=`rgba(0,0,0,${.03+J(e)*.06})`,r.fillRect(0,64+J(e*3)*64,i,1);r.fillStyle=`rgba(0,0,0,0.35)`,r.fillRect(126,64,2,64)}if(e===`chair`){r.fillStyle=`#161917`,r.fillRect(0,128,i,64);for(let e=0;e<4;e++){r.fillStyle=t,r.fillRect(e*64+6,130,52,44),r.fillStyle=`rgba(0,0,0,0.38)`,r.fillRect(e*64+6,130,52,44),r.fillStyle=`rgba(0,0,0,0.2)`;for(let t=1;t<4;t++)r.fillRect(e*64+6,130+t*11,52,1.5)}}else{r.fillStyle=`#15181a`,r.fillRect(0,128,i,64),r.fillStyle=t,r.fillRect(0,128,i,9),r.fillStyle=`rgba(0,0,0,0.25)`,r.fillRect(0,134,i,3),r.fillStyle=`#4c4f4c`;for(let e of[30,158])r.fillRect(e,137,6,55)}r.fillStyle=n,r.fillRect(0,192,i,64),r.fillStyle=`rgba(0,0,0,0.22)`,r.fillRect(0,192,i,64),r.fillStyle=`rgba(255,255,255,0.12)`,r.fillRect(0,192,i,5),Kd(r,i,i,2600,.06,21)})}function vf(e,t,n,r,i=1){return Gd(`mesh`+e+t+n+r+i,128,128,(e,a,o)=>{e.clearRect(0,0,a,o),e.globalAlpha=i,e.fillStyle=t;let s=a/n;for(let t=0;t<n;t++)e.fillRect(t*s,0,r,o),e.fillRect(0,t*s,a,r);e.globalAlpha=1})}function yf(e,t=1){return Gd(`chain`+e+t,128,128,(n,r,i)=>{n.clearRect(0,0,r,i),n.globalAlpha=t,n.strokeStyle=e,n.lineWidth=2.4;for(let e=-8;e<16;e++)n.beginPath(),n.moveTo(e*16,0),n.lineTo(e*16+i,i),n.stroke(),n.beginPath(),n.moveTo(e*16,0),n.lineTo(e*16-i,i),n.stroke();n.globalAlpha=1})}function bf(e){return Gd(`rail`+e,128,64,(t,n,r)=>{t.clearRect(0,0,n,r),t.fillStyle=e,t.fillRect(0,0,n,7),t.fillRect(0,30,n,5),t.fillRect(0,0,6,r),t.fillStyle=`rgba(255,255,255,0.25)`,t.fillRect(0,0,n,2)})}function xf(e){return Gd(`truss`+e,128,128,(t,n,r)=>{t.clearRect(0,0,n,r),t.strokeStyle=e,t.fillStyle=e,t.fillRect(0,0,n,14),t.fillRect(0,r-14,n,14),t.fillRect(0,0,9,r),t.lineWidth=9,t.beginPath(),t.moveTo(4,r-8),t.lineTo(n/2,8),t.lineTo(n,r-8),t.stroke()})}function Sf(e,t){return Gd(`num`+e+t,256,128,(n,r,i)=>{n.clearRect(0,0,r,i),n.fillStyle=t,n.textAlign=`center`,n.textBaseline=`middle`,n.font=`900 112px "Arial Narrow", Arial, sans-serif`,n.fillText(e,r/2,i/2+6,r-16)},!1)}function Cf(e,t=``){return Gd(`plank`+e+t,256,256,(t,n,r)=>{t.fillStyle=e,t.fillRect(0,0,n,r);for(let e=0;e<16;e++){let n=J(e*3.3+1);t.fillStyle=n>.5?`rgba(255,255,255,${(n-.5)*.14})`:`rgba(0,0,0,${(.5-n)*.3})`,t.fillRect(e*16,0,16,r),t.fillStyle=`rgba(0,0,0,0.4)`,t.fillRect(e*16,0,1.5,r)}for(let e=0;e<300;e++)t.fillStyle=`rgba(0,0,0,${J(e)*.08})`,t.fillRect(J(e*3)*n,J(e*7)*r,1,8+J(e*5)*40);let i=t.createLinearGradient(0,0,0,r);i.addColorStop(0,`rgba(255,255,255,0.05)`),i.addColorStop(1,`rgba(0,0,0,0.22)`),t.fillStyle=i,t.fillRect(0,0,n,r)})}function wf(e,t=``){return Gd(`concD`+e+t,256,256,(t,n,r)=>{t.fillStyle=e,t.fillRect(0,0,n,r),df(t,n,r,30,.07,5,20,80);for(let e=0;e<26;e++){let r=J(e*3.1)*n,i=30+J(e*5.3)*120,a=t.createLinearGradient(0,0,0,i);a.addColorStop(0,`rgba(40,36,30,0.14)`),a.addColorStop(1,`rgba(40,36,30,0)`),t.fillStyle=a,t.fillRect(r,0,3+J(e)*5,i)}t.fillStyle=`rgba(0,0,0,0.12)`,t.fillRect(0,0,n,1.5),t.fillRect(0,0,1.5,r),Kd(t,n,r,7e3,.07,6)})}function Tf(){return lf(`grainN`,256,256,1.6,(e,t,n)=>{e.fillStyle=`#808080`,e.fillRect(0,0,t,n),Kd(e,t,n,16e3,.5,8),df(e,t,n,60,.2,3,6,26)})}function Ef(e){return Gd(`roofD`+e,512,512,(t,n,r)=>{t.fillStyle=e,t.fillRect(0,0,n,r),df(t,n,r,50,.035,8,20,120);for(let e=0;e<16;e++)t.fillStyle=`rgba(0,0,0,0.20)`,t.fillRect(0,e*32,n,1.5),t.fillStyle=`rgba(255,255,255,0.05)`,t.fillRect(0,e*32+2,n,1.5);for(let e=0;e<7;e++)t.fillStyle=`rgba(0,0,0,0.16)`,t.fillRect(J(e*7)*n,0,2,r);for(let e=0;e<14;e++)t.fillStyle=J(e)>.5?`rgba(255,255,255,0.05)`:`rgba(0,0,0,0.09)`,t.fillRect(J(e*3)*n,J(e*5)*r,30+J(e*9)*60,20+J(e*11)*40);Kd(t,n,r,9e3,.05,4)})}function Df(){return Gd(`shrub`,256,256,(e,t,n)=>{e.fillStyle=`#16301c`,e.fillRect(0,0,t,n);for(let r=0;r<2600;r++){let i=J(r*9.3);e.strokeStyle=uf(26+i*40,60+i*60,34+i*30),e.lineWidth=1.5;let a=J(r*3.1)*t,o=J(r*5.7)*n,s=J(r*1.9)*6.3;e.beginPath(),e.moveTo(a,o),e.lineTo(a+Math.cos(s)*9,o+Math.sin(s)*9),e.stroke()}})}function Of(e,t){return Gd(`lampBank`+e+`x`+t,1024,256,(n,r,i)=>{n.clearRect(0,0,r,i);let a=r/e,o=i/t,s=Math.min(a,o)*.42;n.fillStyle=`#6f7572`;for(let e=0;e<=t;e++)n.fillRect(0,Math.min(i-4,e*o),r,4);for(let t=0;t<=e;t+=3)n.fillRect(Math.min(r-4,t*a),0,4,i);for(let r=0;r<t;r++)for(let t=0;t<e;t++){let e=(t+.5)*a,i=(r+.5)*o;n.fillStyle=`#2c3032`,n.beginPath(),n.arc(e,i,s,0,7),n.fill();let c=n.createRadialGradient(e-s*.15,i-s*.15,1,e,i,s*.86);c.addColorStop(0,`#fbfaf2`),c.addColorStop(.55,`#c9cfd0`),c.addColorStop(1,`#7c8588`),n.fillStyle=c,n.beginPath(),n.arc(e,i,s*.86,0,7),n.fill()}},!1)}function kf(){return Gd(`glassPanel`,128,128,(e,t,n)=>{let r=e.createLinearGradient(0,0,0,n);r.addColorStop(0,`#c8d6d0`),r.addColorStop(1,`#8a9a94`),e.fillStyle=r,e.fillRect(0,0,t,n),e.fillStyle=`#3a4a44`,e.fillRect(0,0,4,n),e.fillRect(0,0,t,4)})}function Af(){return Gd(`usflag`,128,64,(e,t,n)=>{for(let r=0;r<13;r++)e.fillStyle=r%2?`#f2efe4`:`#b3162c`,e.fillRect(0,r*n/13,t,n/13+1);e.fillStyle=`#1c2a5a`,e.fillRect(0,0,t*.42,n*7/13),e.fillStyle=`#f2efe4`;for(let t=0;t<5;t++)for(let n=0;n<6;n++)e.fillRect(4+n*8.4,3+t*6.4,2,2)},!1)}function jf(e){return Gd(`tile`+e,128,128,(t,n,r)=>{t.fillStyle=e,t.fillRect(0,0,n,r);for(let e=0;e<4;e++)for(let n=0;n<8;n++){let r=J(e*9.1+n*3.3);t.fillStyle=r>.5?`rgba(255,220,180,${(r-.5)*.3})`:`rgba(40,10,0,${(.5-r)*.4})`,t.fillRect(n*16,e*32,16,32);let i=t.createLinearGradient(n*16,0,n*16+16,0);i.addColorStop(0,`rgba(0,0,0,0.3)`),i.addColorStop(.5,`rgba(255,255,255,0.12)`),i.addColorStop(1,`rgba(0,0,0,0.3)`),t.fillStyle=i,t.fillRect(n*16,e*32,16,32),t.fillStyle=`rgba(0,0,0,0.35)`,t.fillRect(n*16,e*32+29,16,3)}})}var Mf=new Map;function Nf(e,t,n){let r=e+t+n,i=Mf.get(r);return i||(i=new Ho({map:_f(e,t,n),roughness:.82,metalness:0}),Mf.set(r,i)),i}function Pf(e){let t=`aisle`+e,n=Mf.get(t);return n||(n=new Ho({map:wf(e,`aisle`),roughness:.95}),Mf.set(t,n)),n}var Ff=class{pos=[];uv=[];idx=[];quad(e,t,n,r,i,a,o,s){let c=this.pos.length/3;this.pos.push(e[0],e[1],e[2],t[0],t[1],t[2],n[0],n[1],n[2],r[0],r[1],r[2]),this.uv.push(i,o,a,o,a,s,i,s),this.idx.push(c,c+1,c+2,c,c+2,c+3)}build(){if(!this.idx.length)return null;let e=new Ar;return e.setAttribute(`position`,new G(this.pos,3)),e.setAttribute(`uv`,new G(this.uv,2)),e.setIndex(this.idx),e.computeVertexNormals(),e}};function If(e,t,n){let{stations:r,kind:i}=t,a=t.pitch??(i===`chair`?2.75:2.5),o=t.seatW??(i===`chair`?1.75:1.6),s=t.tread??`#9d988c`,c=t.aisleW??3.4,l=t.seed??1,u=t.aisle??(e=>e%3==0),d=r.map((e,n)=>t.span(zd(e.a,e.b),e,n)),f=r.map(e=>{let t=zd(e.a,e.b)||1;return[(e.b[0]-e.a[0])/t,(e.b[1]-e.a[1])/t]}),p=new Ff,m=new Ff,h=!1;{let e=Math.max(1,Math.floor(r.length/2)),t=r[e-1],n=r[e];h=(n.a[0]-t.a[0])*f[e][1]-(n.a[1]-t.a[1])*f[e][0]<0}let g=.25,_=.012,v=e=>[1-(e+1)*g+_,1-e*g-_],[y,b]=v(0),[x,S]=v(1),[C,w]=v(2),[T,E]=v(3),D=2.45,O=.3,k=1.35,A=.9,j=(e,t,n)=>[r[e].a[0]+f[e][0]*t,n,-(r[e].a[1]+f[e][1]*t)],M=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],N=e=>typeof t.fill==`function`?t.fill(r[e],e):t.fill??0,P=0;for(let e=0;e<r.length-1;e++){let t=d[e],s=d[e+1];if(!t||!s)continue;let g=Math.floor((t.d1-t.d0)/a+.15),_=Math.floor((s.d1-s.d0)/a+.15),v=Math.min(g,_);if(v<1)continue;let F=(t.y1-t.y0)/Math.max(1,t.d1-t.d0),I=(s.y1-s.y0)/Math.max(1,s.d1-s.d0),ee=u(e,r[e]),L=u(e+1,r[e+1]),te=N(e),ne=N(e+1),re=Math.atan2(-(f[e][0]+f[e+1][0]),f[e][1]+f[e+1][1]),ie=J(e*.37+l*3.1);for(let r=0;r<v;r++){let u=t.y0+r*a*F,d=u+a*F,f=s.y0+r*a*I,g=f+a*I,_=t.d0+r*a,v=s.d0+r*a,N=Math.hypot(j(e,_,0)[0]-j(e+1,v,0)[0],j(e,_,0)[2]-j(e+1,v,0)[2]);if(N<2.5)continue;let ae=ee?Math.min(.45,c/2/N):0,R=1-(L?Math.min(.45,c/2/N):0),z=(t,n,r,i=1)=>M(j(e,_+t,(i?d:u)+n),j(e+1,v+t,(i?g:f)+n),r),oe=N*(R-ae),se=Math.max(1,Math.floor(oe/o)),ce=se/4,le=(e,t,n,r,i,a,o=p,s=ce)=>h?o.quad(t,e,r,n,s,0,i,a):o.quad(e,t,n,r,0,s,i,a);if(i===`chair`){r===0&&le(z(0,0,ae,0),z(0,0,R,0),z(0,0,R),z(0,0,ae),T,E),le(z(0,0,ae),z(0,0,R),z(a-O,0,R),z(a-O,0,ae),y,b),le(z(a-O,0,ae),z(a-O,0,R),z(a-O,D,R),z(a-O,D,ae),x,S);let e=a*(F+I)/2;le(z(a,e,R),z(a,e,ae),z(a-O,D,ae),z(a-O,D,R),C,w)}else{le(z(0,0,ae,0),z(0,0,R,0),z(0,0,R),z(0,0,ae),T,E),le(z(0,0,ae),z(0,0,R),z(a,0,R),z(a,0,ae),y,b);let e=a-A-.35;le(z(e,0,ae),z(e,0,R),z(e,k,R),z(e,k,ae),C,w),le(z(e,k,ae),z(e,k,R),z(e+A,k,R),z(e+A,k,ae),x,S),le(z(e+A,k,R),z(e+A,k,ae),z(e+A,0,ae),z(e+A,0,R),C,w)}for(let[e,t,n]of[[ee,0,ae],[L,R,1]])!e||n-t<1e-4||(le(z(0,0,t,0),z(0,0,n,0),z(0,0,n),z(0,0,t),.02,.1,m,.2),le(z(0,0,t),z(0,0,n),z(a,0,n),z(a,0,t),.1,.36,m,.2));if(n&&(te>0||ne>0)){let t=i===`chair`?a-O-.72:a-.35-A*.5,o=i===`chair`?1.3:k;for(let i=0;i<se;i++){let a=ae+(R-ae)*(i+.5)/se,s=J(e*131.3+r*17.7+i*3.9+l*7.1),c=J(e*13.1+r*5.3+Math.floor(i/3)*9.7+l);if(s>Ld(te,ne,a)*(.82+.3*ie)+(c-.5)*.3)continue;let u=z(t,o,a);n.add(u[0],u[1],u[2],re+(J(s*91.7)-.5)*.5,s),P++}}}}let F=p.build();F&&e(t.feature,F,Nf(i,t.color,s),{cast:!1});let I=m.build();return I&&e(t.feature,I,Pf(s),{cast:!1}),P}function Lf(e){return e<1946?{cloth:[[`#26272b`,20],[`#1f2531`,12],[`#3a3029`,10],[`#4b4c50`,12],[`#5f5a50`,8],[`#e8e4d8`,22],[`#d2cbb6`,8],[`#7a7466`,5],[`#8a2f2a`,1],[`#c9c2b0`,2]],hat:[[`#d8c79a`,34],[`#e6dcc0`,10],[`#3a3632`,22],[`#56524a`,16],[`#8a8274`,10],[`#ece8dc`,8]],hatShare:e<1930?.9:.8,brim:!0}:e<1966?{cloth:[[`#efece2`,46],[`#dfe4ea`,8],[`#c8d4e2`,6],[`#e6d9a8`,4],[`#2a2c31`,10],[`#3f4650`,6],[`#6a6258`,5],[`#a33a34`,4],[`#3f6a8c`,4],[`#d9a9a0`,3],[`#55705a`,4]],hat:[[`#d8c79a`,30],[`#55524a`,26],[`#ece8dc`,24],[`#2c2a28`,20]],hatShare:e<1956?.45:.25,brim:!0}:e<1990?{cloth:[[`#efece4`,26],[`#1f4fa0`,12],[`#c62a2f`,9],[`#e6c341`,7],[`#e0813a`,4],[`#4a8a55`,5],[`#7fb2dc`,8],[`#3a4c6e`,8],[`#b99872`,6],[`#8a5a3c`,4],[`#d9a3b4`,3],[`#2a2a2e`,5],[`#a8a8a8`,3]],hat:[[`#1d3f8f`,50],[`#f0ede4`,22],[`#c2202a`,12],[`#d8c79a`,16]],hatShare:.22,brim:!1}:{cloth:[[`#0e3386`,30],[`#f1eee6`,20],[`#cc3433`,9],[`#9aa3ad`,9],[`#23262c`,8],[`#6fa0d8`,7],[`#1b2a4e`,6],[`#3f7a4d`,2],[`#e3c24a`,2],[`#d98a3a`,2],[`#b58aa8`,2],[`#7a5a40`,3]],hat:[[`#0e3386`,62],[`#f1eee6`,14],[`#cc3433`,10],[`#1b1d22`,14]],hatShare:.4,brim:!1}}var Rf=[`#2a2018`,`#3c2c1c`,`#151312`,`#5a4630`,`#8a6a3e`,`#b9a98a`,`#9a9a98`,`#70401e`],zf=[`#e6b99a`,`#dca887`,`#c98f6c`,`#f0c8ac`,`#a8714e`,`#7a5238`,`#e2b08e`,`#d49a78`];function Bf(e,t){let n=0;for(let[,t]of e)n+=t;let r=t*n;for(let[t,n]of e)if(r-=n,r<=0)return t;return e[0][0]}var Vf=typeof matchMedia==`function`&&matchMedia(`(pointer: coarse)`).matches,Hf=new Map;function Uf(e){let t=e?`brim`:`plain`,n=Hf.get(t);if(n)return n;let r=[],i=[],a=(e,t,n,a)=>{r.push(...e,...t,...n),i.push(...a,...a,...a)},o=(e,t,n,r,i)=>{a(e,t,n,i),a(e,n,r,i)},s=.5,c=.64,l=.4,u=.3,d=1.62,f=[1,0,0],p=[[-.5,0,l],[s,0,l],[s,0,-.4],[-.5,0,-.4]],m=[[-.64,d,u],[c,d,u],[c,d,-.3],[-.64,d,-.3]];for(let e=0;e<4;e++)o(p[e],p[(e+1)%4],m[(e+1)%4],m[e],f);Vf||o(m[0],m[1],m[2],m[3],f);let h=.34,g=2.02,_=[0,2.343,0],v=[0,g-h*1.15,0];if(Vf){let e=[[h,1.68,0],[0,1.68,h],[-.34,1.68,0],[0,1.68,-.34]];for(let t=0;t<4;t++){let n=e[t],a=e[(t+1)%4];r.push(...a,...n,..._),i.push(0,1,0,0,1,0,0,0,1)}}else{let e=[[h,g,0],[0,g,h],[-.34,g,0],[0,g,-.34]];for(let t=0;t<4;t++){let n=e[t],r=e[(t+1)%4];a(r,n,_,[0,0,1]),a(n,r,v,n[2]+r[2]<0?[0,.35,.65]:[0,1,0])}}if(e){let e=.56,t=2.1;o([-.56,t,e],[e,t,e],[e,t,-.56],[-.56,t,-.56],[0,0,1])}let y=new Ar;return y.setAttribute(`position`,new G(r,3)),y.setAttribute(`color`,new G(i,3)),y.computeVertexNormals(),Hf.set(t,y),y}var Wf=null;function Gf(){if(Wf)return Wf;let e=new Ho({roughness:.92,metalness:0,vertexColors:!0});return e.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec3 iCloth;
attribute vec3 iSkin;
attribute vec3 iHat;`).replace(`#include <color_vertex>`,`#include <color_vertex>
	vColor.rgb = color.r * iCloth + color.g * iSkin + color.b * iHat;`)},e.customProgramCacheKey=()=>`crowd-v1`,Wf=e,e}var Kf=class{year;m=[];cloth=[];skin=[];hat=[];pal;tmp=new Fn;total=0;avoid=[];clear=17;constructor(e){this.year=e,this.pal=Lf(e)}add(e,t,n,r,i){for(let r of this.avoid)if((r.x-e)**2+(r.y-t)**2+(r.z-n)**2<this.clear*this.clear)return;let a=.9+J(i*51.3)*.2,o=a*(.88+J(i*77.7)*.22),s=Math.cos(r)*a,c=Math.sin(r)*a;this.m.push(s,0,-c,0,0,o,0,0,c,0,s,0,e,t,n,1);let l=(e,t,n)=>{this.tmp.set(t);let r=1-n/2+J(i*33.3+e.length)*n;e.push(this.tmp.r*r,this.tmp.g*r,this.tmp.b*r)};l(this.cloth,Bf(this.pal.cloth,J(i*19.9)),.25),l(this.skin,zf[Math.floor(J(i*29.3)*zf.length)],.15);let u=J(i*43.1)<this.pal.hatShare;l(this.hat,u?Bf(this.pal.hat,J(i*61.7)):Rf[Math.floor(J(i*67.3)*Rf.length)],.2)}flush(e,t){let n=this.m.length/16;if(!n)return;let r=Uf(this.pal.brim).clone();r.setAttribute(`iCloth`,new wi(new Float32Array(this.cloth),3)),r.setAttribute(`iSkin`,new wi(new Float32Array(this.skin),3)),r.setAttribute(`iHat`,new wi(new Float32Array(this.hat),3));let i=new Mi(r,Gf(),n);i.instanceMatrix.array.set(this.m),i.instanceMatrix.needsUpdate=!0,i.userData.feature=t,i.name=`crowd`,i.castShadow=!1,i.receiveShadow=!0,i.raycast=()=>{},i.computeBoundingSphere(),i.frustumCulled=!0,e.add(i),this.total+=n,this.m=[],this.cloth=[],this.skin=[],this.hat=[]}},qf={o:[66,-4],rot:-Math.asin(.0842)};function Jf(e){e.position.set(qf.o[0],0,-qf.o[1]),e.rotation.y=qf.rot}var Yf=298,Xf=364,Zf=100;function Qf(){let e=[];for(let t=0;t<=8;t++){let n=270-230*t/8;e.push([[-58,n],[-158,n]])}for(let t=1;t<10;t++){let n=Math.PI+Math.PI/2*(t/10);e.push([[40+98*Math.cos(n),40+98*Math.sin(n)],[40+198*Math.cos(n),40+198*Math.sin(n)]])}for(let t=0;t<=8;t++){let n=40+245*t/8;e.push([[n,-58],[n,-158]])}return e.map((t,n)=>({a:t[0],b:t[1],t:n/(e.length-1)}))}function $f(e){return e===1914?[[-58,302],[-24,303],[41,304],[75,334],[150,327],[Yf,322],[Yf,252],[262,252],[262,132],[Yf,132],[Yf,-58]]:[[-58,327],[244,327],[256,346],[294,318],[Yf,318],[Yf,-58]]}function ep(e,t){let n=new On;n.name=`park-`+e,Jf(n);let r=(e,t,r,i={})=>{let a=new bi(t,r);return a.userData.feature=e,a.castShadow=i.cast??!0,a.receiveShadow=i.receive??!0,n.add(a),a},i=bp(3885636),a=_p(`old`),o=yp(`#2b3028`),s=new Kf(e),c=Y({color:0xf2efe4}),l=Qf(),u=$f(e),d=[...l.map(e=>e.a),[Yf,-58],...u.slice().reverse()];r(`field`,Hd(d,0,560,[qd,qd]),Y({map:Yd(e,d),roughness:1}),{cast:!1}),kp(n,!1,{year:e,lf:u[0][1],rf:Yf});let f=28.5;r(`lowerDeck`,q(l,()=>[[0,0],[0,4],[.6,4]],[8,8]),yp(`#2b3028`)),r(`lowerDeck`,q(l,()=>[[.1,4],[.1,6.6]],[6,2.6]),xp(`rail-early`,bf(`#3b4a44`)),{cast:!1}),r(`lowerDeck`,q(l,()=>[[.6,3.9],[20,7.6-.12],[23,7.6-.12],[98,28.38]],[10,10]),vp(`#a9a497`));let p={kind:`chair`,color:`#3f4a3c`,tread:`#a9a497`,year:e,feature:`lowerDeck`,stations:l};If(r,{...p,span:()=>({d0:.8,y0:4.144,d1:20,y1:7.6}),fill:.9,seed:41},s),If(r,{...p,span:()=>({d0:23,y0:7.6,d1:97.5,y1:f}),fill:.86,seed:43},s),s.flush(n,`lowerDeck`),Np(r(`facade`,q(l,()=>[[Zf,38.5],[Zf,0]],[19.5,9999]),Y({map:Qd(1923)})));let m=gp(`roofEarly`,()=>new Ho({map:Ef(`#55584f`),roughness:.9,side:2}));r(`roof`,q(l,()=>[[6,38.5],[6,41],[52,49],[102,42],[102,41],[52,47.8],[6,38.5]],[28,40]),m),r(`roof`,q(l,()=>[[5.8,38.4],[5.8,41.2]],[20,3]),Y({color:0xd9d6cc}));let h=[],g=[],_=[],v=new wp;l.forEach((e,t)=>{let n=zd(e.a,e.b),r=[(e.b[0]-e.a[0])/n,(e.b[1]-e.a[1])/n],i=(t,n,i,a,o)=>{let s=new aa(a,a,i-n,6);s.translate(e.a[0]+r[0]*t,(n+i)/2,-(e.a[1]+r[1]*t)),o.push(s)};i(32,11,45,.4,h),i(98,f,42.5,.45,h);{let t=(t,n)=>[e.a[0]+r[0]*t,n,-(e.a[1]+r[1]*t)];v.quad(t(7,35.8),t(52,42.6),t(52,47.6),t(7,40.6),0,6,0,1),v.quad(t(52,42.6),t(101,36.4),t(101,41.2),t(52,47.6),0,6,0,1)}if(t%2==0&&i(10,5.8,40,.35,h),t%1==0&&t>0&&t<l.length-1&&g.length<22){i(7,41,53,.12,g);let t=new Do(4.5,2.6);t.rotateY(Math.atan2(r[0],r[1])),t.translate(e.a[0]+r[0]*7+r[1]*2.3,51.6,-(e.a[1]+r[1]*7-r[0]*2.3)),_.push(t)}}),r(`roof`,Md(h),i),r(`roof`,v.build(),xp(`truss-early`,xf(`#3b4a44`),{depthWrite:!0,transparent:!1,alphaTest:.5}),{cast:!1}),r(`roof`,Md(g),c,{cast:!1}),r(`roof`,Md(_),gp(`usflag`,()=>new Ho({map:Af(),side:2,roughness:.9})),{cast:!1});for(let e of[l[0],l[l.length-1]]){let t=zd(e.a,e.b),n=[(e.b[0]-e.a[0])/t,(e.b[1]-e.a[1])/t],i=(t,r)=>Id(e.a[0]+n[0]*t,e.a[1]+n[1]*t,r),a=new Ar().setFromPoints([i(6,38.5),i(52,47.8),i(102,41),i(0,0),i(0,4),i(Zf,f),i(0,0),i(Zf,f),i(Zf,0)]);a.computeVertexNormals(),r(`lowerDeck`,a,new Ho({color:0xcfcabb,side:2,roughness:1}))}let y=l.filter(e=>e.t>=.43&&e.t<=.57);r(`pressBox`,q(y,()=>[[10,41.8],[10,49],[24,50.5],[24,44.4]],[8,8]),Y({color:9276032,roughness:.9})),r(`pressBox`,q(y,()=>[[9.9,44],[9.9,47.6]],[4,4]),Y({color:1777442}),{cast:!1});for(let e of[0,1]){let t=l.filter(t=>e===0?t.a[0]<-50&&t.a[1]>=46&&t.a[1]<=100:t.a[1]<-50&&t.a[0]>=46&&t.a[0]<=100);t.length>1&&(r(`dugouts`,q(t,()=>[[-9,3.4],[-9,4.2],[0,4.6]],[10,10]),Y({color:4869956})),r(`dugouts`,q(t,()=>[[-.3,.05],[-.3,4.4]],[10,10]),gp(`dark`,()=>Y({color:1382426,roughness:1})),{cast:!1}))}r(`lowerDeck`,q(y.slice(1,-1),()=>[[-1,4],[-1,30]],[2,2]),xp(`net-early`,vf(`net`,`#5c6a60`,8,1.6,.75),{roughness:.8}),{cast:!1});let b=(e,t,n,r=10)=>Array.from({length:r+1},(i,a)=>e(t+(n-t)*a/r)),x=(e,t,n,i,a=`streetWall`,o=1.3)=>r(a,q(e.map((n,r)=>({a:n,b:[n[0]+t[0]*o,n[1]+t[1]*o],t:r/(e.length-1)})),()=>[[0,0],[0,n],[o,n],[o,0]],[8,8]),i);x(b(e=>[Yf,e],-118,Xf),[1,0],12,a),e>=1916&&r(`streetWall`,q(b(e=>[Yf,e],0,318).map((e,t,n)=>({a:e,b:[e[0]+1,e[1]],t:t/(n.length-1)})),()=>[[.3,12],[.3,22]],[2,2]),xp(`screen-early`,vf(`scr`,`#8b958c`,6,2,.9),{roughness:.7}),{cast:!1});let S=Y({map:Xd(`#7d6f58`,`#8f8a7c`)}),C=(e,r,i,a)=>{let o=new On;o.position.copy(Id(e[0],e[1],0)),o.rotation.y=a;let s=new bi(new ra(r,i,2.5),Y({color:1849900,map:Cf(`#e9ece8`,`board`)}));s.position.set(0,i/2,-1.3);let c=new bi(new Do(r,i),Y({map:nf(t.home,t.vis)}));c.position.set(0,i/2,0),o.add(s,c),o.traverse(e=>{e.isMesh&&(e.userData.feature=`oldScoreboard`,e.castShadow=!0)}),n.add(o)},w=(e,t)=>{r(`oldScoreboard`,new aa(.4,.6,t,8),c).position.copy(Id(e[0],e[1],t/2)),r(`oldScoreboard`,new Do(14,8),gp(`usflag`,()=>new Ho({map:Af(),side:2,roughness:.9})),{cast:!1}).position.copy(Id(e[0]+7,e[1],t-5))};if(x(b(e=>[-58.4,e],262,u[0][1]+.5,4),[-1,0],e===1914?9:12,o,`oldFence`,.6),e===1914){let t=u.slice(0,6);for(let e=0;e<t.length-1;e++){let n=t[e],i=t[e+1],a=zd(n,i),s=new ra(a,9,.5),c=s.attributes.uv;for(let e=0;e<c.count;e++)c.setX(e,c.getX(e)*a/8);let l=r(`oldFence`,s,o);l.position.copy(Id((n[0]+i[0])/2,(n[1]+i[1])/2,4.5)),l.rotation.y=Math.atan2(i[1]-n[1],i[0]-n[0])}Ap(r,`oldBleachers`,b(e=>[262,e],252,132,12),b(e=>[297,e],252,132,12),3,15,S,a,12,{year:e,crowd:s,color:`#8f7d60`,seed:47}),s.flush(n,`oldBleachers`),C([62,300],40,30,0),w([288,316],78)}else x(b(e=>[e,Xf],-118,Yf),[0,1],12,a),Ap(r,`oldBleachers`,b(e=>[e,327],-58,244,26),b(e=>[e,363],-58,244,26),3,17,S,a,12,{year:e,crowd:s,color:`#8f7d60`,seed:47}),s.flush(n,`oldBleachers`),C([277,334],42,30,Math.atan2(-277,334)+Math.PI),w([262,300],78);for(let e of[[-.5,u[0][1]],[297.5,-.5]])r(`foulPoles`,new aa(.3,.4,30,8),c).position.copy(Id(e[0],e[1],15));return n}var tp=[[[-4,364.6],[-186,379.9]],[[-6,300],[-190,300]],[[-9,235],[-196,235]],[[-24,162],[-212,165]],[[-46,138],[-217,125]],[[-50,62],[-218,62]],[[-52,0],[-218,-22]],[[-51,-30],[-206,-100]],[[-43,-43],[-157,-157]],[[-30,-51],[-100,-203]],[[0,-52],[-22,-219]],[[62,-50],[67,-223]],[[138,-46],[132,-210]],[[162,-24],[192,-194]],[[235,-9],[258,-177]],[[300,-6],[312,-163]],[[361.4,-4],[351.4,-150]]];function np(){let e=Bd(tp.map(e=>e[0]),6),t=Bd(tp.map(e=>e[1]),6);return e.map((n,r)=>({a:n,b:t[r],t:r/(e.length-1)}))}function rp(){return[[0,355],[87,346],[98,337],...Bd([[98,337],[250,302],[282,284],[309,259],[327,228],[336,192],[339,96]],5).slice(5,26),[339,96],[352,83],[353,0]]}var ip=e=>({W0:e>=2015?382:e>=2006?374:366,S0:e>=2015?378:e>=2006?371:363});function ap(e){let{W0:t,S0:n}=ip(e);return(e,r)=>{let i=r[1]+.084*r[0]>.001?(t-.084*e[0]-e[1])/(r[1]+.084*r[0]):1/0,a=r[0]-.07*r[1]>.001?(n+.07*e[1]-e[0])/(r[0]-.07*r[1]):1/0,o=Math.min(i,a);return[e[0]+r[0]*o,e[1]+r[1]*o]}}function op(e){let t=Vd(rp(),14),n=ap(e);return t.map((e,r)=>{let i=Math.atan2(e[1],e[0]),a=Ot.smoothstep(i,.62,.86),o=Ld(.07,Math.PI/2+.084,a);return{a:e,b:n(e,[Math.cos(o),Math.sin(o)]),t:r/(t.length-1)}})}var sp=(e,t=0)=>364-.084*e-t,cp=(e,t=0)=>361+.07*e-t,lp=45,up=e=>e<=1925?[0,235]:[157,235],dp=[62,297],fp=[[294,328],[322,300]];function pp(e){let[t,n]=up(e);return[...t>0?[[0,sp(0)],[t,sp(t)],[t,sp(t,lp)]]:[[0,sp(0,lp)]],[n,sp(n,lp)],fp[0],fp[1],[cp(dp[1],lp),dp[1]],[cp(dp[0],lp),dp[0]],[cp(dp[0]),dp[0]],[cp(0),0]]}function mp(e=2025){let t=np().map(e=>e.a);if(e<1937){let n=pp(e);return[...t.filter(e=>e[0]<cp(0)-1),...n.slice().reverse()]}return[...t,...rp().slice().reverse()]}var Y=e=>new Ho({roughness:.9,metalness:0,...e}),hp=new Map;function gp(e,t){let n=hp.get(e);return n||(n=t(),hp.set(e,n)),n}var _p=e=>gp(`brick`+e,()=>Y({map:ff(e),normalMap:pf(),normalScale:new U(.7,.7),roughness:.93})),vp=(e,t=.95)=>gp(`conc`+e+t,()=>Y({map:wf(e),normalMap:Tf(),normalScale:new U(.35,.35),roughness:t})),yp=e=>gp(`plank`+e,()=>Y({map:Cf(e),roughness:.9})),bp=e=>gp(`steel`+e,()=>Y({color:e,roughness:.55,metalness:.35,normalMap:Tf(),normalScale:new U(.15,.15)})),xp=(e,t,n={})=>gp(`alpha`+e,()=>new Ho({map:t,transparent:!0,alphaTest:.08,side:2,roughness:.6,depthWrite:!1,...n})),Sp=e=>{let t=zd(e.a,e.b)||1;return{D:t,dir:[(e.b[0]-e.a[0])/t,(e.b[1]-e.a[1])/t]}};function Cp(e,t){if(e<1923)return ep(e,t);let n=new On;n.name=`park-`+e;let r=(e,t,r,i={})=>{let a=new bi(t,r);return a.userData.feature=e,a.castShadow=i.cast??!0,a.receiveShadow=i.receive??!0,n.add(a),a},i=(e,t,n,i,a,o,s)=>{let c=r(e,new ra(t,n,i),s);return c.position.copy(a),c.rotation.y=o,c},a=e>=1990,o=e<1937,s=e>=1960?2046508:2902586,c=bp(s),l=gp(`dark`,()=>Y({color:1382426,roughness:1})),u=gp(`white`,()=>Y({color:0xf4f2ea})),d=new Kf(e);d.avoid=Object.values(Fp).map(e=>Id(...e.pos));let f=e>=1990?`#235c40`:e>=1970?`#2a5a40`:`#2f4f3a`,p=a?`#9a978d`:`#8f8b7f`,m=mp(e);r(`field`,Hd(m,0,560,[qd,qd]),Y({map:Yd(e,m),roughness:1}),{cast:!1});{let t=o?pp(e):null;kp(n,a,{year:e,lf:t?t[0][1]:355,rf:t?t[t.length-1][0]:353,pens:e>=1937&&e<2017})}if(o)jp(n,e,t,r,d);else{let i=op(e),a=e=>e.a[1]>340&&e.a[0]<92||e.a[0]>345&&e.a[1]<90,o=11.5,s=e<=1937?.06:e===1938?.4:e<1941?.7:1;r(`wall`,q(i,()=>[[0,0],[0,o],[1.2,o]],[8,8]),_p(`wall`)),r(`wall`,q(i,()=>[[-.15,11.4],[-.15,11.75],[1.35,11.75],[1.35,11.4]],[10,2]),vp(`#b9b2a2`));let l=[0];for(let e=1;e<i.length;e++)l.push(l[e-1]+zd(i[e-1].a,i[e].a));let f=e=>{let t=0;for(let n=1;n<i.length;n++)e(i[n])<e(i[t])&&(t=n);return t},p=[],m=(e,t,n,a,o,s=`wall`,c=.1)=>{let u=i[e],{dir:d}=Sp(u),f=e>0&&e<i.length-1?[i[e+1].a[0]-i[e-1].a[0],i[e+1].a[1]-i[e-1].a[1]]:[-d[1],d[0]],m=[-f[1],f[0]],h=Math.hypot(m[0],m[1])||1,g=m[0]*-d[0]+m[1]*-d[1]>0?[m[0]/h,m[1]/h]:[-m[0]/h,-m[1]/h],_=r(s,new Do(t,n),o,{cast:!1});_.position.copy(Id(u.a[0]+g[0]*c,u.a[1]+g[1]*c,a)),_.rotation.y=Math.atan2(g[0],-g[1]),p.push({at:l[e],w:t+2.5,h:a+n/2+1.2})},h=gp(`door`+(e>=1984),()=>Y({map:Cf(e>=1984?`#2c5a41`:`#6b3a2c`,`door`),roughness:.8}));for(let e of[[44,350],[128,331],[214,311],[313,252],[338,150],[352,46]])m(f(t=>zd(t.a,e)),7.5,8.6,4.3,h);{let t=e>=1981?`#f2c230`:`#f4f2ea`,n=e>=1946&&e<1981?3.6:4.6,r=f(e=>e.a[1]>e.a[0]*1.6&&e.a[0]>110?Math.abs(Math.hypot(e.a[0],e.a[1])-368):99),i=f(e=>e.a[0]>e.a[1]*1.6&&e.a[1]>110?Math.abs(Math.hypot(e.a[0],e.a[1])-368):99),a=f(e=>Math.abs(Math.atan2(e.a[1],e.a[0])-Math.PI/4));for(let[e,o]of[[f(e=>zd(e.a,[14,354])),`355`],[r,`368`],[a,`400`],[i,`368`],[f(e=>zd(e.a,[353,14])),`353`]])m(e,5.6,2.6,n,gp(`num`+o+t,()=>new Ho({map:Sf(o,t),transparent:!0,alphaTest:.3,roughness:.8})))}s>.8?r(`wall`,Op(i,l,o,p),gp(`ivy`,()=>Y({map:mf(),normalMap:hf(),normalScale:new U(1.3,1.3),roughness:.82}))):r(`wall`,q(i,()=>[[-.12,0],[-.12,o]],[16,o]),gp(`ivyY`+s,()=>new Ho({map:gf(s),transparent:!0,alphaTest:.35,roughness:.9})),{cast:!1});for(let t of Pp(i,a)){let n=t[0].a[0]<200,i=e>=2015?18:n?15.92:15.5;r(`wall`,q(t,()=>[[.1,11.75],[.1,i],[.6,i],[.6,11.75]],[8,8]),e>=2015?gp(`signband`,()=>Y({color:1845796,roughness:.7,metalness:.2})):yp(`#2d5a41`))}if(r(`bleachers`,q(i,()=>[[.9,11.75],[.9,14.4]],[6,2.65]),xp(`rail-g`,bf(`#27503b`)),{cast:!1}),e>=1970)for(let t of Pp(i,t=>e>=1985||!a(t)))r(`basket`,q(t,()=>[[0,9.5],[-3.5,12.1]],[1.6,1.6]),xp(`basket`,yf(`#2f5a45`,.95),{roughness:.5,metalness:.4}),{cast:!1}),r(`basket`,q(t,()=>[[-3.62,12],[-3.62,12.28],[-3.38,12.28],[-3.38,12]],[4,4]),bp(2774080),{cast:!1});let g=[357,307],_=i.reduce((e,t)=>zd(t.a,g)<zd(e.a,g)?t:e).a,v=e>=2006?.46:.42,y=12.3,b=e>=2015?33:e>=2006?27:24,x=t=>e>=1985||!a(t),S=(e,t)=>{let n=Math.min(e-4,5+(b-y)/v),r=y+Math.max(0,n-5)*v,i=1-Ot.smoothstep(zd(t.a,_),42,100),a=Math.min(r+(50-r)*i,r+Math.max(0,e-8-n)*.62);return{dM:n,hM:r,hB:a,two:!(e-8-n<6||a-r<1.5)}},C=(e,t)=>{if(!x(t))return[[1.2,8.5],[1.3,8.5],[e-1.1,8.5],[e-1,8.5]];let{dM:n,hM:r,hB:i,two:a}=S(e,t);return a?[[1.2,y],[n,r],[n+4,r],[e-4,i]]:[[1.2,y],[n,r],[n+.1,r],[e-4,r]]},w=(e,t)=>{let n=C(e,t);return n[n.length-1][1]},T=e=>e.map(e=>[e[0],e[1]-.12]),E=vp(`#a9a497`);for(let e of Pp(i,x))r(`bleachers`,q(e,(e,t)=>T(C(e,t)),[10,10]),E);for(let e of Pp(i,e=>!x(e)))r(`bleachers`,q(e,C,[10,10]),vp(`#b8b3a7`));let D=t=>e>=1952&&t.a[0]>262&&t.a[0]<322&&t.a[1]>240,O=e>=1967&&e<=1981||e>=1997,k={kind:`bench`,color:e>=1990?`#2f6a4c`:e>=1944?`#4c6a3c`:`#6b3f30`,tread:`#a9a497`,year:e,seed:3},A=(e,t)=>{if(!x(t))return null;let{dM:n,hM:r}=S(e,t);return n-2<5?null:{d0:2,y0:y+.8*v,d1:n,y1:r}};if(If(r,{...k,feature:`bleachers`,stations:i,span:(e,t)=>D(t)?null:A(e,t),fill:.9},d),If(r,{...k,feature:`bleachers`,stations:i,span:(e,t)=>{if(!x(t))return null;let{dM:n,hM:r,hB:i,two:a}=S(e,t);return a?{d0:n+4,y0:r,d1:e-4.3,y1:i}:null},fill:.86,seed:5},d),d.flush(n,`bleachers`),e>=1952){let t=Pp(i,D);if(!O)If(r,{...k,feature:`battersEye`,stations:i,span:(e,t)=>D(t)?A(e,t):null,fill:0});else if(e<=1981)for(let e of t)r(`battersEye`,q(e,(e,t)=>C(e,t).slice(0,2).map(e=>[e[0],e[1]+.3]),[6,6]),gp(`astro`,()=>Y({color:3115589,map:wf(`#e8f2e6`,`turf`),roughness:1})));else{let i=e>=2006;for(let e of t){r(`battersEye`,q(e,(e,t)=>{let[n,r]=C(e,t);return i?[[n[0],n[1]+.2],[n[0]+7,n[1]+.6],[n[0]+7,n[1]+4],[r[0],r[1]+6.5],[r[0]+.4,r[1]]]:[[n[0],n[1]+.2],[r[0],r[1]+.2]]},[9,5]),i?gp(`eyeGlass`,()=>Y({color:1919544,roughness:.22,metalness:.45,map:kf()})):gp(`eyeBed`,()=>Y({color:2046500,roughness:1})));let t=[];for(let n=0;n<e.length-1;n++){let r=e[n],a=e[n+1],{D:o,dir:s}=Sp(r),[c,l]=C(o,r),u=zd(r.a,a.a),d=i?c[0]+6:l[0]-1;for(let e=c[0]+1.5;e<d;e+=3.3)for(let o=0;o<u;o+=3.4){let d=J(e*7.1+o*3.3+n*11.9),f=o/u,p=1.9+d*.9,m=Ld(r.a[0],a.a[0],f)+s[0]*e,h=Ld(r.a[1],a.a[1],f)+s[1]*e,g=c[1]+(e-c[0])*(i?.06:(l[1]-c[1])/(l[0]-c[0]))+.9;t.push(p,0,0,0,0,p*(.7+d*.4),0,0,0,0,p,0,m,g,-h,1)}}if(t.length){let e=new Mi(Ep(),gp(`juniper`,()=>Y({map:Df(),roughness:1})),t.length/16);e.instanceMatrix.array.set(t),e.userData.feature=`battersEye`,e.castShadow=!1,e.receiveShadow=!0,n.add(e)}}}}let j=_p(e>=2015?`new`:`old`);r(`bleachers`,q(i,(e,t)=>[[e-4,w(e,t)],[e-4,w(e,t)+3.5],[e,w(e,t)+3.5],[e,0]],[8,8]),j);for(let e of[i[0],i[i.length-1]]){let t=zd(e.a,e.b),n=[(e.b[0]-e.a[0])/t,(e.b[1]-e.a[1])/t],i=w(t,e),a=[[0,0],[0,o],[t,i+3.5],[t,0]].map(t=>Id(e.a[0]+n[0]*t[0],e.a[1]+n[1]*t[0],t[1])),s=new Ar().setFromPoints([a[0],a[1],a[2],a[0],a[2],a[3]]);s.computeVertexNormals(),r(`bleachers`,s,new Ho({color:8014394,side:2,roughness:1}))}{let r=[-.76,-.65],i=new On;i.position.copy(Id(g[0],g[1],0)),i.rotation.y=Math.atan2(r[0],-r[1]);let a=e>=1944?1919543:6961963,o=gp(`sbBody`+a,()=>Y({color:a,roughness:.6,metalness:.25,normalMap:Tf(),normalScale:new U(.2,.2)})),s=new bi(new ra(75,27,7),o);s.position.set(0,71.5,-3.5);let l=new bi(new Do(75,27),Y({map:of(e,t.home,t.vis),roughness:.65,metalness:.15}));l.position.set(0,71.5,.06);let d=new bi(new Do(75,27),gp(`sbBack`+a,()=>Y({color:e>=1944?6265464:9067080,roughness:.6,metalness:.3,map:wf(`#e6e8e4`,`sheet`)})));d.position.set(0,71.5,-7.06),d.rotation.y=Math.PI,i.add(s,l,d);for(let e of[-32,-11,11,32])for(let t of[-1,-6]){let n=new bi(new ra(1.2,14,1.2),c);n.position.set(e,51,t),i.add(n)}for(let e of[-21.5,0,21.5])for(let t of[-1,1]){let n=new bi(new ra(24,.5,.5),c);n.position.set(e,51,-1),n.rotation.z=t*.52,i.add(n)}let f=new bi(new aa(.3,.45,44,8),u);f.position.set(0,107,-3.5);let p=new bi(new aa(.18,.18,26,6),u);p.rotation.z=Math.PI/2,p.position.set(0,112,-3.5),i.add(f,p);for(let e of[-1,1]){let t=new bi(new aa(.05,.05,14.3,4),u);t.position.set(e*6.5,115,-3.5),t.rotation.z=e*1.137,i.add(t)}let m=e=>gp(`flag`+e,()=>new Ho({color:e,side:2,roughness:.9}));{let e=new bi(new Do(7.5,4.4),gp(`usflag`,()=>new Ho({map:af(),side:2,roughness:.9})));e.position.set(3.9,126.4,-3.5),i.add(e)}if(e>=1938){let e=new Ar().setFromPoints([new W(0,.9,0),new W(0,-.9,0),new W(4.4,0,0)]);e.computeVertexNormals(),[[1920927,3811874,1710618,0xc4422f,3878778],[0xd7a82a,3108816,0xc8202f,0xf2efe4,1710618],[6954799,0xe0562a,1516351,1785743,0xf2efe4]].forEach((t,n)=>{let r=(n-1)*12.6,a=new bi(new aa(.04,.04,17,4),u);a.position.set(r,103.5,-3.5),n!==1&&i.add(a),t.forEach((t,n)=>{let a=new bi(e,m(t));a.position.set(r+.3,110-n*3.3,-3.5),a.rotation.z=-.12,i.add(a)})})}if(e>=1988)for(let e=0;e<8;e++){let t=e<4?-34+e*7.5:11.5+(e-4)*7.5,n=new bi(new ra(2.2,1.2,1.6),bp(0x9aa0a0));n.position.set(t,85.9,1.2),n.rotation.x=.5,i.add(n)}if(e>=1982){let e=new bi(new ra(30,5,1.5),Y({color:1315085}));e.position.set(0,55.1,-.8),i.add(e)}if(i.traverse(e=>{e.isMesh&&(e.userData.feature=`scoreboard`,e.castShadow=!0)}),e>=1941){let t=e>=1944?1919543:0xf2efe4,n=e>=1944?0xf4f2ea:2050614,r=89.4,s=new bi(new aa(9,9,5,28,1,!1,-.62,1.24),o);s.rotation.set(Math.PI/2,0,0),s.rotation.z=0,s.position.set(0,78.4,-2.6);let c=new bi(new aa(5,5,1.4,40),Y({color:t,roughness:.6}));c.rotation.x=Math.PI/2,c.position.set(0,r,-1);let l=new bi(new jo(5,.22,8,40),Y({color:a}));l.position.set(0,r,-.3);let u=Y({color:n,roughness:.5}),d=[s,c,l];for(let e=0;e<12;e++){let t=e/12*Math.PI*2,n=new bi(new ia(e%3==0?.34:.26,12),u);n.position.set(Math.sin(t)*4.1,r+Math.cos(t)*4.1,-.27),d.push(n)}let f=(e,t,n)=>{let i=new bi(new ra(t,e,.1),u);i.position.set(Math.sin(n)*e/2,r+Math.cos(n)*e/2,-.26),i.rotation.z=-n,d.push(i)};f(3.7,.3,.78),f(2.5,.42,1.05);for(let e of d)e.userData.feature=`clock`,e.castShadow=!0,i.add(e)}n.add(i)}}if(e>=2015){let e=(e,r,i,a,o,s)=>{let l=Rd(r,i,.5),u=zd(r,i),d=new On;d.position.copy(Id(l[0],l[1],0));let f=new W(i[0]-r[0],0,-(i[1]-r[1])).normalize();d.rotation.y=Math.atan2(-f.z,f.x);let p=new bi(new ra(u,a,6),gp(`vbBack`,()=>Y({color:0x9fb0a6,map:Ef(`#dfe6e0`),roughness:.6,metalness:.3})));p.position.set(0,o+a/2,0);let m=new bi(new ra(u+.6,a+.6,5),bp(2050614));m.position.set(0,o+a/2,.4);let h=new bi(new Do(u-3,a-3),new ci({map:cf(s,t.home,t.vis),toneMapped:!1}));h.position.set(0,o+a/2,3.05),d.add(p,m,h);for(let e of[-u/2+6,-u/6,u/6,u/2-6]){let t=new bi(new ra(2,o,2),c);t.position.set(e,o/2,-1),d.add(t)}for(let e of[-u/3,0,u/3])for(let t of[-1,1]){let n=new bi(new ra(Math.hypot(u/3-6,o*.7),.7,.7),c);n.position.set(e,o*.6,-1),n.rotation.z=t*Math.atan2(o*.7,u/3-6),d.add(n)}Id(0,0).sub(d.position).dot(new W(0,0,1).applyEuler(d.rotation))<0&&(d.rotation.y+=Math.PI),d.traverse(t=>{t.isMesh&&(t.userData.feature=e,t.castShadow=!0)}),n.add(d)};e(`videoLF`,[132,379],[226,371],42,44,`lf`),e(`videoRF`,[377,80],[372,13],34,30,`rf`)}{let t=o?pp(e):null,n=t?[[-.5,t[0][1]+.5],[t[t.length-1][0]+.5,-.5]]:[[-.5,355.5],[353.5,-.5]],i=o?40:100,a=gp(`pole`+o,()=>Y({color:o?0xf2efe4:0xf2c230,roughness:.45,metalness:.2}));for(let[t,s]of n)if(r(`foulPoles`,new aa(.35,.5,i,10),a).position.copy(Id(t,s,i/2)),!o){let n=new Do(2.4,i-22),a=n.attributes.uv;for(let e=0;e<a.count;e++)a.setXY(e,a.getX(e)*3,a.getY(e)*3*(i-22)/2.4);let o=r(`foulPoles`,n,xp(`polescreen`,vf(`pole`,`#f2c230`,4,5),{roughness:.5}),{cast:!1});if(o.position.copy(Id(t+(t<10?0:1.3),s+(t<10?1.3:0),11+i/2)),o.rotation.y=t<10?Math.PI/2:0,e>=1982){let n=t<10?e>=2009?3:1:e>=2009?3:+(e>=1987);for(let e=0;e<n;e++){let n=r(`foulPoles`,new Do(3.2,4.6),gp(`retired`+e,()=>new Ho({color:e%2?1916815:0xf2efe4,side:2,roughness:.9})),{cast:!1});n.position.copy(Id(t-(t<10?0:2),s-(t<10?2:0),i-4-e*5.4)),n.rotation.y=t<10?Math.PI/2:0}}}}let h=np(),g=e>=1928||e===1927?.02:9,_=e>=1928?.95:.5,v=e=>e.t>=g&&e.t<=_,y=.235,b=(t,n)=>n&&!v(n)&&e<1928?t-30:Math.min(120,t*.68),x=(e,t)=>3.6+b(e,t)*y,S=e=>e*.42,C=e=>e*.78,w=e=>50+(C(e)-S(e)-2)*.47,T=e=>w(e)+10,E=45.5,[D,O]=e>=2018?[72,138]:e>=1978?[44,110]:[50,96],k=e=>e.a[0]<0&&e.a[1]>=D&&e.a[1]<=O||e.a[1]<0&&e.a[0]>=D&&e.a[0]<=O,A=e=>3.6+e*y,j=(e,t)=>b(e,t)*.3;r(`lowerDeck`,q(h,()=>[[0,0],[0,3.6],[.7,3.6]],[8,8]),e>=1937?_p(`red`):yp(`#2f4a3a`)),r(`lowerDeck`,q(h,()=>[[.1,3.6],[.1,6.1]],[6,2.5]),xp(`rail-s`+s,bf(`#`+s.toString(16).padStart(6,`0`))),{cast:!1}),r(`lowerDeck`,q(h,(e,t)=>{let n=j(e,t),r=b(e,t);return[[.7,3.5],[n,A(n)-.12],[n+5,A(n)-.12],[n+5,A(n+5)-.12],[r,x(e,t)-.12]]},[10,10]),vp(p));let M={kind:`chair`,color:f,tread:p,year:e};If(r,{...M,feature:`lowerDeck`,stations:h,span:(e,t)=>{let n=j(e,t),r=k(t)?10:.8;return n-r<4?null:{d0:r,y0:A(r),d1:n,y1:A(n)}},fill:.86,seed:11},d),If(r,{...M,feature:`lowerDeck`,stations:h,span:(e,t)=>{let n=j(e,t)+5,r=b(e,t)-.6;return{d0:n,y0:A(n),d1:r,y1:A(r)}},fill:e=>.8-.12*Math.abs(2*e.t-1),seed:13},d),d.flush(n,`lowerDeck`),r(`lowerDeck`,q(h,(e,t)=>[[b(e,t),x(e,t)],[b(e,t),x(e,t)+.4],[e,x(e,t)+.4]],[10,10]),vp(`#9d988c`),{cast:!1}),i(`streetWall`,6.4,16,1.2,Id(-1.6,365.2,8),0,_p(`wall`)),i(`streetWall`,6.4,16,1.2,Id(362.2,-1.6,8),Math.PI/2,_p(`wall`)),Np(r(`facade`,q(h,e=>[[e,E],[e,0]],[19.5,9999]),gp(`facade`+Zd(e),()=>Y({map:Qd(e),normalMap:Tf(),normalScale:new U(.25,.25),roughness:.88}))));{let t=Zd(e),n=[0];for(let e=1;e<h.length;e++)n.push(n[e-1]+zd(Rd(h[e-1].a,h[e-1].b,.4),Rd(h[e].a,h[e].b,.4)));let i=[];for(let e=0,t=0;e*19.5<n[n.length-1];e++){for(;t<h.length-2&&n[t+1]<e*19.5;)t++;let r=(e*19.5-n[t])/(n[t+1]-n[t]),a=Rd(h[t].b,h[t+1].b,r),o=Sp(h[t]).dir,s=new ra(1.5,E,1.1);s.rotateY(Math.atan2(-o[0],o[1])),s.translate(a[0]+o[0]*.45,E/2,-(a[1]+o[1]*.45)),i.push(s)}r(`facade`,Md(i),bp(t===`o`?3099196:t===`g`?3820100:t===`p`?2046508:2050614)),t!==`o`&&t!==`p`&&r(`facade`,q(h,e=>[[e,12.6],[e+4.6,9.9],[e+4.6,9.5],[e,9.5]],[4,4]),gp(`tile`+t,()=>Y({map:jf(t===`r`?`#b4502f`:`#98482f`),roughness:.8}))),(t===`r`||t===`p`)&&r(`facade`,q(h,e=>[[e-.2,E],[e-.2,46],[e+.9,46],[e+.9,44.9],[e,44.9]],[10,2]),vp(`#d1d1d4`))}for(let e of[h[0],h[h.length-1]]){let t=zd(e.a,e.b),n=[(e.b[0]-e.a[0])/t,(e.b[1]-e.a[1])/t],i=(t,r)=>Id(e.a[0]+n[0]*t,e.a[1]+n[1]*t,r),a=b(t,e),o=new Ar().setFromPoints([i(0,0),i(0,3.6),i(a,x(t,e)),i(0,0),i(a,x(t,e)),i(a,0),i(a,0),i(a,39.5),i(t,39.5),i(a,0),i(t,39.5),i(t,0)]);o.computeVertexNormals(),r(`lowerDeck`,o,new Ho({color:0xb5b0a3,side:2,roughness:1}))}let N=gp(`roof`+a,()=>new Ho({map:Ef(a?`#4a4d4b`:`#3d403c`),normalMap:Tf(),normalScale:new U(.3,.3),roughness:.85,side:2})),P=[],F=new wp,I=(e,t,n,r,i=.45)=>{let a=zd(e.a,e.b),o=[(e.b[0]-e.a[0])/a,(e.b[1]-e.a[1])/a],s=new ra(i*1.7,r-n,i*1.7);s.rotateY(Math.atan2(-o[0],o[1])),s.translate(e.a[0]+o[0]*t,(n+r)/2,-(e.a[1]+o[1]*t)),P.push(s)},ee=(e,t,n,r,i,a)=>{let{dir:o}=Sp(e),s=(t,n)=>[e.a[0]+o[0]*t,n,-(e.a[1]+o[1]*t)];F.quad(s(t,n-a),s(r,i-a),s(r,i),s(t,n),0,Math.max(1,Math.round(Math.hypot(r-t,i-n)/(a*1.6))),0,1)};for(let t of Pp(h,t=>!v(t)&&e<1928)){let e=(e,t)=>x(e,t)+17;r(`roof`,q(t,(t,n)=>[[b(t,n)-90,e(t,n)+3],[b(t,n)-90,e(t,n)+5],[b(t,n)+2,e(t,n)+1],[b(t,n)+2,e(t,n)],[b(t,n)-90,e(t,n)+3]],[28,40]),N);for(let n=1;n<t.length-1;n+=3){let r=t[n],i=zd(r.a,r.b);I(r,b(i,r)-64,3.6+(b(i,r)-64)*y,e(i,r)+2.5),I(r,b(i,r),x(i,r),e(i,r)+.5),ee(r,b(i,r)-89,e(i,r)+3,b(i,r)+1,e(i,r),6)}}let L=h.filter(v);if(L.length>2){let t=gp(`fascia`+a,()=>Y({color:a?2046508:3824200,roughness:.6,metalness:.25,normalMap:Tf(),normalScale:new U(.2,.2)}));r(`upperDeck`,q(L,e=>[[S(e)-1.5,44],[S(e)-1.5,52.6],[S(e),52.6],[S(e),50]],[20,8]),t),r(`upperDeck`,q(L,e=>[[S(e)-1.2,52.6],[S(e)-1.2,54.2]],[6,1.6]),xp(`rail-s`+s,bf(`#`+s.toString(16).padStart(6,`0`))),{cast:!1});let i=e=>S(e)+(C(e)-S(e))*.36,o=(e,t)=>50+(t-S(e))*.47;r(`upperDeck`,q(L,e=>{let t=i(e);return[[S(e),49.88],[t,o(e,t)-.12],[t+4,o(e,t)-.12],[t+4,o(e,t+4)-.12],[C(e),w(e)-.12]]},[10,10]),vp(p));let c={...M,color:e>=1968?a?`#235c40`:`#2a5a40`:`#2f4f3a`,feature:`upperDeck`,stations:L,pitch:2.7},f=e=>.74-.3*Math.abs(2*e.t-1)**2;If(r,{...c,span:e=>{let t=i(e),n=S(e)+.6;return{d0:n,y0:o(e,n),d1:t,y1:o(e,t)}},fill:f,seed:17},d),If(r,{...c,span:e=>{let t=i(e)+4,n=C(e)-1.4;return{d0:t,y0:o(e,t),d1:n,y1:o(e,n)}},fill:e=>f(e)-.1,seed:19},d),d.flush(n,`upperDeck`),r(`upperDeck`,q(L,e=>[[S(e)-1.5,44],[C(e),w(e)-7]],[20,20],!0),l,{cast:!1}),Np(r(`upperDeck`,q(L,e=>[[C(e),T(e)],[C(e),49.5]],[13,9999]),gp(`arch`+$d(e),()=>Y({map:ef(e)})))),r(`upperDeck`,q(L,e=>[[C(e)-.6,w(e)],[C(e)-.6,T(e)]],[20,20]),gp(`deckRear`,()=>Y({color:3820100,roughness:1})));let m=e=>S(e)-2;r(`roof`,q(L,e=>[[m(e),T(e)-1.6],[m(e),T(e)],[C(e)+1.5,T(e)+1.5],[C(e)+1.5,T(e)],[m(e),T(e)-1.6]],[28,40]),N),r(`roof`,q(L,e=>[[m(e)-.15,T(e)-1.75],[m(e)-.15,T(e)+.2]],[20,2]),t,{cast:!1}),e<2016?r(`roof`,q(L,e=>[[C(e),54.5],[e+1.5,46],[e+1.5,45]],[28,40]),N):(r(`upperDeck`,q(L,e=>[[C(e),E],[e,E]],[10,10]),vp(`#aaa598`)),r(`upperDeck`,q(L,e=>[[e-.3,E],[e-.3,49.1]],[6,3.6]),xp(`rail-terrace`,bf(`#1f3a2c`)),{cast:!1}));for(let e=1;e<L.length-1;e++){let t=L[e],n=zd(t.a,t.b);if(e%4==2){let e=S(n)+(C(n)-S(n))*.5;I(t,e,50+(e-S(n))*.47,T(n)+.5,.4),ee(t,m(n)+1,T(n)-1.5,C(n),T(n)-.1,4.5)}if(e%2==0){let e=S(n)+3;I(t,e,3.6+e*y,46,.5),I(t,Math.min(b(n),C(n)-4),x(n)-1,w(n)-9,.5),ee(t,S(n)-1,44.4,C(n)-1,w(n)-7.2,3.6)}}{let e=[],t=[],n=[],i=[1916815,0xc62a2f,0xf2efe4,0xe3b93a,1845834,0xb3162c,3107404,0xf2efe4],a=new Fn;for(let r=3;r<L.length-2;r+=5){let o=L[r],{D:s,dir:c}=Sp(o),l=m(s)+1.2,u=T(s),d=o.a[0]+c[0]*l,f=o.a[1]+c[1]*l,p=new aa(.1,.14,11,5);p.translate(d,u+5.5,-f),e.push(p);let h=[-c[1],c[0]],g=5.2,_=.5+J(r)*.6;t.push(d,u+10.8,-f,d,u+8.4,-f,d+h[0]*g,u+9.6-_,-(f+h[1]*g)),a.setHex(i[r%i.length]);for(let e=0;e<3;e++)n.push(a.r,a.g,a.b)}if(e.length){r(`roof`,Md(e),u,{cast:!1});let i=new Ar;i.setAttribute(`position`,new G(t,3)),i.setAttribute(`color`,new G(n,3)),i.computeVertexNormals(),r(`roof`,i,gp(`pennants`,()=>new Ho({vertexColors:!0,side:2,roughness:.9})),{cast:!1})}}for(let e of[L[0],L[L.length-1]]){let t=zd(e.a,e.b),n=[(e.b[0]-e.a[0])/t,(e.b[1]-e.a[1])/t],i=(t,r)=>Id(e.a[0]+n[0]*t,e.a[1]+n[1]*t,r),a=new Ar().setFromPoints([i(S(t),44),i(S(t),50),i(C(t),w(t)),i(S(t),44),i(C(t),w(t)),i(C(t),w(t)-7),i(C(t),E),i(C(t),T(t)),i(C(t)-14,T(t))]);a.computeVertexNormals(),r(`upperDeck`,a,new Ho({color:4872786,side:2,roughness:1}))}let g=h.filter(e=>e.t>=.44&&e.t<=.56),_=gp(`glass`,()=>Y({map:rf(),roughness:.2,metalness:.5}));if(e>=1989?(r(`pressBox`,q(g,e=>[[C(e)-18,w(e)-4],[C(e)-18,T(e)-1],[C(e),T(e)-1]],[8,10]),_),r(`suites`,q(h.filter(e=>e.t>=.12&&e.t<=.88),e=>[[S(e)+9,36],[S(e)-1,36],[S(e)-1,44]],[10,7]),_)):e>=1928&&(r(`pressBox`,q(g,e=>[[S(e)+6,36],[S(e)-4,36],[S(e)-4,44],[S(e)-1.5,44]],[8,7]),gp(`pressOld`,()=>Y({color:3360829,roughness:.8}))),r(`pressBox`,q(g,e=>[[S(e)-4.05,38.5],[S(e)-4.05,42.5]],[6,4]),gp(`pressWin`,()=>Y({map:rf(),roughness:.25,metalness:.4})),{cast:!1})),e>=1988){let e=gp(`lampbank`,()=>new Ho({map:Of(30,5),transparent:!0,alphaTest:.4,side:2,roughness:.3,metalness:.2,emissive:2763302})),t=xp(`lattice`,xf(`#c2c5c1`),{roughness:.5,metalness:.4,depthWrite:!0,alphaTest:.4,transparent:!1}),r=gp(`lightsteel`,()=>Y({color:0xc2c5c1,metalness:.4,roughness:.55}));for(let[i,a,o]of[[0,78,62],[0,201,97],[0,322,84],[1,49,62],[1,145,80],[1,278,96]]){let s=h.filter(e=>i===0?e.t<.42:e.t>.58).reduce((e,t)=>Math.abs(t.a[+(i===0)]-a)<Math.abs(e.a[+(i===0)]-a)?t:e),c=zd(s.a,s.b),l=[(s.b[0]-s.a[0])/c,(s.b[1]-s.a[1])/c],u=new On;u.position.copy(Id(s.a[0]+l[0]*(C(c)-2),s.a[1]+l[1]*(C(c)-2),T(c)+1.5)),u.rotation.y=Math.atan2(-l[0],l[1]);let d=new Do(o-1,14),f=new bi(d,e);f.position.set(0,25.6,7.7),f.rotation.x=.3,f.name=`lampBank`;let p=d.attributes.uv,m=Math.max(.5,Math.min(1,o/98));for(let e=0;e<p.count;e++)p.setX(e,p.getX(e)*m);let g=new Do(o,15),_=g.attributes.uv;for(let e=0;e<_.count;e++)_.setXY(e,_.getX(e)*Math.round(o/7),_.getY(e)*2);let v=new bi(g,t);v.position.set(0,25.5,7.2),v.rotation.x=.3;let y=new bi(new ra(o,.4,3),r);y.position.set(0,18.2,3.6),u.add(f,y);for(let e=-o/2+4;e<=o/2-3;e+=(o-8)/4){let n=new Do(2.2,27),i=n.attributes.uv;for(let e=0;e<i.count;e++)i.setXY(e,i.getY(e)*6,i.getX(e));let a=new bi(n,t);a.position.set(e,13.5,0),a.rotation.y=Math.PI/2,u.add(a);let o=new bi(new ra(.5,27,.5),r);o.position.set(e,13.5,-1.1),u.add(o);let s=new bi(new ra(.6,15,.6),r);s.position.set(e,22,3.8),s.rotation.x=.62,u.add(s)}u.traverse(e=>{e.isMesh&&(e.userData.feature=`lights`,e.castShadow=!0)}),n.add(u)}}}P.length&&r(`roof`,Md(P),c);{let e=F.build();e&&r(`roof`,e,xp(`truss`+s,xf(`#`+s.toString(16).padStart(6,`0`)),{depthWrite:!0,transparent:!1,alphaTest:.5}),{cast:!1})}{let t=h.filter(e=>e.t>=.43&&e.t<=.57),n=xp(`net`+(e>=2e3),vf(`net`,e>=2e3?`#20241f`:`#5c6a60`,8,1.6,e>=2e3?.5:.75),{roughness:.8}),i=L.length>2&&v(t[0]);if(r(`lowerDeck`,q(t,e=>i?[[-.4,3.6],[-.4,30],[S(e)-1.6,44]]:[[-.4,3.6],[-.4,34],[-.3,34]],[2,2]),n,{cast:!1}),e<2e3){let e=[];for(let n=0;n<t.length;n+=3){let r=t[n],{dir:a}=Sp(r),o=new aa(.22,.28,i?27:31,6);o.translate(r.a[0]-a[0]*.5,3.6+(i?13.5:15.5),-(r.a[1]-a[1]*.5)),e.push(o)}r(`lowerDeck`,Md(e),c)}if(e>=2018)for(let e of[0,1]){let t=h.filter(t=>e===0?t.t<.43&&t.a[1]<=O+4:t.t>.57&&t.a[0]<=O+4);t.length>1&&r(`lowerDeck`,q(t,()=>[[-.4,3.6],[-.4,20]],[2,2]),n,{cast:!1})}}{let e=gp(`dugRoof`+a,()=>Y({color:a?3103301:3756095,map:wf(`#e9ece8`,`dug`),roughness:.8}));for(let t of[0,1]){let n=h.filter(e=>t===0?e.a[0]<0&&e.a[1]>=D&&e.a[1]<=O:e.a[1]<0&&e.a[0]>=D&&e.a[0]<=O);if(!(n.length<2)){r(`dugouts`,q(n,()=>[[-1.5,3.2],[-1.5,4.3],[9.6,4.6],[9.6,3.4]],[10,10]),e),r(`dugouts`,q(n,()=>[[-.2,.05],[8.5,.05],[8.5,3.4]],[10,10],!0),l,{cast:!1}),r(`dugouts`,q(n,()=>[[6.2,.05],[6.2,1.5],[7.6,1.5],[7.6,3.2],[7.9,3.2]],[8,8]),yp(`#2f5a45`),{cast:!1}),r(`dugouts`,q(n,()=>[[-.9,0],[-.9,3.2]],[6,3.2]),xp(`rail-dug`,bf(`#2a4a3a`)),{cast:!1});for(let e of[n[0],n[n.length-1]]){let{dir:t}=Sp(e),n=(n,r)=>Id(e.a[0]+t[0]*n,e.a[1]+t[1]*n,r),i=new Ar().setFromPoints([n(-1.5,0),n(-1.5,4.3),n(9.6,4.6),n(-1.5,0),n(9.6,4.6),n(9.6,0)]);i.computeVertexNormals(),r(`dugouts`,i,gp(`dugEnd`,()=>new Ho({color:2902586,side:2,roughness:.9})))}}}}if(e>=1934){let t=Mp(e,c);t.position.copy(Id(-162,-162,0)),t.rotation.y=-Math.PI/4,n.add(t)}else i(`facade`,60,4,.6,Id(-160,-160,48.5),-Math.PI/4,Y({map:tf(`CHICAGO NATIONAL LEAGUE BASEBALL CLUB`),roughness:.8}));return n}var wp=class{pos=[];uv=[];idx=[];quad(e,t,n,r,i,a,o,s){let c=this.pos.length/3;this.pos.push(...e,...t,...n,...r),this.uv.push(i,o,a,o,a,s,i,s),this.idx.push(c,c+1,c+2,c,c+2,c+3)}build(){if(!this.idx.length)return null;let e=new Ar;return e.setAttribute(`position`,new G(this.pos,3)),e.setAttribute(`uv`,new G(this.uv,2)),e.setIndex(this.idx),e.computeVertexNormals(),e}},Tp=null;function Ep(){return Tp||=new Eo(1,0)}function Dp(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),c=(e,t)=>J(e*12.9898+t*78.233);return Ld(Ld(c(n,r),c(n+1,r),o),Ld(c(n,r+1),c(n+1,r+1),o),s)}function Op(e,t,n,r){let i=[.02,.14,.3,.47,.64,.8,.93,1.02,1],a=[],o=[],s=[],c=e.map(e=>Sp(e).dir),l=0;for(let s=0;s<e.length-1;s++)for(let u=0;u<(s===e.length-2?5:4);u++){let d=u/4,f=Rd(e[s].a,e[s+1].a,d),p=Rd(c[s],c[s+1],d),m=Ld(t[s],t[s+1],d);for(let e=0;e<i.length;e++){let t=e===i.length-1,s=i[e]*n,c=.3+1*Dp(m/3.1,s/2.3)*(.55+.45*Math.sin(Math.PI*Math.min(1,i[e])))+.25*Dp(m/.9,s/.8);e===i.length-2&&(s=n+.15+.75*Dp(m/1.7,3.3),c=.15),t&&(s=n+.3,c=-.7),e===0&&(c=.45);for(let e of r)Math.abs(m-e.at)<e.w/2&&s<e.h&&(c=-.25);a.push(f[0]-p[0]*c,s,-(f[1]-p[1]*c)),o.push(m/16,s/12)}l++}let u=i.length;for(let e=0;e<l-1;e++)for(let t=0;t<u-1;t++){let n=e*u+t,r=n+u,i=n+1,a=r+1;s.push(n,i,r,r,i,a)}let d=new Ar;d.setAttribute(`position`,new G(a,3)),d.setAttribute(`uv`,new G(o,2)),d.setIndex(s),d.computeVertexNormals();let f=d.attributes.normal,p=Math.floor(l/2)*u+3;if(f.getX(p)*-a[p*3]+f.getZ(p)*-a[p*3+2]<0){for(let e=0;e<s.length;e+=3){let t=s[e+1];s[e+1]=s[e+2],s[e+2]=t}d.setIndex(s),d.computeVertexNormals()}return d}function kp(e,t,n={}){let r=n.year??(t?2e3:1930),i=gp(`chalk`,()=>Y({color:0xf6f4ec,roughness:1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),a=gp(`dirt`+Jd(r).dirt,()=>Y({color:new Fn(Jd(r).dirt),roughness:1,map:wf(`#f4f1ea`,`dirt`)})),o=(t,n,r=!1)=>{let i=new bi(t,n);return i.userData.feature=`field`,i.receiveShadow=!0,i.castShadow=r,e.add(i),i},s=o(new Ao(18,32,8,0,Math.PI*2,0,.5),a);s.scale.set(1,.42,1),s.position.copy(Id(41.7,41.7,-6.7));let c=o(new ra(2,.15,.5),i);c.position.copy(Id(42.78,42.78,.9)),c.rotation.y=Math.PI/4;for(let[e,t]of[[89.4,.6],[90,90],[.6,89.4]])o(new ra(1.25,.25,1.25),i,!0).position.copy(Id(e,t,.12));let l=o(new aa(1,1,.06,5),i);l.position.copy(Id(.5,.5,.04)),l.rotation.y=Math.PI*.75,l.scale.set(1,1,.9);let u=new wp,d=.045,f=(e,t,n=.33)=>{let r=zd(e,t)||1,i=[-(t[1]-e[1])/r*n/2,(t[0]-e[0])/r*n/2];u.quad([e[0]-i[0],d,-(e[1]-i[1])],[t[0]-i[0],d,-(t[1]-i[1])],[t[0]+i[0],d,-(t[1]+i[1])],[e[0]+i[0],d,-(e[1]+i[1])],0,1,0,1)},p=(e,t=.25)=>e.forEach((n,r)=>f(n,e[(r+1)%e.length],t));f([2.5,0],[n.rf??353,0]),f([0,2.5],[0,n.lf??355]);let m=Math.SQRT1_2,h=(e,t)=>[(e-t)*m+.5,(e+t)*m+.5];for(let e of[-1,1])p([h(-3,e*1.2),h(3,e*1.2),h(3,e*5.2),h(-3,e*5.2)]);p([h(-3,-2.2),h(-8.5,-2.2),h(-8.5,2.2),h(-3,2.2)]),p([[75,-23],[95,-23],[95,-15],[75,-15]],.25),p([[-23,75],[-15,75],[-15,95],[-23,95]],.25),r>=1950&&f([45,-3],[90,-3],.25);let g=u.build();if(g&&o(g,i),n.pens)for(let[e,t]of[[-7,200],[-7,232],[200,-7],[232,-7]]){let n=o(new Ao(12,16,5,0,Math.PI*2,0,.4),a);n.scale.set(1,.45,1),n.position.copy(Id(e,t,-4.75));let r=o(new ra(2,.12,.5),i);r.position.copy(Id(e,t,.66)),r.rotation.y=e<0?0:Math.PI/2}}function Ap(e,t,n,r,i,a,o,s,c=0,l){let u=n.map((e,t)=>({a:e,b:r[t],t:t/(n.length-1)})),d=l?.12:0;e(t,q(u,e=>[[0,0],[0,i+3.5],[.4,i+3.5],[.4,i-d],[5,i-d],[e-1,a-d]],[10,2.2]),l?vp(`#9b968a`):o),e(t,q(u,e=>[[e-1,a],[e-1,Math.max(a+1,c)],[e,Math.max(a+1,c)],[e,0]],[8,8]),s),l&&If(e,{feature:t,stations:u,kind:`bench`,color:l.color,tread:`#9b968a`,year:l.year,span:e=>({d0:5,y0:i,d1:e-1.2,y1:a}),fill:l.fill??.88,seed:l.seed??23,aisle:e=>e%4==2},l.crowd);for(let n of[u[0],u[u.length-1]]){let r=zd(n.a,n.b),o=[(n.b[0]-n.a[0])/r,(n.b[1]-n.a[1])/r],s=(e,t)=>Id(n.a[0]+o[0]*e,n.a[1]+o[1]*e,t),c=new Ar().setFromPoints([s(0,0),s(5,i),s(r,a),s(0,0),s(r,a),s(r,0)]);c.computeVertexNormals(),e(t,c,gp(`bankEnd`,()=>new Ho({color:7038300,side:2,roughness:1})))}}function jp(e,t,n,r,i){let a=_p(`old`),o=Y({map:Xd(`#8a7a62`,`#9b968a`)}),s=11.5,c=(e,t,n,r=12)=>Array.from({length:r+1},(i,a)=>e(t+(n-t)*a/r)),l=(e,t)=>r(`streetWall`,q(e.map((n,r)=>({a:n,b:[n[0]+t[0]*1.4,n[1]+t[1]*1.4],t:r/(e.length-1)})),()=>[[0,0],[0,s],[1.4,s],[1.4,0]],[8,8]),a),u=[cp(336),336];l(c(e=>[e,sp(e)],-6,u[0]),[.084,1]),l(c(e=>[cp(e),e],-6,sp(u[0])),[1,-.07]);let[d,f]=up(t),p={year:t,crowd:i,color:`#9a8566`};Ap(r,`oldBleachers`,c(e=>[e,sp(e,lp)],d,f,20),c(e=>[e,sp(e,1)],d,f,20),3.5,17,o,a,s,{...p,seed:29}),Ap(r,`oldBleachers`,c(e=>[cp(e,lp),e],dp[1],dp[0],20),c(e=>[cp(e,1),e],dp[1],dp[0],20),3.5,17,o,a,s,{...p,seed:31}),i.flush(e,`oldBleachers`);let m=yp(`#2d4a3a`),h=(e,t,n)=>{let i=zd(e,t),a=new ra(i,n,.5),o=a.attributes.uv;for(let e=0;e<o.count;e++)o.setX(e,o.getX(e)*i/8);let s=r(`streetWall`,a,m);s.position.copy(Id((e[0]+t[0])/2,(e[1]+t[1])/2,n/2)),s.rotation.y=Math.atan2(t[1]-e[1],t[0]-e[0])};h([f,sp(f,lp)],fp[0],8),h(fp[1],[cp(dp[1],lp),dp[1]],8),h([cp(dp[0],lp),dp[0]],[cp(dp[0]),dp[0]],8),d>0&&h([d,sp(d)],[d,sp(d,lp)],8);let g=Rd(fp[0],fp[1],.5),_=zd(fp[0],fp[1]),v=new On;v.position.copy(Id(g[0]+2,g[1]+2,0)),v.rotation.y=Math.atan2(-g[0],g[1])+Math.PI;let y=new bi(new ra(_,30,4),Y({color:2050614,map:Cf(`#e9ece8`,`board`)}));y.position.set(0,15,-2.1);let b=new bi(new Do(_,30),Y({map:nf(n.home,n.vis)}));if(b.position.set(0,15,0),v.add(y,b),t>=1934){let e=new bi(new aa(5,5,1,32),Y({color:0xf2efe4}));e.rotation.x=Math.PI/2,e.position.set(0,35,-2),v.add(e)}v.traverse(e=>{e.isMesh&&(e.userData.feature=`oldScoreboard`,e.castShadow=!0)}),e.add(v),r(`oldScoreboard`,new aa(.4,.6,80,8),Y({color:0xf2efe4})).position.copy(Id(g[0]+14,g[1]+14,40)),r(`oldScoreboard`,new Do(12,7),gp(`usflag`,()=>new Ho({map:Af(),side:2,roughness:.9})),{cast:!1}).position.copy(Id(g[0]+14+6,g[1]+14,75))}function Mp(e,t){let n=new On,r=e>=1982?0:4.8,i=[[18,r],[18,11.4],[17.4,12.5],[16.4,13.9],[15.2,16.2],[15.2,21],[12.8,21],[12.8,20],[11,20.6],[8,21.6],[4,22.6],[0,22.9]],a=new Ra;a.moveTo(-18,r),i.forEach(e=>a.lineTo(e[0],e[1])),i.slice(0,-1).reverse().forEach(e=>a.lineTo(-e[0],e[1])),a.closePath();let o=new bi(new Co(a,{depth:1.6,bevelEnabled:!1}),Y({color:e>=2016?2645567:e>=1960?8001568:e>=1938?2832981:4485711,roughness:.6}));o.position.set(0,19,-1.6);let s=new Oo(a),c=s.attributes.uv;for(let e=0;e<c.count;e++)c.setXY(e,(c.getX(e)+18)/36,c.getY(e)/22.9);let l=new bi(s,Y({map:sf(e),roughness:.5}));l.position.set(0,19,.03),n.add(o,l);for(let e of[-10,10])for(let r of[26,38]){let i=new bi(new ra(.45,.45,5.5),t);i.position.set(e,r,-4.2),n.add(i);let a=new bi(new ra(.3,.3,6.6),t);a.position.set(e,r-2,-4.2),a.rotation.x=.62,n.add(a)}return n.traverse(e=>{e.isMesh&&(e.userData.feature=`marquee`,e.castShadow=!0)}),n}function Np(e){let t=e.geometry.attributes.uv;for(let e=0;e<t.count;e++)t.setY(e,+(e%2==0));t.needsUpdate=!0}function Pp(e,t){let n=[],r=[];for(let i=0;i<e.length;i++)t(e[i])?r.push(e[i]):(r.length&&(r.push(e[i]),n.push(r)),r=[],i+1<e.length&&t(e[i+1])&&r.push(e[i]));return r.length>1&&n.push(r),n.filter(e=>e.length>1)}var Fp={aerial:{label:`Overview`,pos:[-470,-470,560],look:[120,120,0],orbit:!0},plate:{label:`Home plate`,pos:[-17,-17,5.6],look:[200,200,22]},upper:{label:`Upper deck`,pos:[-112,-112,68],look:[160,160,0]},bleachers:{label:`Bleachers`,pos:[150,352,30],look:[40,30,0]},marquee:{label:`Clark & Addison`,pos:[-262,-262,6],look:[-161,-161,27],street:!0},wavelandSt:{label:`Waveland Ave`,pos:[40,406,6],look:[330,392,16],street:!0},sheffieldSt:{label:`Sheffield Ave`,pos:[406,40,6],look:[392,330,16],street:!0},waveland:{label:`Rooftop`,pos:[150,478,64],look:[120,130,0],street:!0}},Ip={measured:{label:`Measured`,color:`#3ddc97`,meaning:`From an on-site scan or LiDAR. None yet — reserved for a future capture of today’s park.`},documented:{label:`Documented`,color:`#4aa8ff`,meaning:`From published dimensions or photos checked against the model.`},derived:{label:`Derived`,color:`#f5c04a`,meaning:`From maps (OpenStreetMap, Sanborn) or written descriptions.`},inferred:{label:`Inferred`,color:`#ff7a59`,meaning:`Best guess, filled in to complete the scene.`}},Lp=`OpenStreetMap footprint (2026 extract)`,Rp={field:{name:`Playing field`,from:1914,tier:e=>e>=1937?`documented`:e>=1923?`derived`:`inferred`,source:`From 1937: published 355 ft left, 400 ft center, 353 ft right. 1923–36: Tribune and marker figures. 1914–22: Ron Selter’s estimates and the 1894 Sanborn map`,note:`Until the winter of 1922–23 the diamond was square to the street grid and home plate stood about 60 feet east of today’s, near the present first-base coach’s box. The rebuild moved the plate west, turned the foul lines three or four degrees and lowered the field. The present distances date from July 27, 1937.`},wall:{name:`Outfield wall and ivy`,from:1937,tier:`documented`,source:`Green Cathedrals: 11.33 ft of brick all round; corner board fences to 15.92 ft (left) and 15.5 ft (right) until 2014`,note:`Brick wall built with the 1937 bleachers. Boston ivy and Japanese bittersweet were planted that September and took about two seasons to cover it; how much showed in a given early year is an estimate. The “15-foot corners” were the same brick with a green board fence on top, hiding the exit ramps behind.`},basket:{name:`The basket`,from:1970,tier:`documented`,source:`Wikipedia and Pathy, Wrigley Field Year by Year`,note:`Wire basket angled out 42 inches from the top of the wall, added in May 1970 in front of the seats. It was carried round the corners in 1985.`},bleachers:{name:`Bleachers`,from:1937,tier:`derived`,source:`${Lp} for today’s outline; tier heights scaled from 1951 and 1990s photographs (main tier about 24 ft, top row in center about 50 ft)`,note:`The 1937 bleachers have a main tier all the way round and a second, fan-shaped tier climbing to the scoreboard in center field. Until 1985 the corners held only exit ramps behind the wall. The stands were widened over the sidewalks in 2006 and rebuilt further out in 2015. Row counts and the stepped terraces beside the upper tier are not modelled.`,seating:!0},battersEye:{name:`Batter’s eye`,from:1952,tier:`inferred`,source:`Wikipedia and Pathy; the first year is given only as “late 1940s or early 1950s”`,note:`The lower center-field sections were closed to give hitters a background. They were bare benches at first, covered with green artificial turf from 1967 to 1981, planted with junipers in the late 1990s and replaced by a dark-glass lounge in 2006.`},scoreboard:{name:`Center-field scoreboard`,from:1937,tier:`documented`,source:`Published size 27 ft by 75 ft; height above the field (about 58 to 85 ft) scaled from a 1990s photograph, ±4 ft`,note:`Built in 1937 and still turned by hand. It stands on a steel frame just behind the top row of the bleachers. It was reddish-brown when new and has been green since 1944. An electronic message board was hung below it in 1982.`},clock:{name:`Scoreboard clock`,from:1941,tier:`documented`,source:`Pathy, Wrigley Field Year by Year`,note:`Ten feet across, added in the summer of 1941. Its face was white with green markers until the board was repainted in 1944.`},lowerDeck:{name:`Lower grandstand`,from:1914,tier:e=>e>=1923?`derived`:`inferred`,source:`From 1923: ${Lp} outline. 1914–22: a 100-ft-deep stand 62 ft behind the old plate, from the contract description and Ron Selter; seat rake estimated`,note:`The single deck of 1914 was cut into pieces in the winter of 1922–23 and rolled apart on rails, the home-plate section about 90 feet and the left-field wing about 120 feet north and west. New steel filled the gaps and 14 rows were added in front.`,seating:!0},upperDeck:{name:`Upper deck`,from:1927,tier:`derived`,source:`${Lp} roof outline for its position and depth (about 57–61 ft); front edge about 50 ft and roof edge about 88 ft above the field, measured from 2024 photographs (±3 to ±5 ft)`,note:`Added along the third-base side in 1927 and the first-base side in 1928. It sits over the rear of the lower seats, not the front, with ramps and concourse behind it out to the street wall. The 1927 steel still carries it; the concrete was replaced in 1968–71. No published height for the deck or roof was found; the last row was not measured.`,seating:!0},roof:{name:`Grandstand roof`,from:1914,tier:e=>e>=1927?`derived`:`inferred`,source:`${Lp} roof outline; 1923 roof from Engineering News-Record (90-ft trusses, posts 37 ft 6 in apart); heights estimated`,note:`The 1914 and 1923 stands had a roof over the single deck. The present roof covers only the upper deck. Until the 2016–19 work a lower pitched roof covered the ramps behind it; that strip is now open terraces.`},facade:{name:`Exterior walls`,from:1914,tier:`derived`,source:`Bands measured from a 2007 Library of Congress photograph (ground storey to 10 ft, mezzanine to 25, upper band to 42, top at 45.5); finishes by era from Pathy and from 1923, 1951 and later photographs`,note:`Open steel frame with a white office block under it in 1914 and 1923; cream and green from 1927; gray with orange-red trim from 1938; precast concrete panels from 1959–60; restored with stucco, green steel and a clay-tile roof in 2014–19. Each bay is drawn alike, so gates, ticket booths and ramp pavilions are not in their true places.`},marquee:{name:`Marquee`,from:1934,tier:`derived`,source:`Outline and size (about 36 ft wide, underside about 19 ft up) measured from a 2007 Library of Congress photograph, ±8%; no published dimensions exist`,note:`Hung over the main gate in 1934: a flat board with an arched top and stepped sides, standing a few feet off the wall on steel outriggers. Green with gold trim and “Home of the Cubs” at first; dark blue with “Home of Chicago Cubs” by 1939; red from 1960 (some accounts say 1965). An electronic board and a panel below it were added in 1982, and it was restored in 2016. No photograph of the green sign was found, so its 1934 look is a reconstruction.`},lights:{name:`Light towers`,from:1988,tier:`derived`,source:`Bank positions and lengths scaled from an aerial photograph, ±10 ft; 33-ft towers from a single source`,note:`Six banks, three on each wing, standing on the rear edge of the roof and leaning forward over it. Steel bought for lights in 1941 went to the war effort. The first full night game was August 9, 1988. The lamps were changed to LED in 2022.`},suites:{name:`Mezzanine suites`,from:1989,tier:`inferred`,source:`Cubs ballpark history`,note:`Private boxes hung below the upper deck in 1989, where the old press box had been.`},pressBox:{name:`Press box`,from:1914,tier:`inferred`,source:`Position by era from photographs and written descriptions`,note:`In 1914 the press sat in a small shed on top of the roof behind home plate. After the upper deck was built it had a box hung under the deck’s front edge. Since 1989 it has been at the top of the upper deck.`},dugouts:{name:`Dugouts`,from:1914,tier:e=>e>=2018?`derived`:`inferred`,source:`${Lp} for the post-2018 positions; earlier positions estimated`,note:`Enlarged in 1978 and rebuilt about 28 feet further down the lines in 2018. The Cubs use the third-base side.`},foulPoles:{name:`Foul poles`,from:1914,tier:`inferred`,source:`About 100 ft today, by three independent photo measurements (±6 ft); earlier heights unknown`,note:`The poles today carry flags with the Cubs’ retired numbers.`},videoLF:{name:`Left-field video board`,from:2015,tier:`derived`,source:`${Lp} footprint; published area about 3,990 sq ft`,note:`The first video board in the park’s history, switched on in April 2015 as part of the 1060 Project.`},videoRF:{name:`Right-field video board`,from:2015,tier:`derived`,source:`${Lp} footprint; about 2,400 sq ft; base about 31 ft above the field, scaled from a 2016 photograph`,note:`The smaller of the two boards, above the right-field bleachers.`},players:{name:`Players`,from:1914,tier:`inferred`,source:`Starting line-ups from Retrosheet; uniform styling generic to the era`,note:`Figures stand at their starting positions for one real game of the season. Uniform cut and colors follow the era, without team marks.`},blockOld:{name:`Neighborhood buildings`,from:1914,tier:e=>e>=2015?`derived`:`inferred`,source:`${Lp} footprints, checked against the 1894 Sanborn map, the 1914 and 1929 panoramas and a 1951 aerial; heights from storey counts`,note:`In 1894 these blocks were about one-third built. Nearly all of the three-flats went up between 1895 and about 1915, and the photographs show the rows facing the park complete by 1929. Buildings with a known later date appear in their year; for the rest the exact construction year is not known, so they are shown from 1914.`},rooftops:{name:`Rooftop bleachers`,from:1988,tier:e=>e>=2009?`derived`:`inferred`,source:`${Lp} outlines; first clubs dated 1988 (3633 N Sheffield) and 1993 (3627 N Sheffield)`,note:`Neighbors watched from their roofs from the start, but until the 1980s that meant folding chairs. The first formal club opened in 1988. After the January 2004 agreement with the Cubs nearly every stand was rebuilt in steel by 2008. Only three buildings have a published opening year, so the order the others appear in between 1996 and 2006 is an estimate.`},hotel:{name:`Hotel Zachary`,from:2018,tier:`derived`,source:Lp,note:`Opened in 2018 across Clark Street. It is named for Zachary Taylor Davis, the architect of the ballpark.`},gallagher:{name:`Gallagher Way and office building`,from:2017,tier:`derived`,source:Lp,note:`The plaza and office building west of the park opened in 2017 on land that had been parking lots and, before that, a rail line and coal yard.`},newBuild:{name:`Recent development`,from:2018,tier:`derived`,source:Lp,note:`The Addison & Clark block replaced a row of low shops wrecked in the summer of 2016 and opened in 2018–19. The sportsbook at the Addison and Sheffield corner of the park followed in 2023.`},coalYard:{name:`Coal yard`,from:1894,to:1961,tier:`inferred`,source:`1894 Sanborn map for the yard; 1951 aerial photograph (Library of Congress) for the silos; exact footprints not yet measured`,note:`A coal yard filled the triangle between the tracks and Clark Street before the ballpark existed. Collins & Wiese took it over in 1920 and built five concrete silos with a hoist house, which came down in 1961. Before 1920 the model shows an open yard with sheds and piles.`},railroad:{name:`Milwaukee Road tracks`,from:1885,to:1973,tier:`derived`,source:`Track centre-line traced from the 1894 Sanborn map (about ±20 ft)`,note:`The Chicago & Evanston line, later part of the Milwaukee Road, ran in the middle of Seminary Avenue along the west wall of the park and curved across Clark just north of Addison. Passenger trains ended in 1917; freight ran until about 1973.`},streetcar:{name:`Clark Street streetcar tracks`,from:1890,to:1957,tier:`derived`,source:`Chicago Surface Lines route history; visible in the 1951 aerial`,note:`Streetcars ran on Clark Street until September 8, 1957.`},parking:{name:`Parking lots`,from:1930,to:2015,tier:`inferred`,source:`1951 aerial photograph and press reports`,note:`After the silos came down in 1961 the triangle west of the park was surface parking, with a donut shop and a car wash on Clark. The corner lot across Clark was parking by 1951.`},lotShops:{name:`Donut shop and car wash`,from:1965,to:2004,tier:`inferred`,source:`A 2005 press report of the Cubs buying the land; opening dates and exact positions not found`,note:`One-storey businesses on the 3600 block of Clark, bought by the Cubs in 2005.`},pipeYard:{name:`Sewer-pipe yard`,from:1890,to:1929,tier:`inferred`,source:`1894 Sanborn map; how long it lasted is not known`,note:`The Wm. E. Dee yard, with two long sheds beside the tracks, stood at the north-west corner of Clark and Addison in 1894.`},mcdonalds:{name:`McDonald’s`,from:1980,to:2015,tier:`inferred`,source:`Press reports of the 2016 closing; footprint estimated`,note:`A McDonald’s and its parking lot stood across Clark from about 1980. It closed on March 1, 2016 and was razed for the hotel.`},seminary:{name:`Seminary buildings`,from:1892,to:1914,tier:`derived`,source:`Footprints traced from the 1894 Sanborn map; visible in the April 1914 panorama`,note:`The park was built on the grounds of the Chicago Lutheran Theological Seminary. Eliza Hall (1893) and the president’s house (1892) stayed standing just beyond the outfield fence for the whole 1914 season and were demolished in March 1915 to make room for bleachers.`},sheffieldFlats:{name:`3627–3633 N Sheffield`,from:1905,to:2024,tier:`inferred`,source:`Press reports of the 2025 demolition; footprints estimated from the gap in today’s map`,note:`Three three-flats of about 1900, later the Skybox on Sheffield, the “Torco building” and the Lakeview Baseball Club. They were demolished in 2025–26.`},addisonRow:{name:`Addison Street shops`,from:1914,to:2015,tier:`inferred`,source:`1951 aerial photograph; individual buildings are stand-ins`,note:`Until 2016 the south side of Addison was a row of one- to four-storey shops, garages and flats, with a tall storage warehouse set back mid-block. What stood here in the park’s first years is not documented.`},gasStation:{name:`Filling station`,from:1930,to:1975,tier:`inferred`,source:`Seen in the 1951 aerial; opening and closing years not found`,note:`White one-storey service stations stood at two corners on Sheffield in 1951.`},cornerStand:{name:`Ernie’s Bleachers stand`,from:1933,to:1940,tier:`inferred`,source:`Bar histories`,note:`A hot-dog and beer stand opened on this corner after Prohibition. A tavern replaced it during the war; it became Ray’s Bleachers in 1965 and Murphy’s Bleachers in 1980.`},frameHouse:{name:`Frame house, 1044 W Waveland`,from:1890,to:2004,tier:`inferred`,source:`1894 Sanborn footprint; a 1978 photograph still shows frame houses in this row`,note:`The present building on this lot was put up in the 2000s for rooftop viewing. An older house stood here before; which house, and for how long, is not settled.`},oldBleachers:{name:`Early bleachers`,from:1914,to:1936,tier:e=>e>=1923?`derived`:`inferred`,source:`1923–36: Engineering News-Record, August 1923 (two stands, each 36 by 235 ft) and the Tribune, August 1925. 1914–22: Selter and the 1914 panorama`,note:`1914 had a small “jury box” against the Sheffield wall in right-center. From 1915 wooden bleachers ran from the left-field corner to center. In 1923 steel bleachers went up along both streets; in August 1925 two-thirds of the left-field stand was removed, leaving its own “jury box” near center.`,seating:!0},oldScoreboard:{name:`Scoreboard and flagpole`,from:1914,to:1936,tier:`inferred`,source:`1914 panorama for the layout; Selter’s estimate of 30 by 40 ft; the 1923–36 board’s size is not documented`,note:`The first scoreboard stood at field level in left field, in play. From 1915 it was set diagonally in the center-field corner, with the flagpole in play in front of it. From 1923 a green board stood in the corner between the two bleachers, 440 feet from the plate.`},oldFence:{name:`Outfield fence, 1914`,from:1914,to:1914,tier:`inferred`,source:`Tribune, April 28, 1914; Selter; position fitted to the Sanborn footprint of Eliza Hall`,note:`A board fence ran in front of the seminary buildings. After four games it was moved back to the wall of Eliza Hall, whose porch was torn off to make room. Sources disagree on the exact distances.`},streetWall:{name:`Street walls`,from:1914,to:1936,tier:`derived`,source:`Property lines from the Sanborn map; height about 11–12 ft from the 1929 panorama and Selter`,note:`Brick walls on the Sheffield and Waveland property lines. From July 1916 to 1922 the right-field wall carried a 10-foot wire screen.`},streets:{name:`Streets`,from:1914,tier:`derived`,source:`OpenStreetMap centerlines`,note:`Addison to the south, Clark to the west, Waveland to the north and Sheffield to the east. The street grid has not moved.`},elevated:{name:`Elevated railway`,from:1900,tier:`derived`,source:`OpenStreetMap`,note:`The North Side “L” opened on May 31, 1900, with four tracks and a station at Addison. The station was rebuilt in 1994.`},caretaker:{name:`Caretaker’s house`,from:1923,tier:`derived`,source:Lp,note:`A small house built into the left-field corner in 1923 for the groundskeeper.`}};function zp(e,t){let n=Rp[e];return n?typeof n.tier==`function`?n.tier(t):n.tier:`inferred`}var Bp=new Map,Vp=new Map,Hp=e=>()=>{e=e+0x6d2b79f5|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296};function Up(e,t,r=!0){let i=new $i(e);return i.colorSpace=t?Ie:``,i.anisotropy=8,r&&(i.wrapS=i.wrapT=n),i}function Wp(e,t,n,r,i=!0){let a=Bp.get(e);if(a)return a;let o=document.createElement(`canvas`);o.width=t,o.height=n,r(o.getContext(`2d`),t,n);let s=Up(o,!0,i);return Bp.set(e,s),s}function Gp(e){let t=`bump:`+e.uuid,n=Bp.get(t);if(n)return n;let r=e.image,i=document.createElement(`canvas`);i.width=r.width,i.height=r.height;let a=i.getContext(`2d`);a.filter=`grayscale(1) contrast(1.6)`,a.drawImage(r,0,0);let o=Up(i,!1);return Bp.set(t,o),o}function Kp(e,t,n,r,i,a,o=2){for(let s=0;s<r;s++){let r=a();e.fillStyle=r>.5?`rgba(255,255,255,${i*r})`:`rgba(0,0,0,${i*(1-r)})`,e.fillRect(a()*t,a()*n,1+a()*o,1+a()*o)}}function qp(e,t,n,r,i,a,o,s,c){for(let l=0;l<r;l++){let r=c()*t,l=c()*n,u=i+c()*(a-i),d=s*(.4+c()*.6);for(let i of[-t,0,t])for(let a of[-n,0,n]){if(r+i+u<0||r+i-u>t||l+a+u<0||l+a-u>n)continue;let s=e.createRadialGradient(r+i,l+a,0,r+i,l+a,u);s.addColorStop(0,`rgba(${o},${d})`),s.addColorStop(1,`rgba(${o},0)`),e.fillStyle=s,e.fillRect(r+i-u,l+a-u,u*2,u*2)}}}function Jp(e,t,n,r,i,a){e.strokeStyle=i,e.lineWidth=1;for(let i=0;i<r;i++){let r=a()*t,i=a()*n,o=a()*6.28;e.beginPath(),e.moveTo(r,i);for(let t=0;t<14;t++)o+=(a()-.5)*1.2,r+=Math.cos(o)*9,i+=Math.sin(o)*9,e.lineTo(r,i);e.stroke()}}function Yp(e){return Wp(`pave`+e,512,512,(t,n,r)=>{let i=Hp(e.length*77+e.charCodeAt(0));if(e===`brick`){t.fillStyle=`#4b3d36`,t.fillRect(0,0,n,r);let e=[`#7a4f41`,`#6d4438`,`#84584a`,`#5f4037`,`#735247`,`#8a6152`,`#66483f`];for(let a=0;a<r;a+=4)for(let r=-8+a/4%2*4;r<n;r+=8)t.fillStyle=e[Math.floor(i()*e.length)],t.fillRect(r+.5,a+.5,7,3);qp(t,n,r,26,30,110,`40,34,30`,.3,i),qp(t,n,r,10,30,90,`160,140,120`,.12,i),Kp(t,n,r,5e3,.08,i)}else if(t.fillStyle={macadam:`#8f8676`,old:`#77746e`,mid:`#5c5d5e`,new:`#47494b`,cinder:`#5d5852`,alleyDirt:`#7c6f5c`,alleyConc:`#9a9891`}[e],t.fillRect(0,0,n,r),qp(t,n,r,30,40,150,`0,0,0`,e===`new`?.1:.16,i),qp(t,n,r,24,30,120,`255,250,235`,e===`macadam`||e===`alleyDirt`?.16:.09,i),Kp(t,n,r,16e3,e===`macadam`||e===`cinder`||e===`alleyDirt`?.16:.1,i),e===`macadam`||e===`alleyDirt`||e===`cinder`){qp(t,n,r,14,12,40,`58,48,38`,.3,i),t.strokeStyle=`rgba(60,50,40,0.18)`,t.lineWidth=3;for(let e=0;e<5;e++){let e=i()*r;t.beginPath(),t.moveTo(0,e),t.bezierCurveTo(n*.3,e+20,n*.6,e-20,n,e),t.stroke()}}else if(e===`alleyConc`){t.strokeStyle=`rgba(40,40,40,0.35)`,t.lineWidth=1.5;for(let e=0;e<4;e++)t.beginPath(),t.moveTo(0,e*128),t.lineTo(n,e*128),t.moveTo(e*128,0),t.lineTo(e*128,r),t.stroke();Jp(t,n,r,8,`rgba(30,30,30,0.4)`,i)}else{for(let a=0;a<(e===`new`?4:7);a++){let e=i()*n,a=i()*r,o=20+i()*70,s=14+i()*40;t.fillStyle=`rgba(${i()>.5?`20,20,22`:`150,150,150`},${.1+i()*.14})`,t.fillRect(e,a,o,s),t.strokeStyle=`rgba(15,15,15,0.3)`,t.lineWidth=1,t.strokeRect(e,a,o,s)}Jp(t,n,r,e===`new`?7:14,e===`old`?`rgba(30,28,26,0.4)`:`rgba(12,12,12,0.5)`,i)}})}function Xp(e){return Wp(`walk`+e,256,256,(t,n,r)=>{let i=Hp(e?5:9);for(let n=0;n<4;n++)for(let r=0;r<4;r++){let a=168+Math.floor(i()*26)-(e?22:0);t.fillStyle=`rgb(${a},${a-2},${a-(e?12:6)})`,t.fillRect(n*64,r*64,64,64)}qp(t,n,r,16,10,50,`60,55,50`,.14,i),Kp(t,n,r,5e3,.07,i),t.strokeStyle=`rgba(60,58,54,0.55)`,t.lineWidth=1.5;for(let e=0;e<4;e++)t.beginPath(),t.moveTo(0,e*64+.5),t.lineTo(n,e*64+.5),t.moveTo(e*64+.5,0),t.lineTo(e*64+.5,r),t.stroke();Jp(t,n,r,3,`rgba(50,48,44,0.4)`,i)})}function Zp(e){return Wp(`grass`+e,256,256,(t,n,r)=>{let i=Hp(e.length);if(t.fillStyle=e===`lawn`?`#4d8a3c`:e===`park`?`#4f7a3e`:`#58783f`,t.fillRect(0,0,n,r),e===`lawn`){t.fillStyle=`rgba(255,255,220,0.07)`;for(let e=0;e<4;e+=2)t.fillRect(e*64,0,64,r)}qp(t,n,r,30,14,60,`30,60,20`,.25,i),qp(t,n,r,22,10,50,`170,170,90`,e===`yard`?.2:.1,i),Kp(t,n,r,9e3,.1,i,1)})}function Qp(e){return Wp(`lot`+e,512,512,(t,n,r)=>{let i=Hp(e.length*3+1);t.fillStyle=e===`early`?`#7d7458`:e===`mid`?`#6b7150`:`#5e7648`,t.fillRect(0,0,n,r),qp(t,n,r,50,20,90,e===`early`?`120,104,78`:`128,116,90`,e===`late`?.3:.5,i),qp(t,n,r,40,16,70,`50,84,36`,e===`early`?.25:.4,i),qp(t,n,r,12,10,34,`168,166,158`,e===`early`?.1:.35,i),Kp(t,n,r,14e3,.1,i)})}function $p(){return Wp(`rooftar`,512,512,(e,t,n)=>{let r=Hp(41);e.fillStyle=`#bdbdbb`,e.fillRect(0,0,t,n),qp(e,t,n,30,30,120,`70,70,70`,.22,r),qp(e,t,n,22,20,90,`255,255,255`,.16,r),e.strokeStyle=`rgba(40,40,40,0.28)`,e.lineWidth=1;for(let r=0;r<n;r+=32)e.beginPath(),e.moveTo(0,r+.5),e.lineTo(t,r+.5),e.stroke();for(let i=0;i<9;i++)e.fillStyle=`rgba(${r()>.5?`40,40,40`:`235,235,235`},0.2)`,e.fillRect(r()*t,r()*n,20+r()*60,12+r()*40);qp(e,t,n,8,12,36,`50,46,40`,.3,r),Kp(e,t,n,12e3,.1,r)})}function em(){return Wp(`shingle`,256,256,(e,t,n)=>{let r=Hp(8);e.fillStyle=`#b0aeaa`,e.fillRect(0,0,t,n);for(let i=0;i<n;i+=8)for(let n=-(i/8%2)*8;n<t;n+=16){let t=150+Math.floor(r()*70);e.fillStyle=`rgb(${t},${t},${t})`,e.fillRect(n+.5,i+1,15,7)}e.fillStyle=`rgba(0,0,0,0.28)`;for(let r=0;r<n;r+=8)e.fillRect(0,r,t,1.2);Kp(e,t,n,4e3,.1,r)})}function tm(){return Wp(`plain`,256,256,(e,t,n)=>{let r=Hp(3);e.fillStyle=`#e9e9e7`,e.fillRect(0,0,t,n),qp(e,t,n,24,20,90,`90,90,90`,.18,r),qp(e,t,n,16,20,70,`255,255,255`,.2,r),e.fillStyle=`rgba(0,0,0,0.07)`;for(let i=0;i<40;i++)e.fillRect(r()*t,0,1+r()*2,n);Kp(e,t,n,5e3,.08,r)})}function nm(){return Wp(`plank`,256,256,(e,t,n)=>{let r=Hp(12);e.fillStyle=`#d9d7d2`,e.fillRect(0,0,t,n);for(let i=0;i<t;i+=16){let t=175+Math.floor(r()*70);e.fillStyle=`rgb(${t},${t},${t-4})`,e.fillRect(i+1,0,15,n),e.fillStyle=`rgba(0,0,0,0.45)`,e.fillRect(i,0,1.2,n)}e.fillStyle=`rgba(0,0,0,0.1)`;for(let i=0;i<160;i++)e.fillRect(r()*t,r()*n,1,10+r()*50);Kp(e,t,n,3e3,.1,r)})}function rm(){return Wp(`corr`,256,256,(e,t,n)=>{let r=Hp(15);e.fillStyle=`#c4c6c6`,e.fillRect(0,0,t,n);for(let r=0;r<t;r+=8){let t=e.createLinearGradient(r,0,r+8,0);t.addColorStop(0,`rgba(0,0,0,0.3)`),t.addColorStop(.5,`rgba(255,255,255,0.25)`),t.addColorStop(1,`rgba(0,0,0,0.3)`),e.fillStyle=t,e.fillRect(r,0,8,n)}e.fillStyle=`rgba(0,0,0,0.25)`;for(let r=0;r<n;r+=64)e.fillRect(0,r,t,1.5);qp(e,t,n,22,10,60,`120,70,40`,.28,r),Kp(e,t,n,3e3,.08,r)})}function im(){return Wp(`silo`,512,512,(e,t,n)=>{let r=Hp(21);e.fillStyle=`#c9c4b6`,e.fillRect(0,0,t,n);for(let i=0;i<n;i+=32)e.fillStyle=`rgba(${r()>.5?`255,255,255`:`0,0,0`},${.03+r()*.05})`,e.fillRect(0,i,t,32),e.fillStyle=`rgba(60,56,50,0.3)`,e.fillRect(0,i,t,1.2);for(let n=0;n<90;n++){let n=r()*t,i=60+r()*380,a=e.createLinearGradient(0,0,0,i);a.addColorStop(0,`rgba(30,28,26,${.1+r()*.28})`),a.addColorStop(1,`rgba(30,28,26,0)`),e.fillStyle=a,e.fillRect(n,0,2+r()*9,i)}let i=e.createLinearGradient(0,n*.7,0,n);i.addColorStop(0,`rgba(25,24,22,0)`),i.addColorStop(1,`rgba(25,24,22,0.5)`),e.fillStyle=i,e.fillRect(0,n*.7,t,n*.3),qp(e,t,n,20,20,80,`90,84,74`,.2,r),Kp(e,t,n,8e3,.08,r)})}function am(){return Wp(`coal`,256,256,(e,t,n)=>{let r=Hp(30);e.fillStyle=`#1b1a1a`,e.fillRect(0,0,t,n);for(let i=0;i<2600;i++){let i=10+Math.floor(r()*50);e.fillStyle=`rgb(${i},${i},${i+3})`;let a=2+r()*5;e.fillRect(r()*t,r()*n,a,a*(.6+r()*.6))}Kp(e,t,n,1500,.25,r,1)})}function om(){return Wp(`stalls`,512,512,(e,t,n)=>{let r=Hp(50);e.drawImage(Yp(`mid`).image,0,0),e.fillStyle=`rgba(232,230,220,0.8)`;let i=n/60;for(let r=0;r<6;r++){let a=r*t/6;e.fillRect(a-1.5,0,3,18*i),e.fillRect(a-1.5,n-18*i,3,18*i)}e.fillRect(0,n-1.5,t,3),e.fillRect(0,0,t,1.5),qp(e,t,n,12,6,16,`15,15,15`,.4,r)})}function sm(){return Wp(`plaza`,512,512,(e,t,n)=>{let r=Hp(61);e.fillStyle=`#8d877c`,e.fillRect(0,0,t,n);let i=[`#b3aa9a`,`#a89f90`,`#bdb4a2`,`#9f988b`,`#ada08c`];for(let a=0;a<n;a+=16)for(let n=-(a/16%2)*16;n<t;n+=32)e.fillStyle=i[Math.floor(r()*i.length)],e.fillRect(n+.7,a+.7,30.6,14.6);e.fillStyle=`rgba(70,66,60,0.5)`;for(let r=0;r<2;r++)e.fillRect(0,r*256,t,10),e.fillRect(r*256,0,10,n);qp(e,t,n,16,20,80,`50,46,40`,.12,r),Kp(e,t,n,5e3,.06,r)})}var cm=class{w;h;cv;dv;c;d;constructor(e,t){this.w=e,this.h=t,this.cv=document.createElement(`canvas`),this.dv=document.createElement(`canvas`),this.cv.width=this.dv.width=e,this.cv.height=this.dv.height=t,this.c=this.cv.getContext(`2d`),this.d=this.dv.getContext(`2d`),this.d.fillStyle=`rgb(180,235,0)`,this.d.fillRect(0,0,e,t)}set(e,t=.7,n=.92){return this.c.fillStyle=e,this.d.fillStyle=`rgb(${Math.round(t*255)},${Math.round(n*255)},0)`,this}r(e,t,n,r){return this.c.fillRect(e,t,n,r),this.d.fillRect(e,t,n,r),this}tint(e,t,n,r,i){this.c.fillStyle=e,this.c.fillRect(t,n,r,i)}},X=128,lm=512/24,um=X/11.5;function dm(e,t,n,r,i,a,o,s,c=14,l=5){e.set(o,.6,.97).r(t,n,r,i),e.c.save(),e.c.beginPath(),e.c.rect(t,n,r,i),e.c.clip(),e.d.save(),e.d.beginPath(),e.d.rect(t,n,r,i),e.d.clip();for(let o=0,u=n;u<n+i;u+=l,o++)for(let n=t-o%2*c/2;n<t+r;n+=c)e.set(a[Math.floor(s()*a.length)],.74+s()*.06,.9).r(n+.6,u+.6,c-1,l-1);e.c.restore(),e.d.restore()}function fm(e,t,n,r,i,a,o){e.set(`#8d887b`,.5,.95).r(t,n,r,i),e.c.save(),e.c.beginPath(),e.c.rect(t,n,r,i),e.c.clip(),e.d.save(),e.d.beginPath(),e.d.rect(t,n,r,i),e.d.clip();for(let s=n;s<n+i;s+=11)for(let n=t-o()*30;n<t+r;){let t=26+o()*34;e.set(a[Math.floor(o()*a.length)],.78+o()*.1,.86).r(n+.8,s+.8,t-1.2,10),n+=t}e.c.restore(),e.d.restore()}function pm(e,t,n,r,i,a){e.set(`#e6e4de`,.7,.8).r(t,n,r,i);for(let o=n;o<n+i;o+=5)e.set(`rgb(${222+Math.floor(a()*16)},${220+Math.floor(a()*16)},${214+Math.floor(a()*16)})`,.72,.8).r(t,o,r,4),e.set(`#8f8d88`,.5,.9).r(t,o+4,r,1)}function mm(e,t,n,r,i,a,o={}){let s=o.frame??`#d9d3c4`;o.lintel!==null&&(e.set(o.lintel??`#cfc8b6`,.9,.85).r(t-3,n-7,r+6,7),e.tint(`rgba(0,0,0,0.25)`,t-3,n-.8,r+6,1.6)),o.sill!==!1&&(e.set(`#cbc5b4`,.92,.85).r(t-3,n+i,r+6,3.5),e.tint(`rgba(0,0,0,0.3)`,t-2,n+i+3.5,r+4,2)),e.set(s,.55,.7).r(t,n,r,i),e.set(o.glass??`#1d252c`,.35,.1).r(t+2,n+2,r-4,i-4);let c=e.c.createLinearGradient(0,n,0,n+i);c.addColorStop(0,`rgba(150,175,195,0.38)`),c.addColorStop(.6,`rgba(60,80,100,0.08)`),c.addColorStop(1,`rgba(0,0,0,0.2)`),e.c.fillStyle=c,e.c.fillRect(t+2,n+2,r-4,i-4),(o.blind??.5)>a()&&e.tint(`rgba(${a()>.5?`214,204,176`:`196,196,186`},0.75)`,t+2,n+2,r-4,(i-4)*(.2+a()*.3)),e.tint(`rgba(0,0,0,0.35)`,t+2,n+2,r-4,2),e.set(s,.55,.7);let l=o.panes??1;e.r(t+2,n+i/2-1,r-4,2);for(let a=1;a<l;a++)e.r(t+r*a/l-1,n+2,2,i-4)}var hm={red:{b:[`#8f3f2f`,`#9a4533`,`#86392b`,`#a04d39`,`#7c3528`,`#93422f`],m:`#5a4038`},brown:{b:[`#6a4334`,`#74493a`,`#5e3b2e`,`#7d5040`,`#664032`,`#5a372b`],m:`#3f302a`},buff:{b:[`#c2a676`,`#b99b6b`,`#c9ae80`,`#b39462`,`#bfa272`,`#ad8f60`],m:`#8d7c62`},common:{b:[`#b08466`,`#a87a5e`,`#ba9173`,`#9c7058`,`#c09c7c`,`#a5806a`,`#b38e6c`,`#94685a`],m:`#8a7a68`},stone:{b:[`#bdb7a6`,`#b5ae9c`,`#c6c0b0`,`#aea796`,`#b9b2a2`],m:`#8d887b`}},gm={red:0,brown:2,stone:4,buff:6,shopA:8,shopB:9,ware:10,frame:11,inst:13,strips:15,rows:16},_m={glass:0,nbrick:2,panel:4,mid:6,strips:7,rows:8};function vm(e,t,n=-1){let r=t*X;if(n<0)return[1-((e+1)*X-.75)/r,1-(e*X+.75)/r];let i=e*X+n*25+1;return[1-(i+23)/r,1-i/r]}function ym(){let e=new cm(512,2048),t=Hp(1914),n=e=>e*lm,r=(r,i,a)=>{let o=r*X,s=e=>o+X-e*um,c=i===`stone`;c?fm(e,0,o,512,X,hm.stone.b,t):dm(e,0,o,512,X,hm[i].b,hm[i].m,t),e.set(c?`#a9a393`:`#c9c2b0`,.95,.85).r(0,o+X-5,512,5),e.tint(`rgba(0,0,0,0.25)`,0,o+X-6.5,512,1.5);let l=n(1.2),u=n(11.6);e.tint(`rgba(255,245,225,0.08)`,l,o,u,X),e.tint(`rgba(0,0,0,0.22)`,l,o,n(2.4),X),e.tint(`rgba(0,0,0,0.1)`,l+u-n(2.4),o,n(2.4),X),e.tint(`rgba(0,0,0,0.3)`,l-1.5,o,1.5,X),e.tint(`rgba(0,0,0,0.3)`,l+u,o,3,X);let d=s(8.9),f=6.3*um,p=c?null:void 0;if(mm(e,l+n(.4),d,n(1.6),f,t,{lintel:p}),mm(e,l+n(3.3),d,n(5),f,t,{lintel:p,panes:2}),mm(e,l+u-n(2),d,n(1.6),f,t,{lintel:p}),c&&(e.set(`#9c9685`,.95,.85).r(l,d-8,u,6),e.set(`#a39d8c`,.9,.85).r(l,d+f+3,u,4)),!a)mm(e,n(17),d,n(3.4),f,t,{lintel:p});else{let t=n(16.4),r=n(4.4);e.set(c?`#a9a393`:`#cfc8b6`,.92,.85).r(t-5,s(9.6),r+10,9.6*um),e.set(`#3a2a20`,.5,.5).r(t,s(8.9),r,8.9*um),e.set(`#1d252c`,.4,.12).r(t+8,s(8.4),r-16,1.6*um).r(t+r/2-16,s(6.2),32,3*um),e.set(`#4a3528`,.55,.5).r(t+r/2-1,s(6.6),2,6.6*um),e.set(`#b3ad9e`,.98,.9).r(t-9,s(.9),r+18,.9*um)}};[`red`,`brown`,`stone`,`buff`].forEach((e,t)=>{r(t*2,e,!1),r(t*2+1,e,!0)});let i=(n,r,i)=>{let a=n*X,o=e=>a+X-e*um;dm(e,0,a,512,X,hm.buff.b,hm.buff.m,t);for(let t=0;t<2;t++){let n=t*256,[s,c,l,u]=r[t];e.set(`#55504a`,.8,.8).r(n,a,9,X).r(n+247,a,9,X),e.set(c,.85,.6).r(n+9,a+2,238,22),e.c.fillStyle=l,e.c.font=`700 15px Georgia, serif`,e.c.textAlign=`center`,e.c.textBaseline=`middle`,e.c.fillText(s,n+128,a+13.5,210),e.set(`#6f8478`,.6,.35).r(n+9,a+24,238,15),e.c.strokeStyle=`rgba(30,40,36,0.5)`,e.c.lineWidth=1;for(let t=0;t<12;t++)e.c.strokeRect(n+9+t*19.8,a+24,19.8,15);e.set(u,.7,.6).r(n+9,o(1.6),238,1.6*um),e.set(`#1a2126`,.4,.08).r(n+13,a+41,86,o(1.6)-a-43).r(n+157,a+41,86,o(1.6)-a-43);let d=e.c.createLinearGradient(0,a+41,0,o(1.6));if(d.addColorStop(0,`rgba(160,180,195,0.35)`),d.addColorStop(1,`rgba(90,80,60,0.25)`),e.c.fillStyle=d,e.c.fillRect(n+13,a+41,86,o(1.6)-a-43),e.c.fillRect(n+157,a+41,86,o(1.6)-a-43),e.set(`#0f1418`,.25,.3).r(n+103,a+41,50,87),e.set(u,.5,.5).r(n+112,a+50,32,76),e.set(`#1a2126`,.4,.1).r(n+116,a+54,24,44),i[t]){for(let r=0;r<12;r++)e.set(r%2?i[t]:`#e6dfcc`,.98,.95).r(n+9+r*19.84,a+36,19.84,20);e.tint(`rgba(0,0,0,0.3)`,n+9,a+56,238,5)}}};i(gm.shopA,[[`GROCERY`,`#23382c`,`#e9dfc0`,`#2b4034`],[`TAVERN`,`#3a1d18`,`#e8d9a8`,`#3a2a22`]],[`#2e5a3c`,``]),i(gm.shopB,[[`BAKERY`,`#e6dfcc`,`#3a2a22`,`#5a3a2a`],[`HARDWARE`,`#1f2d3f`,`#e8e2d0`,`#27323d`]],[``,`#8c3328`]);{let n=gm.ware*X;dm(e,0,n,512,X,hm.red.b,hm.red.m,t),e.set(`#c9c2b0`,.92,.85).r(0,n+X-4,512,4);for(let r=0;r<3;r++)mm(e,22+r*170.6,n+22,126,74,t,{frame:`#3d4a44`,panes:5,blind:0,lintel:`#b7b0a0`});for(let t=0;t<3;t++)e.set(`#3d4a44`,.55,.7).r(24+t*170.6,n+44,122,2).r(24+t*170.6,n+76,122,2)}for(let r=0;r<2;r++){let i=(gm.frame+r)*X,a=e=>i+X-e*um;pm(e,0,i,512,X,t),e.set(`#f4f2ec`,.85,.8).r(0,i,7,X).r(505,i,7,X);let o={frame:`#f4f2ec`,lintel:`#f4f2ec`,blind:.6};r===0?(mm(e,n(3),a(8.4),n(3),5.6*um,t,o),mm(e,n(10.5),a(8.4),n(3),5.6*um,t,o),mm(e,n(18),a(8.4),n(3),5.6*um,t,o)):(mm(e,n(3),a(8.4),n(3),5.6*um,t,o),mm(e,n(9),a(8.4),n(3),5.6*um,t,o),e.set(`#f4f2ec`,.9,.8).r(n(16)-5,a(8.6),n(3.6)+10,8.6*um),e.set(`#4a3a30`,.5,.55).r(n(16),a(8.2),n(3.6),8.2*um),e.set(`#1d252c`,.4,.12).r(n(16)+16,a(7.4),n(3.6)-32,3*um),e.set(`#9a968c`,.98,.9).r(n(14.5),a(1),n(6.6),um))}{let n=gm.inst*X;dm(e,0,n,512,X,hm.red.b,hm.red.m,t),e.set(`#c9c2b0`,.95,.85).r(0,n+X-5,512,5);for(let r=0;r<4;r++){let i=30+r*128;e.set(`#cfc8b6`,.9,.85),e.c.beginPath(),e.c.ellipse(i+34,n+34,39,20,0,Math.PI,0),e.c.fill(),e.d.beginPath(),e.d.ellipse(i+34,n+34,39,20,0,Math.PI,0),e.d.fill(),mm(e,i,n+30,68,70,t,{lintel:null,panes:2,blind:.3}),e.set(`#1d252c`,.35,.1),e.c.beginPath(),e.c.ellipse(i+34,n+32,31,14,0,Math.PI,0),e.c.fill(),e.d.beginPath(),e.d.ellipse(i+34,n+32,31,14,0,Math.PI,0),e.d.fill()}}dm(e,0,1792,512,X,hm.common.b,hm.common.m,t);{let r=e=>gm.strips*X+e*25;[`red`,`brown`,`stone`,`buff`].forEach((n,i)=>{if(n===`stone`){e.set(`#4b5248`,.95,.7).r(0,r(i),512,25),e.set(`#5d655a`,1,.6).r(0,r(i),512,5),e.set(`#3a4038`,.8,.7).r(0,r(i)+14,512,3);for(let t=4;t<512;t+=21.33)e.set(`#2f352e`,1,.7).r(t,r(i)+6,7,17),e.tint(`rgba(255,255,255,0.12)`,t,r(i)+6,2,17)}else{dm(e,0,r(i),512,25,hm[n].b,hm[n].m,t),e.set(`#d2ccba`,1,.85).r(0,r(i),512,5),e.tint(`rgba(0,0,0,0.3)`,0,r(i)+5,512,1.5);for(let t=0;t<512;t+=10.67)e.set(hm[n].b[1],.95,.9).r(t,r(i)+9,6,5),e.tint(`rgba(0,0,0,0.35)`,t+6,r(i)+9,4.6,5);e.set(hm[n].b[3],.9,.9).r(0,r(i)+15,512,3),e.tint(`rgba(0,0,0,0.25)`,0,r(i)+18,512,1.5)}}),fm(e,0,r(4),512,25,[`#aba595`,`#a39d8d`,`#b3ad9d`],t),e.set(`#beb8a7`,1,.85).r(0,r(4),512,3.5);for(let t of[4.5,17])e.set(`#d9d3c4`,.6,.7).r(n(t),r(4)+8,n(3),12),e.set(`#171d22`,.4,.15).r(n(t)+2,r(4)+10,n(3)-4,8)}return qp(e.c,512,2048,150,20,90,`30,26,22`,.1,t),qp(e.c,512,2048,70,20,80,`255,240,220`,.05,t),Kp(e.c,512,2048,22e3,.05,t,1),e}function bm(){let e=new cm(512,1024),t=Hp(2018);{e.set(`#3b4a55`,.5,.08).r(0,0,512,X);for(let n=0;n<6;n++){let r=e.c.createLinearGradient(0,0,0,128),i=.25+t()*.3;r.addColorStop(0,`rgba(150,185,210,${i})`),r.addColorStop(1,`rgba(30,45,60,${i*.6})`),e.c.fillStyle=r,e.c.fillRect(n*85.33,0,85.33,102)}e.set(`#566068`,.62,.3).r(0,102,512,26),e.set(`#c4c8ca`,.8,.4).r(0,100,512,3);for(let t=0;t<6;t++)e.set(`#c9cdcf`,.85,.35).r(t*85.33-1.5,0,3,X);e.set(`#1c2a34`,.4,.06).r(0,X,512,X);let n=e.c.createLinearGradient(0,X,0,256);n.addColorStop(0,`rgba(120,150,170,0.3)`),n.addColorStop(1,`rgba(160,140,100,0.22)`),e.c.fillStyle=n,e.c.fillRect(0,X,512,X),e.set(`#2b2f33`,.95,.5).r(0,X,512,16);for(let t=0;t<4;t++)e.set(`#3a3f44`,.8,.4).r(t*128-2,144,4,112);e.set(`#4a4f54`,.7,.6).r(0,250,512,6)}{let n=_m.nbrick*X;dm(e,0,n,512,X,[`#6b3d30`,`#744436`,`#62372b`,`#7a4a3a`,`#5a3328`],`#4a3832`,t);for(let r=0;r<3;r++)mm(e,20+r*170.6,n+24,130,80,t,{frame:`#1f2326`,panes:4,lintel:`#2a2e31`,blind:.25,sill:!0});e.set(`#c9c2b0`,.92,.85).r(0,n+X-3,512,3);let r=n+X;dm(e,0,r,512,X,[`#6b3d30`,`#744436`,`#62372b`,`#7a4a3a`],`#4a3832`,t);for(let t=0;t<3;t++)e.set(`#1f2326`,.5,.5).r(16+t*170.6,r+26,138,102),e.set(`#182026`,.35,.06).r(20+t*170.6,r+30,130,88),e.tint(`rgba(170,150,100,0.18)`,20+t*170.6,r+30,130,88),e.set(`#1f2326`,.5,.5).r(84+t*170.6,r+30,3,88);e.set(`#22262a`,1,.5).r(0,r+6,512,14)}{let n=_m.panel*X;e.set(`#b9b4a8`,.75,.8).r(0,n,512,X);for(let r=0;r<4;r++)e.set(r===1?`#4a4f55`:r===3?`#8b5f45`:`#c2bdb1`,.75,.75).r(r*128+1,n+1,126,126),mm(e,r*128+22,n+22,84,84,t,{frame:`#2b2f33`,panes:2,lintel:null,sill:!1,blind:.3});e.set(`#8f8b82`,.6,.8).r(0,n+X-2,512,2);let r=n+X;e.set(`#2f3337`,.8,.6).r(0,r,512,X),e.set(`#c9c5ba`,.9,.7).r(0,r+4,512,20);for(let t=0;t<4;t++)e.set(`#17222a`,.4,.06).r(t*128+8,r+30,112,90),e.tint(`rgba(190,170,120,0.2)`,t*128+8,r+30,112,90),e.set(`#2f3337`,.6,.5).r(t*128+62,r+30,3,90)}{let n=_m.mid*X;dm(e,0,n,512,X,[`#bfa57c`,`#b59a70`,`#c7ad86`,`#ad9268`],`#8f7e66`,t);for(let r=0;r<2;r++)mm(e,34+r*256,n+34,188,54,t,{frame:`#9aa0a2`,panes:4,lintel:`#c9c5ba`,blind:.5})}{let n=e=>_m.strips*X+e*25;e.set(`#2a2e31`,.9,.5).r(0,n(0),512,25),e.set(`#3a3f44`,1,.4).r(0,n(0),512,5),e.set(`#b9b4a8`,.8,.8).r(0,n(1),512,25),e.set(`#d4d2cb`,1,.45).r(0,n(1),512,5),e.set(`#8d8a84`,.8,.9).r(0,n(2),512,25),dm(e,0,n(3),512,25,[`#bfa57c`,`#b59a70`,`#c7ad86`],`#8f7e66`,t),e.set(`#d2ccba`,1,.85).r(0,n(3),512,5)}return Kp(e.c,512,1024,9e3,.04,t,1),e}var xm=new Map;function Sm(e){let t=`atlas`+e,n=Vp.get(t);if(n)return n;let r=xm.get(e);r||(r=e===`old`?ym():bm(),xm.set(e,r));let i=Up(r.cv,!0),a=Up(r.dv,!1),o=new Ho({map:i,roughnessMap:a,bumpMap:a,bumpScale:1.6,roughness:1,metalness:0,vertexColors:!0,side:2});return Vp.set(t,o),o}function Cm(){let e=`commonBrick`,t=Bp.get(e);if(t)return t;let n=new cm(512,512),r=Hp(77);dm(n,0,0,512,512,hm.common.b,hm.common.m,r,14,5),qp(n.c,512,512,40,20,100,`60,40,30`,.14,r),qp(n.c,512,512,30,20,80,`240,220,190`,.1,r);for(let e=0;e<2;e++)for(let t of e?[5,15.5]:[3.2,13.6,19.6]){let i=t*lm,a=e*256+62,o=2.7*lm;n.set(`#9c6a54`,.85,.9),n.c.beginPath(),n.c.ellipse(i+o/2,a+2,32.8,11,0,Math.PI,0),n.c.fill(),n.d.beginPath(),n.d.ellipse(i+o/2,a+2,32.8,11,0,Math.PI,0),n.d.fill(),mm(n,i,a,o,118,r,{lintel:null,frame:`#cfc9ba`})}for(let e=0;e<60;e++){let e=r()*512,t=40+r()*160,i=r()*512,a=n.c.createLinearGradient(0,i,0,i+t);a.addColorStop(0,`rgba(40,30,26,0.16)`),a.addColorStop(1,`rgba(40,30,26,0)`),n.c.fillStyle=a,n.c.fillRect(e,i,3+r()*8,t)}Kp(n.c,512,512,8e3,.05,r,1);let i=Up(n.cv,!0),a=Up(n.dv,!1);return Bp.set(e,i),Bp.set(e+`:d`,a),i}function wm(e,t,n,r){return Wp(e,t,n,r)}function Tm(){return wm(`porch`,256,128,(e,t,n)=>{let r=Hp(4);e.clearRect(0,0,t,n),e.fillStyle=`#8c8e8a`,e.fillRect(0,0,t,9);for(let t of[0,122,246])e.fillRect(t,0,10,n);e.fillRect(0,78,t,5),e.fillStyle=`#7d7f7b`;for(let t=14;t<122;t+=9)e.fillRect(t,83,3,45);e.strokeStyle=`#85878a`,e.lineWidth=9,e.beginPath(),e.moveTo(134,n),e.lineTo(246,6),e.stroke(),e.lineWidth=3,e.beginPath(),e.moveTo(134,n-38),e.lineTo(246,-32),e.stroke(),e.globalCompositeOperation=`source-atop`,Kp(e,t,n,1500,.15,r),e.globalCompositeOperation=`source-over`})}function Em(){return wm(`truss`,128,128,(e,t,n)=>{e.clearRect(0,0,t,n),e.strokeStyle=`#d0d2d2`,e.lineWidth=9,e.strokeRect(4,4,t-8,n-8),e.lineWidth=6,e.beginPath(),e.moveTo(4,4),e.lineTo(t-4,n-4),e.moveTo(t-4,4),e.lineTo(4,n-4),e.stroke()})}function Dm(){return wm(`railing`,64,64,(e,t,n)=>{e.clearRect(0,0,t,n),e.fillStyle=`#c9cccc`,e.fillRect(0,0,t,6),e.fillRect(0,30,t,3),e.fillRect(0,n-4,t,4);for(let r=0;r<t;r+=8)e.fillRect(r,0,2,n);e.fillRect(0,0,5,n)})}function Om(){return wm(`crowd`,512,64,(e,t,n)=>{let r=Hp(1988);e.clearRect(0,0,t,n);let i=[`#2a55a8`,`#d8d8d8`,`#c33a34`,`#f0f0ee`,`#27407a`,`#9aa4b0`,`#e0c060`,`#3a6a4a`,`#d98a50`,`#6e87c0`,`#f2f2f2`,`#1f3f8a`],a=[`#e2b594`,`#c98f6a`,`#8a5a3c`,`#f0c8a8`,`#a8744e`];for(let o=30;o<t-26;o+=50+r()*16){if(r()<.12)continue;let t=36+r()*8,s=38+r()*10;e.fillStyle=i[Math.floor(r()*i.length)],e.beginPath(),e.roundRect(o-s/2,n-t,s,t,[12,12,2,2]),e.fill(),e.fillStyle=`rgba(0,0,0,0.18)`,e.fillRect(o-s/2,n-t*.45,s,t*.45),e.fillStyle=a[Math.floor(r()*a.length)],e.beginPath(),e.ellipse(o,n-t-7,11,8,0,0,7),e.fill(),r()<.5&&(e.fillStyle=r()<.6?`#1f3f8a`:`#e8e8e8`,e.beginPath(),e.ellipse(o,n-t-9,11.5,6.5,0,Math.PI,0),e.fill())}})}function km(){return wm(`ties`,128,128,(e,t,n)=>{let r=Hp(1900);e.clearRect(0,0,t,n);for(let i=0;i<n;i+=16){let n=52+Math.floor(r()*26);e.fillStyle=`rgb(${n+10},${n},${n-8})`,e.fillRect(4,i+2,t-8,10)}e.fillStyle=`#4a4038`,e.fillRect(8,0,9,n),e.fillRect(t-17,0,9,n),e.fillStyle=`#8f8c88`,e.fillRect(29,0,4,n),e.fillRect(t-33,0,4,n),e.fillStyle=`#5a4a3a`,e.fillRect(27,0,2,n),e.fillRect(t-29,0,2,n)})}function Am(){return Wp(`track`,128,128,(e,t,n)=>{let r=Hp(1885);e.fillStyle=`#6a635a`,e.fillRect(0,0,t,n);for(let i=0;i<2600;i++){let i=70+Math.floor(r()*80);e.fillStyle=`rgb(${i+6},${i},${i-8})`,e.fillRect(r()*t,r()*n,2,2)}qp(e,t,n,10,10,40,`25,22,20`,.35,r);for(let i=0;i<n;i+=21.33){let n=44+Math.floor(r()*20);e.fillStyle=`rgb(${n+12},${n+2},${n-6})`,e.fillRect(18,i+3,t-36,11)}e.fillStyle=`#3d3632`,e.fillRect(35,0,5,n),e.fillRect(t-40,0,5,n),e.fillStyle=`#9a9692`,e.fillRect(36.5,0,2,n),e.fillRect(t-38.5,0,2,n)})}var jm={side:[0,.5,1,1],end:[0,0,.25,.5],roof:[.5,0,1,.5],under:[.3,.05,.4,.2]},Mm={lWood:{body:`#3a2f22`,band:`#3a2f22`,roof:`#2a2724`,doors:0,windows:14,stripe:`#a8905a`,low:`#2c241a`},lGreen:{body:`#3f6b54`,band:`#d9cfae`,roof:`#b9bab4`,doors:2,windows:10,stripe:`#c9682e`},lBicent:{body:`#c9ccce`,band:`#c9ccce`,roof:`#b4b7b8`,doors:2,windows:9,stripe:`#b3322e`,low:`#2f4f9a`,ribs:!0},lSteel:{body:`#b9bdc0`,band:`#2a2e33`,roof:`#a9adb0`,doors:2,windows:8,stripe:`#b3322e`,ribs:!0},carRed:{body:`#8a2a22`,band:`#d8cfae`,roof:`#8d8a80`,doors:2,windows:11},carGreen:{body:`#2f6a50`,band:`#e3dcc0`,roof:`#d6d0b8`,doors:2,windows:10,stripe:`#c9682e`},busGreen:{body:`#3c6f55`,band:`#e0d9bd`,roof:`#d9d3ba`,doors:2,windows:9},busWhite:{body:`#e4e4e0`,band:`#e4e4e0`,roof:`#dcdcd8`,doors:2,windows:8,stripe:`#3a7a55`,low:`#c9c9c4`},busModern:{body:`#e8e9ea`,band:`#22262b`,roof:`#e2e3e4`,doors:2,windows:7,stripe:`#2c5fa8`,low:`#c4c7ca`},boxcar:{body:`#6e3326`,roof:`#4b3a34`,doors:1,windows:0,planks:!0},hopper:{body:`#232322`,roof:`#151515`,doors:0,windows:0,ribs:!0}};function Nm(e){let t=`veh`+e,n=Vp.get(t);if(n)return n;let r=Mm[e],i=new Ho({map:Wp(t,512,256,(t,n)=>{let i=Hp(e.length*31);if(t.fillStyle=r.body,t.fillRect(0,0,n,128),r.planks){t.fillStyle=`rgba(0,0,0,0.25)`;for(let e=0;e<n;e+=9)t.fillRect(e,0,1.2,128);t.fillStyle=`#5a2a20`,t.fillRect(206,10,100,112),t.strokeStyle=`rgba(0,0,0,0.5)`,t.lineWidth=2,t.strokeRect(206,10,100,112),t.fillStyle=`#3a2f2a`,t.fillRect(0,0,n,5),t.fillRect(196,4,120,4)}if(r.ribs&&!r.windows){t.fillStyle=`rgba(255,255,255,0.09)`;for(let e=8;e<n;e+=42)t.fillRect(e,0,5,128);t.fillStyle=`rgba(0,0,0,0.4)`;for(let e=13;e<n;e+=42)t.fillRect(e,0,2,128);t.fillStyle=`#2f2f2d`,t.fillRect(0,0,n,8)}if(r.windows){if(r.band&&(t.fillStyle=r.band,t.fillRect(0,22,n,50)),r.low&&(t.fillStyle=r.low,t.fillRect(0,92,n,36)),r.stripe&&(t.fillStyle=r.stripe,t.fillRect(0,76,n,5)),r.ribs){t.fillStyle=`rgba(0,0,0,0.1)`;for(let e=84;e<128;e+=5)t.fillRect(0,e,n,1)}let e=r.windows,i=(n-40)/e;for(let n=0;n<e;n++){let e=20+n*i+3;t.fillStyle=r.glass??`#1c242b`,t.fillRect(e,28,i-6,38);let a=t.createLinearGradient(0,28,0,66);a.addColorStop(0,`rgba(160,185,200,0.4)`),a.addColorStop(1,`rgba(0,0,0,0.1)`),t.fillStyle=a,t.fillRect(e,28,i-6,38)}for(let e=0;e<r.doors;e++){let i=r.doors===1?n/2-22:e===0?70:n-114;t.fillStyle=r.body,t.fillRect(i-3,16,50,110),t.fillStyle=`#1c242b`,t.fillRect(i+2,24,18,56),t.fillRect(i+24,24,18,56),t.strokeStyle=`rgba(0,0,0,0.5)`,t.lineWidth=1.5,t.strokeRect(i-3,16,50,110)}t.fillStyle=`rgba(0,0,0,0.3)`,t.fillRect(0,0,n,6)}t.fillStyle=`rgba(0,0,0,0.45)`,t.fillRect(0,122,n,6),t.fillStyle=r.body,t.fillRect(0,128,128,128),r.windows&&(r.band&&(t.fillStyle=r.band,t.fillRect(0,150,128,50)),t.fillStyle=`#1c242b`,t.fillRect(12,156,44,38),t.fillRect(72,156,44,38),r.stripe&&(t.fillStyle=r.stripe,t.fillRect(0,204,128,5)),t.fillStyle=`#e8e2c0`,t.fillRect(14,222,12,8),t.fillRect(102,222,12,8)),t.fillStyle=r.roof,t.fillRect(256,128,256,128),t.fillStyle=`rgba(0,0,0,0.15)`;for(let e=256;e<512;e+=32)t.fillRect(e,128,1.5,128);e===`hopper`&&t.drawImage(am().image,262,136,244,112),t.fillStyle=`#19191a`,t.fillRect(128,128,128,128),Kp(t,512,256,4e3,.06,i,1),qp(t,512,128,14,20,70,`40,34,28`,e===`boxcar`||e===`hopper`||e===`lWood`?.22:.08,i)},!1),roughness:r.ribs&&r.windows?.38:.65,metalness:r.ribs&&r.windows?.55:.1});return Vp.set(t,i),i}function Pm(){return Wp(`farwall`,512,128,(e,t,n)=>{let r=Hp(404),i=[`#8f4a38`,`#6f4838`,`#b3ad9c`,`#a8805e`,`#7d3f30`,`#bca47a`,`#946a52`,`#a9a393`];for(let t=0;t<8;t++){let a=t*64;e.fillStyle=i[t],e.fillRect(a,0,64,n),e.fillStyle=`rgba(0,0,0,0.3)`,e.fillRect(a+63,0,1.5,n),e.fillStyle=`rgba(40,36,30,0.6)`,e.fillRect(a,0,64,6);for(let t=0;t<3;t++)for(let n=0;n<3;n++)e.fillStyle=`#20272d`,e.fillRect(a+8+n*18,16+t*38,11,22),e.fillStyle=`rgba(215,208,190,0.8)`,e.fillRect(a+7+n*18,13+t*38,13,3),r()<.4&&(e.fillStyle=`rgba(205,198,175,0.7)`,e.fillRect(a+8+n*18,16+t*38,11,8))}Kp(e,t,n,3e3,.07,r,1)})}function Fm(e,t,n,r=512,i=64){return Wp(`sign`+e+t,r,i,a=>{let o=Hp(e.length);a.fillStyle=t,a.fillRect(0,0,r,i),a.fillStyle=`rgba(0,0,0,0.22)`;for(let e=0;e<r;e+=12)a.fillRect(e,0,1.2,i);a.fillStyle=n,a.font=`700 ${Math.round(i*.62)}px Georgia, serif`,a.textAlign=`center`,a.textBaseline=`middle`,a.fillText(e,r/2,i/2+2,r-30),qp(a,r,i,14,10,50,`30,28,24`,.25,o),Kp(a,r,i,2500,.1,o,1)},!1)}function Im(e){let t=Vp.get(e);if(t)return t;let n,r=e=>new Ho({vertexColors:!0,roughness:.95,metalness:0,...e}),i=(e,t={})=>r({map:e,alphaTest:.5,side:2,...t});switch(e){case`atlasOld`:return Sm(`old`);case`atlasNew`:return Sm(`new`);case`common`:{let e=Cm(),t=Bp.get(`commonBrick:d`);n=r({map:e,roughnessMap:t,bumpMap:t,bumpScale:1.6,roughness:1,side:2});break}case`plain`:n=r({map:tm(),side:2});break;case`plank`:n=r({map:nm(),bumpMap:Gp(nm()),bumpScale:1,side:2});break;case`corr`:n=r({map:rm(),bumpMap:Gp(rm()),bumpScale:1.5,roughness:.6,metalness:.5,side:2});break;case`roof`:n=r({map:$p(),bumpMap:Gp($p()),bumpScale:.6});break;case`shingle`:n=r({map:em(),bumpMap:Gp(em()),bumpScale:1,side:2});break;case`porch`:n=i(Tm());break;case`truss`:n=i(Em(),{roughness:.6,metalness:.5});break;case`railing`:n=i(Dm(),{roughness:.5,metalness:.6});break;case`crowd`:n=i(Om(),{roughness:1});break;case`ties`:n=i(km(),{roughness:.9});break;case`track`:n=r({map:Am(),bumpMap:Gp(Am()),bumpScale:1.5});break;case`silo`:n=r({map:im(),bumpMap:Gp(im()),bumpScale:.8});break;case`coal`:n=r({map:am(),bumpMap:Gp(am()),bumpScale:3,roughness:.7});break;case`steel`:n=r({roughness:.62,metalness:.45});break;case`farWall`:n=r({map:Pm(),roughness:1});break;case`paint`:n=r({roughness:.85,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4});break;case`glass`:n=r({roughness:.08,metalness:.6});break;case`water`:n=r({roughness:.22,metalness:.1});break;case`props`:n=r({roughness:.7,metalness:.2});break;case`car`:n=r({roughness:.38,metalness:.35});break;case`leaf`:n=r({roughness:1});break;case`bleacher`:n=r({roughness:.45,metalness:.6,side:2})}return Vp.set(e,n),n}function Lm(e,t,n,r=.8,i=1){let a=`g`+e+n,o=Vp.get(a);if(o)return o;let s=t(),c=new Ho({map:s,bumpMap:r?Gp(s):null,bumpScale:r,roughness:i,vertexColors:!0,polygonOffset:n>0,polygonOffsetFactor:-n,polygonOffsetUnits:-n});return Vp.set(a,c),c}var Rm=class{pos=[];uv=[];col=[];idx=[];get empty(){return this.idx.length===0}quad(e,t,n,r,i,a){let o=this.pos.length/3;this.pos.push(e[0],e[1],e[2],t[0],t[1],t[2],n[0],n[1],n[2],r[0],r[1],r[2]),this.uv.push(i[0],i[1],i[2],i[1],i[0],i[3],i[2],i[3]);for(let e=0;e<4;e++)this.col.push(a.r,a.g,a.b);this.idx.push(o,o+1,o+2,o+1,o+3,o+2)}wall(e,t,n,r,i,a,o,s,c){this.quad([e[0],n,-e[1]],[t[0],n,-t[1]],[e[0],r,-e[1]],[t[0],r,-t[1]],[i,o,a,s],c)}poly(e,t,n,r){let i=this.pos.length/3,a=bo.triangulateShape(e.map(e=>new U(e[0],e[1])),[]);for(let i of e){this.pos.push(i[0],t,-i[1]);let e=r(i);this.uv.push(e[0],e[1]),this.col.push(n.r,n.g,n.b)}for(let e of a)this.idx.push(i+e[0],i+e[1],i+e[2])}tri(e,t,n,r,i=[0,0,1,0,.5,1]){let a=this.pos.length/3;this.pos.push(e[0],e[1],-e[2],t[0],t[1],-t[2],n[0],n[1],-n[2]),this.uv.push(...i);for(let e=0;e<3;e++)this.col.push(r.r,r.g,r.b);this.idx.push(a,a+1,a+2)}add(e,t){let n=this.pos.length/3,r=e.attributes.position,i=e.attributes.uv,a=e.attributes.color;for(let e=0;e<r.count;e++)this.pos.push(r.getX(e),r.getY(e),r.getZ(e)),this.uv.push(i?i.getX(e):0,i?i.getY(e):0),t?this.col.push(t.r,t.g,t.b):a?this.col.push(a.getX(e),a.getY(e),a.getZ(e)):this.col.push(1,1,1);if(e.index)for(let t=0;t<e.index.count;t++)this.idx.push(n+e.index.getX(t));else for(let e=0;e<r.count;e++)this.idx.push(n+e)}box(e,t,n,r,i,a,o,s,c){let l=new ra(r,i,a);c&&zm(l,c),l.rotateY(o),l.translate(e,n+i/2,-t),this.add(l,s)}build(){let e=new Ar;return e.setAttribute(`position`,new G(this.pos,3)),e.setAttribute(`uv`,new G(this.uv,2)),e.setAttribute(`color`,new G(this.col,3)),e.setIndex(this.idx),e.computeVertexNormals(),e}};function zm(e,t){let n=e.attributes.uv,r=[t.end,t.end,t.roof,t.under??t.roof,t.side,t.side];for(let e=0;e<6;e++)for(let t=0;t<4;t++){let i=e*4+t,a=r[e];n.setXY(i,a[0]+n.getX(i)*(a[2]-a[0]),a[1]+n.getY(i)*(a[3]-a[1]))}}var Bm=e=>new Fn(e),Vm=(e,t,n)=>{let r=e.attributes.position.count,i=new Float32Array(r*3);for(let a=0;a<r;a++){let r=n?n(e.attributes.position.getY(a)):1;i[a*3]=t.r*r,i[a*3+1]=t.g*r,i[a*3+2]=t.b*r}return e.setAttribute(`color`,new gr(i,3)),e};function Hm(e){let t=new Rm;for(let n of e)t.add(n);let n=t.build();return n.deleteAttribute(`uv`),n}function Um(e,t,n){let r=new Co(new Ra(e.map(e=>new U(e[0],e[1]))),{depth:t,bevelEnabled:!1,steps:1});return r.translate(0,0,-t/2),r.deleteAttribute(`uv`),Vm(r,n)}var Wm={t:{L:11.6,W:5.4,wheel:1.3,axles:[1.9,9.6],body:[[.3,1.5],[.3,3.5],[3.4,3.8],[3.5,4.3],[9.4,4.3],[9.6,1.5]],glass:[[3.7,4.3],[3.7,5.9],[9.2,5.9],[9.2,4.3]],roof:[[3.2,5.9],[3.3,6.25],[9.5,6.25],[9.6,5.9]]},thirties:{L:15.6,W:5.9,wheel:1.2,axles:[2.7,12.4],body:[[0,1],[.2,2.7],[1,3.2],[4.6,3.6],[11.6,3.6],[14.6,2.9],[15.6,2],[15.6,1]],glass:[[5,3.6],[5.7,5.2],[10.6,5.2],[12.6,3.6]],roof:[[5.5,5.2],[6,5.6],[10,5.6],[10.9,5.2]]},fifties:{L:17,W:6.3,wheel:1.15,axles:[3,13.6],body:[[0,1],[0,2.8],[.7,3.3],[16.2,3.3],[17,2.9],[17,1]],glass:[[5,3.3],[6.1,4.9],[10.9,4.9],[12.5,3.3]],roof:[[5.9,4.9],[6.4,5.2],[10.6,5.2],[11.1,4.9]]},sixties:{L:18,W:6.5,wheel:1.1,axles:[3.2,14.2],body:[[0,.9],[0,2.6],[.4,2.95],[17.6,2.95],[18,2.6],[18,.9]],glass:[[5.6,2.95],[6.9,4.4],[11.6,4.4],[13.2,2.95]],roof:[[6.7,4.4],[7,4.62],[11.5,4.62],[11.8,4.4]]},eighties:{L:15,W:5.7,wheel:1.05,axles:[2.7,12],body:[[0,.9],[0,2.5],[4,3],[15,3.1],[15,.9]],glass:[[4.3,3],[5.6,4.5],[10.8,4.5],[12.6,3.08]],roof:[[5.4,4.5],[5.7,4.7],[10.7,4.7],[11,4.5]]},sedan:{L:15.6,W:5.9,wheel:1.1,axles:[2.9,12.6],body:[[0,.9],[.2,2.4],[1,2.8],[4.2,3.15],[12.6,3.3],[15.4,3.05],[15.6,.9]],glass:[[4.4,3.16],[6.7,4.6],[10.6,4.6],[13.1,3.3]],roof:[[6.5,4.6],[6.9,4.78],[10.4,4.78],[10.8,4.6]]},suv:{L:15.6,W:6.2,wheel:1.25,axles:[2.9,12.5],body:[[0,1.1],[.1,3.1],[.9,3.5],[3.8,3.75],[15.3,3.8],[15.6,1.1]],glass:[[4,3.76],[5.6,5.45],[14.3,5.45],[15,3.8]],roof:[[5.4,5.45],[5.8,5.7],[14.1,5.7],[14.4,5.45]]}},Gm=new Map,Km=(e,t)=>{let n=Gm.get(e);return n||(n=t(),Gm.set(e,n)),n};function qm(e){return Km(`car`+e,()=>{let t=Wm[e],n=[];n.push(Um(t.body,t.W,Bm(0xffffff))),n.push(Um(t.glass,t.W-.5,new Fn(.05,.07,.09))),n.push(Um(t.roof,t.W-.35,Bm(0xffffff)));for(let e of t.axles){let r=new aa(t.wheel,t.wheel,t.W+.12,8,1);r.rotateX(Math.PI/2),r.translate(e,t.wheel,0),r.deleteAttribute(`uv`),n.push(Vm(r.toNonIndexed(),new Fn(.035,.035,.035)))}if(e===`t`||e===`thirties`){let e=new ra(t.L-1.2,.25,t.W+.9);e.translate(t.L/2,1.35,0),e.deleteAttribute(`uv`),n.push(Vm(e.toNonIndexed(),new Fn(.04,.04,.04)))}let r=Hm(n.map(e=>e.index?e.toNonIndexed():e));return r.translate(-t.L/2,0,0),r})}function Jm(e){return e<1932?[[`t`,1]]:e<1940?[[`thirties`,.75],[`t`,.25]]:e<1950?[[`thirties`,1]]:e<1958?[[`fifties`,.6],[`thirties`,.4]]:e<1964?[[`fifties`,.7],[`sixties`,.3]]:e<1980?[[`sixties`,.85],[`fifties`,.15]]:e<1988?[[`eighties`,.5],[`sixties`,.5]]:e<2e3?[[`eighties`,.6],[`sedan`,.4]]:e<2010?[[`sedan`,.65],[`suv`,.25],[`eighties`,.1]]:[[`suv`,.55],[`sedan`,.45]]}function Ym(e){return e<1932?[1184274,1184274,1184274,1451036,2757906,1710618]:e<1950?[1118481,1381653,1713206,3806998,1846820,5593178,2829102,4865068]:e<1964?[8369584,0xe6dfc8,0xc9705a,0x9cc0a0,1381653,2902640,0xd8d8d2,9054758,6983600,0xe9d38a,3356732]:e<1988?[0xe8e6de,9416905,0xb89a48,7240252,6964784,0xa82a22,0xd2c4a0,3100538,1842204,0xc97a2e,9080722,4155984]:e<2004?[0xb9bcc0,6954788,2043733,0xe8e8e4,0xc9bfa6,0xa82a22,8824512,1842204,3103304,9080722,4869973]:[0xd0d3d6,0xf2f2f0,1842207,9080725,3099256,0xa82a26,0xf2f2f0,6975349,0xc4c7ca,3828378,0xe4e2da,0x9a2f2a]}function Xm(e){return Km(`tree`+e,()=>{let t=[],n=new aa(e?.55:.45,.85,e?22:14,5,1,!0);n.translate(0,e?11:7,0),n.deleteAttribute(`uv`),t.push(Vm(n.toNonIndexed(),Bm(4010280))),(e?[[0,29,0,12,10],[5,25,3,8,7]]:[[0,21,0,10,9],[4,18,-3,6.5,6]]).forEach(([e,n,r,i,a],o)=>{let s=new Eo(1,+!o);s.deleteAttribute(`uv`),s.deleteAttribute(`normal`),s=Pd(s,.001);let c=s.attributes.position,l=new Float32Array(c.count*3),u=Bm(o?2902562:3364394);for(let t=0;t<c.count;t++){let s=.78+.44*J(t*7.3+o*31),d=c.getY(t);c.setXYZ(t,e+c.getX(t)*i*s,n+d*a*s*(d<0?.7:1),r+c.getZ(t)*i*s);let f=.45+.6*(d*.5+.5)+.3*J(t*3.1+o);l[t*3]=u.r*f,l[t*3+1]=u.g*f,l[t*3+2]=u.b*f}s.setAttribute(`color`,new gr(l,3)),s.computeVertexNormals(),t.push(s)});let r=new Rm;for(let e of t)r.add(e);let i=r.build();return i.deleteAttribute(`uv`),i})}var Zm=(e,t,n,r,i,a=6)=>{let o=new aa(e,t,n,a,1,!0);return o.translate(0,r+n/2,0),Vm(o,i)},Qm=(e,t,n,r,i,a,o)=>{let s=new ra(e,t,n);return s.translate(r,i,a),Vm(s,o)};function $m(e){return Km(`lamp`+e,()=>{if(e===`cobra`){let e=Bm(9278358),t=Qm(8.5,.35,.35,4,29.2,0,e);return t.rotateZ(.1),Hm([Zm(.28,.42,28,0,e),t,Qm(2.6,.5,1.1,8.6,29.9,0,Bm(0x9ea4a6)),Qm(1.8,.12,.8,8.7,29.6,0,Bm(0xf2efdc)),Zm(.6,.7,2.4,0,Bm(7238775))])}let t=Bm(e===`post`?2042404:1513755),n=[Zm(.22,.34,12.5,0,t),Zm(.5,.62,2.2,0,t),Zm(.42,.22,.6,12.5,t)],r=new Ao(e===`post`?.95:.8,7,5);return r.scale(1,e===`post`?1:1.35,1),r.translate(0,13.9,0),n.push(Vm(r,Bm(0xf4eed8))),e===`acorn`&&n.push(Zm(.1,.7,.5,14.9,t)),Hm(n)})}function eh(e){return Km(`pole`+e,()=>{if(e===`trolley`){let e=Bm(2830124),t=Qm(13,.25,.25,6.5,21.2,0,e);return Hm([Zm(.22,.4,24,0,e),t,Qm(13,.1,.1,6.5,22.6,0,e).rotateZ(0)])}return Hm([Zm(.36,.55,34,0,Bm(4864812),5),Qm(.35,.4,8,0,31.5,0,Bm(4141606)),Qm(.35,.4,6.4,0,28.8,0,Bm(4141606)),Zm(.9,.9,2.6,23.5,Bm(6120550),6).translate(.9,0,0)])})}function th(){return Km(`wagon`,()=>{let e=Bm(4863526),t=Bm(1644567),n=Bm(3811870),r=[];r.push(Qm(9,2.6,4.6,-4,4.4,0,e),Qm(8.4,.5,4,-4,5.9,0,t),Qm(1.4,1.2,4,.8,5.2,0,e));for(let e of[-6.6,-1.2]){let t=new aa(e<-4?2.3:1.8,e<-4?2.3:1.8,5.4,8,1);t.rotateX(Math.PI/2),t.translate(e,e<-4?2.3:1.8,0),r.push(Vm(t,Bm(2760986)))}r.push(Qm(6.2,2.4,1.9,6.4,4.5,0,n),Qm(1.3,2.6,1.2,9.6,5.9,0,n).rotateZ(0),Qm(2.2,1.1,1,10.7,6.9,0,n));for(let e of[4,8.8])for(let t of[-.6,.6])r.push(Qm(.5,3.4,.5,e,1.7,t,n));return r.push(Qm(5,.2,.2,2.6,3.6,1.2,e),Qm(5,.2,.2,2.6,3.6,-1.2,e)),Hm(r)})}function nh(e,t,n,r,i=!0){if(!n.length)return null;let a=new Mi(e,t,n.length),o=new $t,s=new kt,c=new W(0,1,0),l=new Fn;return n.forEach((e,t)=>{s.setFromAxisAngle(c,e.ang),o.compose(new W(e.u,e.y??0,-e.v),s,new W(e.s??1,e.sy??e.s??1,e.s??1)),a.setMatrixAt(t,o),e.color!==void 0&&a.setColorAt(t,l.setHex(e.color))}),a.instanceMatrix.needsUpdate=!0,a.instanceColor&&(a.instanceColor.needsUpdate=!0),a.userData.feature=r,a.castShadow=i,a.receiveShadow=!0,a.raycast=()=>{},a.frustumCulled=!1,a}var rh=[.9964,-.0842],ih=[.0842,.9964],ah=e=>[e[0]*rh[0]+e[1]*rh[1],e[0]*ih[0]+e[1]*ih[1]],oh=(e,t)=>[e*rh[0]+t*ih[0],e*rh[1]+t*ih[1]],sh=Math.atan2(rh[1],rh[0]),ch=Math.atan2(ih[1],ih[0]),lh=(e,t,n,r)=>[[e,t],[e+rh[0]*n,t+rh[1]*n],[e+rh[0]*n+ih[0]*r,t+rh[1]*n+ih[1]*r],[e+ih[0]*r,t+ih[1]*r]],uh=(e,t,n,r)=>[oh(e,t),oh(n,t),oh(n,r),oh(e,r)],dh={0x4b71fe74:1923,0xc895bdf:1915,31136054:1941,0xc895c3f:2005,424621447:2018,445947686:2018,445947685:2018,0x4b701bed:2023,0xc896716:1900},fh=new Set([0x4537ceb1]),ph={0xc8960ef:3,0xc89610d:3,31136054:2},mh=[{feature:`seminary`,from:1893,to:1914,p:[[73,342],[136,336],[132,294],[69,300]],storeys:3.5,roof:`hip`,color:9062970,style:`inst`},{feature:`seminary`,from:1892,to:1914,p:[[252,339],[321,333],[318,303],[250,309]],storeys:2.2,roof:`hip`,color:7226936,style:`inst`},...[8,35,62].map((e,t)=>({feature:`sheffieldFlats`,from:1905,to:2024,p:lh(453+.0845*e,e,90,25),storeys:3,color:[0x9a5a44,0xa56a4f,9064252][t],style:`flat`})),...[[40,38,70,1],[78,30,90,2],[108,44,64,1],[152,26,100,3],[178,40,80,2],[218,34,60,1],[252,44,96,3]].map(([e,t,n,r],i)=>({feature:`addisonRow`,from:1914,to:2015,p:lh(e-ih[0]*n,-297-.0845*e-ih[1]*n,t,n),storeys:r,color:[0xa39480,9399125,0x9a5a44,0xb08a68,8213828,0xa56a4f,9064252][i],style:`shop`})),{feature:`addisonRow`,from:1923,to:2015,p:lh(70,-478,96,70),storeys:5.5,color:9132614,style:`ware`},{feature:`gasStation`,from:1930,to:1975,p:lh(305,-372,46,26),storeys:1,color:0xe4e0d6},{feature:`addisonRow`,from:1914,to:1929,p:lh(300,-392,40,70),storeys:2,color:9399125,style:`shop`},{feature:`addisonRow`,from:1976,to:2015,p:lh(300,-392,40,70),storeys:1,color:0xa39480,style:`shop`},{feature:`gasStation`,from:1930,to:1975,p:lh(500,418,64,30),storeys:1,color:0xe8e4da},{feature:`cornerStand`,from:1933,to:1940,p:lh(470,288,26,30),storeys:.8,color:0xc9c2b0},{feature:`frameHouse`,from:1890,to:2004,p:[[-67,505],[-50,504],[-53,468],[-70,469]],storeys:1.8,roof:`hip`,color:0xc8c0ae,style:`frame`},{feature:`pipeYard`,from:1890,to:1929,p:lh(-455,-160,28,110),storeys:1,color:7825754},{feature:`pipeYard`,from:1890,to:1929,p:lh(-410,-150,26,100),storeys:1,color:7825754},{feature:`mcdonalds`,from:1980,to:2015,p:lh(-440,-135,52,86),storeys:1.2,color:0xb9a88c},{feature:`lotShops`,from:1965,to:2004,p:lh(-372,150,30,46),storeys:1,color:0xc7bfae},{feature:`lotShops`,from:1965,to:2004,p:lh(-400,215,34,70),storeys:1,color:0xa7a59c}],hh={451958286:1999,450948749:1996,451958287:1998,451958285:2e3,450948750:2005,451958288:2004,451958289:2002,451958290:2003,451958291:2001},gh=[[-133,1070],[-188,424],[-221,53],[-265,-38],[-373,-188],[-520,-330]],_h=(e,t)=>e.map((n,r)=>{let i=e[Math.max(0,r-1)],a=e[Math.min(e.length-1,r+1)],o=zd(i,a)||1;return[n[0]-(a[1]-i[1])/o*t,n[1]+(a[0]-i[0])/o*t]}),vh=e=>e.reduce((t,n)=>[t[0]+n[0]/e.length,t[1]+n[1]/e.length],[0,0]),yh=e=>Math.abs(e.reduce((t,n,r)=>t+n[0]*e[(r+1)%e.length][1]-e[(r+1)%e.length][0]*n[1],0))/2,bh=e=>-200-(e+210)*.472;function xh(e){let t=vh(e.p),n=e.name||``;return/Caretaker/.test(n)?`caretaker`:/Zachary/.test(n)?`hotel`:/Gallagher/.test(n)?`gallagher`:/Addison & Clark|DraftKings|Chick-fil-A/.test(n)||e.id===445947685?`newBuild`:t[0]<-228&&t[0]>bh(t[1])-10&&t[1]>-120&&t[1]<400?`gallagher`:t[0]<bh(t[1])&&t[0]>bh(t[1])-190&&t[1]>-190&&t[1]<60&&e.levels>=5?`hotel`:e.levels>=6?`newBuild`:`blockOld`}var Sh={e0:-735,e1:742,n0:-592,n1:748},Ch=new WeakMap;function wh(){let e=new W(rh[0],0,-rh[1]),t=new W(ih[0],0,-ih[1]);return[new Rr(e.clone(),-Sh.e0),new Rr(e.clone().negate(),Sh.e1),new Rr(t.clone(),-Sh.n0),new Rr(t.clone().negate(),Sh.n1)]}var Th=402,Eh=-251,Dh=[150,150],Oh=[[362,-218],[362,365],[-226,365],[-226,-142],[-183,-218]].map(e=>oh(e[0],e[1])),kh=new WeakMap,Ah=(e,t,n)=>{let r=n[0]-t[0],i=n[1]-t[1],a=r*r+i*i||1,o=Math.max(0,Math.min(1,((e[0]-t[0])*r+(e[1]-t[1])*i)/a)),s=[t[0]+r*o,t[1]+i*o];return[zd(e,s),s]};function jh(e,t,n,r=!1){let i=1e9,a=null,o=t;for(let s of e.segs){if(s.r.service!==r||s.r.name===n)continue;let[e,c]=Ah(t,s.a,s.b);e<i&&(i=e,a=s.r,o=c)}return{d:i,r:a,c:o}}var Mh=(e,t,n,r)=>{for(let i of e.segs)if(!(i.r.service||i.r.name===n)&&Ah(t,i.a,i.b)[0]<i.r.hw+r)return!0;return!1},Nh=(e,t=0)=>{let n=ah(e);return n[0]>Sh.e0-t&&n[0]<Sh.e1+t&&n[1]>Sh.n0-t&&n[1]<Sh.n1+t};function Ph(e){let t=kh.get(e);if(t)return t;let n=e.roads.filter(e=>e.p.length>1).map(e=>{let t=e.name??`alley`+e.id,n=e.kind===`service`,r=/Clark/.test(t),i=/Addison/.test(t),a=/Sheffield|Racine/.test(t),o=/Waveland/.test(t);return{name:t,kind:e.kind,p:e.p.map(e=>[e[0],e[1]]),service:n,main:r||i||a,green:!(r||i),hw:n?7.5:r?23:i?22:a?20:o?18:15,walk:r||i?10.4:a?18:o?20:16}}),r={roads:n,segs:[],pieces:[],nodes:[],bld:new Map};for(let e of n)for(let t=0;t<e.p.length-1;t++)zd(e.p[t],e.p[t+1])>.5&&r.segs.push({a:e.p[t],b:e.p[t+1],r:e});for(let e of n){let t=0,n=e.service?40:16;for(let i=0;i<e.p.length-1;i++){let a=e.p[i],o=e.p[i+1],s=zd(a,o);if(s<.5)continue;let c=Math.max(1,Math.round(s/n)),l=[(o[0]-a[0])/s,(o[1]-a[1])/s],u=[-l[1],l[0]];for(let n=0;n<c;n++){let i=[a[0]+(o[0]-a[0])*n/c,a[1]+(o[1]-a[1])*n/c],d=[a[0]+(o[0]-a[0])*(n+1)/c,a[1]+(o[1]-a[1])*(n+1)/c],f=[(i[0]+d[0])/2,(i[1]+d[1])/2],p=Nh(f)||/Clark/.test(e.name),m=t=>!e.service&&!Mh(r,[f[0]+u[0]*t*(e.hw+5),f[1]+u[1]*t*(e.hw+5)],e.name,.5)&&!Mh(r,[f[0]+u[0]*t*(e.hw+e.walk*.7),f[1]+u[1]*t*(e.hw+e.walk*.7)],e.name,.5);r.pieces.push({r:e,a:i,b:d,t:l,n:u,m:f,L:s/c,s:t+(n+.5)*s/c,clear:!e.service&&!Mh(r,f,e.name,9),inNear:p,open:[m(1),m(-1)]})}t+=s}}let i=new Map;for(let e of n)e.service||e.p.forEach((t,n)=>{let r=Math.round(t[0])+`,`+Math.round(t[1]);i.has(r)||i.set(r,[]),i.get(r).push({r:e,i:n})});for(let e of i.values())if(!(new Set(e.map(e=>e.r.name)).size<2))for(let{r:t,i:n}of e)for(let i of[-1,1]){let a=t.p[n],o=t.p[n+i];if(!o)continue;let s=zd(a,o);s<30||r.nodes.push({p:a,r:t,t:[(o[0]-a[0])/s,(o[1]-a[1])/s],other:Math.max(...e.filter(e=>e.r.name!==t.name).map(e=>e.r.hw+(/Clark/.test(e.r.name)||/Clark/.test(t.name)?12:0)))})}return kh.set(e,r),r}function Fh(e,t,n){let r=e.bld.get(t);if(r)return r;let i=n.slice();i.length>3&&zd(i[0],i[i.length-1])<.05&&i.pop(),bo.isClockWise(i.map(e=>new U(e[0],e[1])))&&(i=i.reverse());let a=[],o=vh(i),s=-1,c=0,l=[0,0],u=!1;for(let t=0;t<i.length;t++){let n=i[t],r=i[(t+1)%i.length],o=zd(n,r)||1,d=[(r[1]-n[1])/o,-(r[0]-n[0])/o],f=[(n[0]+r[0])/2,(n[1]+r[1])/2],p=jh(e,f),m=p.d||1,h=o>5&&p.d<78&&(d[0]*(p.c[0]-f[0])+d[1]*(p.c[1]-f[1]))/m>.55;a.push(h),h&&o>c&&(c=o,s=t,l=d,u=!!p.r&&!p.r.green&&p.d<64)}let d=-1,f=0;if(s>=0)for(let e=0;e<i.length;e++){let t=i[e],n=i[(e+1)%i.length],r=zd(t,n)||1,o=[(n[1]-t[1])/r,-(n[0]-t[0])/r],s=-(o[0]*l[0]+o[1]*l[1]);!a[e]&&s>.7&&r*s>f&&(f=r*s,d=e)}let p={p:i,face:a,front:s,rear:d,shop:u,area:yh(i),c:o};return e.bld.set(t,p),p}function Ih(e){let t=0,n=0;for(let r=0;r<e.length;r++){let i=zd(e[r],e[(r+1)%e.length]);i>n&&(n=i,t=r)}let r=e[t],i=e[(t+1)%e.length],a=[(i[0]-r[0])/n,(i[1]-r[1])/n],o=[-a[1],a[0]],s=e.map(e=>e[0]*a[0]+e[1]*a[1]),c=e.map(e=>e[0]*o[0]+e[1]*o[1]),l=(Math.max(...s)-Math.min(...s))/2,u=(Math.max(...c)-Math.min(...c))/2,d=(Math.max(...s)+Math.min(...s))/2,f=(Math.max(...c)+Math.min(...c))/2,p=[a[0]*d+o[0]*f,a[1]*d+o[1]*f];return u>l&&([l,u]=[u,l],[a,o]=[o,a]),{c:p,ax:a,bx:o,hl:l,hs:u,rect:l*u*4}}var Lh=e=>new Fn(e),Rh=(e,t)=>Math.min(...t.map((n,r)=>Ah(e,n,t[(r+1)%t.length])[0])),zh={side:[0,.52,.12,.62],end:[0,.52,.12,.62],roof:[0,.52,.02,.54]},Bh=Lh(0xffffff),Vh=new Map;function Hh(e,t){let n=new On;n.name=`context-`+t,Ch.has(e)||Ch.set(e,{...e,buildings:e.buildings.filter(e=>e.p.every(e=>Nh(e,-4))),rooftops:e.rooftops.filter(e=>e.p.every(e=>Nh(e,-4)))}),e=Ch.get(e);let r=Ph(e),i=t<1930?`early`:t<1970?`mid`:`late`,a=(e,t,r,i=!0)=>{let a=new bi(t,r);return a.userData.feature=e,a.castShadow=i,a.receiveShadow=!0,n.add(a),a},o=new Map,s=(e,t,n,r=!0)=>{let i=e+`|`+t,a=o.get(i);return a||(a={gb:new Rm,feat:e,m:n??Im(t),cast:r},o.set(i,a)),a.gb},c=e=>{e&&n.add(e)},l=(e,t,n,r,i=[0,1,0],a)=>{let o=t[1][0]-t[0][0],s=t[1][1]-t[0][1],c=t[1][2]-t[0][2],l=t[3][0]-t[0][0],u=t[3][1]-t[0][1],d=t[3][2]-t[0][2],f=(s*d-c*u)*i[0]+(c*l-o*d)*i[1]+(o*u-s*l)*i[2]<0,p=f?[t[0],t[3],t[2],t[1]]:t,m=e.pos.length/3;p.forEach((t,i)=>{if(e.pos.push(t[0],t[1],t[2]),a){let t=f?[0,3,2,1][i]:i;e.uv.push(a[t*2],a[t*2+1])}else e.uv.push(t[0]/r,-t[2]/r);e.col.push(n.r,n.g,n.b)}),e.idx.push(m,m+1,m+2,m,m+2,m+3)},u=e=>t=>[t[0]/e,t[1]/e],d=(e,t,n,r,i,a=Bh)=>{let o=_h(t,n),s=_h(t,-n),c=0;for(let n=0;n<t.length-1;n++){let u=zd(t[n],t[n+1]);l(e,[[o[n][0],r,-o[n][1]],[s[n][0],r,-s[n][1]],[s[n+1][0],r,-s[n+1][1]],[o[n+1][0],r,-o[n+1][1]]],a,1,[0,1,0],[0,c/i,1,c/i,1,(c+u)/i,0,(c+u)/i]),c+=u}},f=t<1930?`brick`:t<1960?`old`:t<1990?`mid`:`new`,p=t<1930?`macadam`:f,m=t<1930?`alleyDirt`:t<1955?`cinder`:`alleyConc`,h=Lm(`rd`+f,()=>Yp(f),2,f===`brick`?1.6:.7),g=Lm(`rd`+p,()=>Yp(p),1,.7),_=Lm(`al`+m,()=>Yp(m),1,.8),v=Lm(`walk`+(t<1950),()=>Xp(t<1950),0,.5),y=Lm(`yard`,()=>Zp(`yard`),0,.6),b=Lm(`lot`+i,()=>Qp(i),0,.6),x=-.5,S=-.62,C=-.46;{s(`streets`,`lot`,b,!1).poly(uh(Sh.e0,Sh.n0,Sh.e1,Sh.n1),S,Bh,u(96)),s(`streets`,`apron`,Lm(`apron`+(t<1930),()=>Yp(t<1930?`cinder`:`alleyConc`),0,.5),!1).poly(Oh,-.45,Lh(t<1930?0xd8d0c0:0xd0cec8),u(64));let e=s(`streets`,`plain`,void 0,!1),n=Lh(2303788),r=uh(Sh.e0+.75,Sh.n0+.75,Sh.e1-.75,Sh.n1-.75);for(let t=0;t<4;t++){let i=r[t],a=r[(t+1)%4];e.wall(a,i,-22,S,0,1,0,1,n)}}let w=s(`streets`,`paint`,void 0,!1);{let e=e=>e.service?s(`streets`,`alley`,_,!1):e.main?s(`streets`,`main`,h,!1):s(`streets`,`res`,g,!1);for(let t of r.segs){let n=[(t.a[0]+t.b[0])/2,(t.a[1]+t.b[1])/2];if(!/Clark/.test(t.r.name)&&!Nh(t.a,30)&&!Nh(t.b,30)&&!Nh(n))continue;let r=zd(t.a,t.b),i=t.r.hw,a=(t.b[0]-t.a[0])/r,o=(t.b[1]-t.a[1])/r,s=i*.5,c=t.r.service?-.54:x,u=[t.a[0]-a*s,t.a[1]-o*s],d=[t.b[0]+a*s,t.b[1]+o*s];l(e(t.r),[[u[0]-o*i,c,-(u[1]+a*i)],[d[0]-o*i,c,-(d[1]+a*i)],[d[0]+o*i,c,-(d[1]-a*i)],[u[0]+o*i,c,-(u[1]-a*i)]],Bh,64)}t<=2014&&s(`streets`,`res`,g,!1).poly(uh(-306,-150,-226,372),x,Bh,u(64));let n=s(`streets`,`walk`,v,!1),i=s(`streets`,`grass`,y,!1),a=Lh(0xcfcdc6),o=Lh(t<1950?0xb9b4a8:0xc4c2bc),c=Lh(t<1930?0xd8d0a8:0xffffff);for(let e of r.pieces){let t=e.r;if(!t.service&&e.inNear&&Nh(e.m,60))for(let r of[1,-1]){if(!e.open[r>0?0:1])continue;let s=(t,n,i)=>[t[0]+e.n[0]*r*n,i,-(t[1]+e.n[1]*r*n)],u=(t,n,r,i,a,o,c=[0,1,0])=>l(t,[s(e.a,n,r),s(e.b,n,r),s(e.b,i,a),s(e.a,i,a)],o,20,c),d=t.green?Math.min(8,t.walk*.42):0,f=t.hw,p=f+.6,m=p+d,h=f+t.walk;u(n,f,x,f,0,o,[-e.n[0]*r,.2,e.n[1]*r]),u(n,f,0,p,0,o),d&&u(i,p,0,m,0,c),u(n,m,0,h,0,a),u(t.green?i:n,h,0,h+13,S,t.green?c:a)}}let d=Lh(0xe6e4dc),f=Lh(0xd9a521),p=-.47,m=(e,t,n,r,i=0,a=1)=>{let o=[e.a[0]+(e.b[0]-e.a[0])*i,e.a[1]+(e.b[1]-e.a[1])*i],s=[e.a[0]+(e.b[0]-e.a[0])*a,e.a[1]+(e.b[1]-e.a[1])*a],c=(t,n)=>[t[0]+e.n[0]*n,p,-(t[1]+e.n[1]*n)];l(w,[c(o,t-n/2),c(s,t-n/2),c(s,t+n/2),c(o,t+n/2)],r,8)};if(t>=1935)for(let e of r.pieces){let n=e.r;if(n.main&&e.clear&&e.inNear&&(/Clark/.test(n.name)&&t<=Rp.streetcar.to||(t<1971?m(e,0,.45,d,.1,t<1955?.9:.6):(m(e,-.45,.35,f),m(e,.45,.35,f))),t>=1985))for(let r of[1,-1])m(e,r*(n.hw-8),.35,d),t>=2012&&!/Racine/.test(n.name)&&m(e,r*(n.hw-13),.35,d)}if(t>=1935)for(let e of r.nodes){if(!Nh(e.p,-40))continue;let n=e.r,r=e.t,i=[-r[1],r[0]],a=e.other+5,o=(t,n)=>[e.p[0]+r[0]*t+i[0]*n,p,-(e.p[1]+r[1]*t+i[1]*n)],s=(e,t,n,r)=>l(w,[o(e,n),o(t,n),o(t,r),o(e,r)],d,8);if(t>=1990&&n.main)for(let e=-n.hw+2;e<n.hw-3;e+=4.2)s(a,a+9,e,e+2);else s(a,a+.6,-n.hw+1,n.hw-1),s(a+8,a+8.6,-n.hw+1,n.hw-1);t>=1960&&s(a+13,a+14.2,t>=1971?.8:.3,n.hw-1)}}let T=new Map,E=t<1920?.94:t<1962?.8:t<1985?.9:1,D=[3881271,4538943,5723215,7301987,5065286].concat(t>=1975?[9277326,0x9c9e9c]:[],t>=2005?[0xc9cac6,0xd6d7d2,0xb7b9b6]:[]),O=[0xe8e4d8,0xd9d2bc,0xc9ccc0,0xb7a98c,0xa7b0a4,0xe0d8c4,9406070,0xd8c9a0],k=e=>{let n=Fh(r,e.key,e.p),i=n.p,a=J(e.id*1.7),o=J(e.id*3.1+7),c=J(e.id*5.3+2),d=Math.max(1,Math.round(e.storeys)),f=e.style===`glass`||e.style===`nbrick`||e.style===`panel`||e.style===`mid`,p=e.style===`flat`||e.style===`inst`||e.style===`frame`?3:0,m=e.storeys*11.5+3,h=(m-p)/d,g=e.style===`frame`||e.hip?0:e.style===`plain`?1.2:f?3.4:2.6,_=m+g,v=-.7,y=(.88+.2*a)*(f?1:E),b=new Fn(y,y*(.97+.04*o),y*(.94+.06*c)),x=e.style===`frame`?Lh(e.color&&a<0?e.color:O[Math.floor(o*O.length)]).multiplyScalar(E):e.style===`plain`?Lh(e.color??0xb9b4a8).multiplyScalar(.95*(t<1962?.92:1)):b,S=s(e.feat,f?`atlasNew`:`atlasOld`),C=f?_m.rows:gm.rows,w=f?_m.strips:gm.strips,T=e.face??`red`,k=[`red`,`brown`,`stone`,`buff`].indexOf(T),A,j,M,N=-1;e.style===`flat`?(A=gm[T],j=A+1,M=k,N=4):e.style===`shop`?(A=gm[T===`stone`?`buff`:T],j=a<.5?gm.shopA:gm.shopB,M=T===`stone`?3:k):e.style===`ware`?(A=j=gm.ware,M=0):e.style===`inst`?(A=j=gm.inst,M=0,N=4):e.style===`frame`?(A=gm.frame,j=A+1,M=-1):e.style===`mid`?(A=j=_m.mid,M=3):f?(A=_m[e.style],j=A+1,M=+(e.style===`panel`)):(A=j=0,M=-1);let P=a*3;for(let t=0;t<i.length;t++){let r=i[t],a=i[(t+1)%i.length],o=zd(r,a);if(o<.05)continue;if(e.style===`plain`){s(e.feat,`plain`).wall(r,a,v,_,P,P+o/14,0,_/14,x),P+=o/14;continue}if(!(n.face[t]||f||e.style===`frame`||e.style===`inst`||e.style===`ware`)||o<5){let t=P+Math.max(.25,Math.round(o/6)/4);s(e.feat,`common`).wall(r,a,v,_,P,t,(v-p)/(2*h)+e.id%2*.5,(_-p)/(2*h)+e.id%2*.5,b),P=t;continue}let c=Math.max(.5,Math.round(o/12)/2),l=e.style===`frame`?x:b,u=n.face[t];for(let e=0;e<d;e++){let[t,n]=vm(e===0&&u?j:A,C),i=e===0?N>=0?p:v:p+e*h,o=p+(e+1)*h;S.wall(r,a,i,o,0,c,t,n,l)}if(N>=0){let[e,t]=vm(w,C,N);S.wall(r,a,v,p,0,c,e,t,l)}if(g>0&&M>=0){let[e,t]=vm(w,C,M);S.wall(r,a,m,_,0,c,e,t,l)}}let F=Ih(i);if(e.style===`frame`||e.hip){let t=e.hip?F.hs*.62:F.hs*.95,n=e.hip?F.hs:0,r=Lh(e.hip&&e.style!==`frame`?[6962995,4867908][e.id%2]:[4867908,5917244,4016706,5591630][Math.floor(c*4)]),a=(e,t,n)=>[F.c[0]+F.ax[0]*e+F.bx[0]*t,n,F.c[1]+F.ax[1]*e+F.bx[1]*t],d=e=>[e[0],e[1],-e[2]],f=1.2,p=s(e.feat,`shingle`),h=a(-(F.hl-n),0,m+t),g=a(F.hl-n,0,m+t),_=F.hl*2/12,v=a(-F.hl-f,-F.hs-f,m-.6),y=a(-F.hl-f,F.hs+f,m-.6),b=a(F.hl+f,-F.hs-f,m-.6),S=a(F.hl+f,F.hs+f,m-.6);if(l(p,[d(v),d(b),d(g),d(h)],r,1,[0,1,0],[0,0,_,0,_,2,0,2]),l(p,[d(S),d(y),d(h),d(g)],r,1,[0,1,0],[0,0,_,0,_,2,0,2]),n)p.tri(y,v,h,r,[0,0,2,0,1,2]),p.tri(b,S,g,r,[0,0,2,0,1,2]);else{let n=x,r=s(e.feat,`plain`);r.tri(a(-F.hl,F.hs,m),a(-F.hl,-F.hs,m),a(-F.hl,0,m+t*F.hs/(F.hs+f)),n),r.tri(a(F.hl,-F.hs,m),a(F.hl,F.hs,m),a(F.hl,0,m+t*F.hs/(F.hs+f)),n)}s(e.feat,`plain`).poly(i,m-.2,Lh(5591114),u(20)),o<.8&&s(e.feat,`plain`).box(F.c[0]+F.ax[0]*F.hl*.3+F.bx[0]*F.hs*.35,F.c[1]+F.ax[1]*F.hl*.3+F.bx[1]*F.hs*.35,m,2,t+3,2,0,Lh(8014394).multiplyScalar(E))}else{let r=Lh(f?[0xb9bbb8,0xa9aba8,0xc9cac6][e.id%3]:D[Math.floor(c*D.length)]);s(e.feat,`roof`,void 0,!1).poly(i,m,r,u(48));let l=(e,t)=>{let r=i[Math.floor(e*i.length)%i.length];return[n.c[0]+(r[0]-n.c[0])*t,n.c[1]+(r[1]-n.c[1])*t]},g=s(e.feat,`plain`);if(!f&&e.style!==`plain`&&n.area>600){for(let t=0;t<(n.area>2200?2:1);t++){let n=l(o+t*.47,.74);Ud(n,i)&&s(e.feat,`common`).box(n[0],n[1],m,2,5.5,2,sh,b,zh)}if(n.area>2600){let e=l(c,.3);Ud(e,i)&&Rh(e,i)>8&&g.box(e[0],e[1],m,8,7,6,sh,Lh(9406070).multiplyScalar(E))}else if(a>.55){let e=l(a,.25);g.box(e[0],e[1],m,5,1.2,3.5,sh,Lh(0xaab4b8))}}if((f||t>=1972)&&n.area>1500&&(f||a>.4))for(let t=0;t<(f?Math.min(6,Math.ceil(n.area/4e3)):1);t++){let n=l(c+t*.31,.2+.45*J(e.id+t));Ud(n,i)&&Rh(n,i)>6&&g.box(n[0],n[1],m,7,3.6,5,sh,Lh(0xa9aeb0))}if(e.style===`flat`&&n.rear>=0&&d>=2&&n.area>900){let r=i[n.rear],a=i[(n.rear+1)%i.length],o=zd(r,a);if(o>14){let n=(a[0]-r[0])/o,i=(a[1]-r[1])/o,c=i,l=-n,f=Math.min(o*.8,26),m=(o-f)/2,_=7.5,y=[r[0]+n*m,r[1]+i*m],b=[r[0]+n*(m+f),r[1]+i*(m+f)],x=[b[0]+c*_,b[1]+l*_],S=[y[0]+c*_,y[1]+l*_],C=s(e.feat,`porch`),w=p+d*h,T=Lh(t<1950?0x9a958a:0xb4b6b2),E=f/12;C.wall(S,x,-.29999999999999993,w,0,E,-(p-v)/h,d,T),C.wall(y,S,-.29999999999999993,w,0,_/12,-(p-v)/h,d,T),C.wall(x,b,-.29999999999999993,w,0,_/12,-(p-v)/h,d,T);for(let e=0;e<=d;e++)g.poly([y,b,x,S],p+e*h-(e===d?.6:.2),Lh(e===d?5591630:9079428),u(12))}}}return m};for(let n of e.buildings){let e=xh(n);if(fh.has(n.id)||(dh[n.id]??Rp[e].from)>t||n.p.length<3)continue;let i=yh(n.p),a=Fh(r,`b`+n.id,n.p),o=n.levels||ph[n.id]||(i<500?1:2+ +(J(n.id)>.45)),s=J(n.id*2.3+1),c=Ih(a.p),l=a.area>c.rect*.82,u,d=s<.34?`red`:s<.56?`brown`:s<.82?`stone`:`buff`,f=!1,p;e===`hotel`?u=`nbrick`:e===`gallagher`?u=`glass`:e===`newBuild`?u=n.id%2?`panel`:`glass`:(dh[n.id]??0)>=1990?u=`nbrick`:e===`caretaker`?(u=`flat`,d=`red`,f=!0):n.id===0xc895bdf?(u=`inst`,f=!0):n.id===0xc896716||o>=5?u=`ware`:i<520||a.front<0?(u=`plain`,p=t<1925?[7036236,8022614,5918790][n.id%3]:[9398869,0xa39a8a,7825754,0xb0a898,9859932][n.id%5]):a.shop||/retail|commercial/.test(n.kind)||n.name&&o<=3&&a.front>=0?(u=`shop`,d===`stone`&&(d=`buff`)):u=i<1500&&o<=2&&l&&J(n.id*.77)<.6?`frame`:`flat`,T.set(n.id,k({key:`b`+n.id,id:n.id,p:n.p,storeys:o,feat:e,style:u,face:d,hip:f,color:p}))}if(t>=1930)for(let n of e.buildings){let e=xh(n);if(e!==`newBuild`&&e!==`hotel`||(dh[n.id]??Rp[e].from)<=t||t>2015||n.p.length<3)continue;let i=Fh(r,`b`+n.id,n.p);Ud(i.c,Oh)||(t>=1960?s(`parking`,`flatstalls3`,Lm(`stalls`,om,3,.6),!1).poly(i.p,C,Bh,e=>{let t=ah(e);return[t[0]/54,t[1]/60]}):s(`parking`,`flatcinder3`,Lm(`cinder`,()=>Yp(`cinder`),3,.6),!1).poly(i.p,C,Bh,u(64)))}if(mh.forEach((e,n)=>{if(t<e.from||t>e.to||t<Rp[e.feature].from)return;let i=e.feature===`seminary`&&t>1914?`frameHouse`:e.feature;k({key:`L`+n,id:9e3+n*37,p:e.p,storeys:e.storeys,feat:i,style:e.style??`plain`,face:[`red`,`brown`,`stone`,`buff`][n%4],hip:e.roof===`hip`,color:e.color});let a=Ih(e.p);if(e.feature===`gasStation`){let e=jh(r,a.c),t=e.d||1,n=(e.c[0]-a.c[0])/t,o=(e.c[1]-a.c[1])/t,c=[a.c[0]+n*(a.hs+14),a.c[1]+o*(a.hs+14)],l=Math.atan2(a.ax[1],a.ax[0]),d=s(i,`plain`);d.box(c[0],c[1],12,a.hl*1.5,1.2,20,l,Lh(0xe9e6dc)),d.box(c[0],c[1],-.5,2.5,12.5,2.5,l,Lh(0xd9d6cc));for(let e of[-7,7])d.box(c[0]+a.ax[0]*e,c[1]+a.ax[1]*e,-.4,1.6,5.2,1.6,l,Lh(0xb33a2c));s(i,`flatlot`,Lm(`rd`+p,()=>Yp(p),3,.7),!1).poly(lh(c[0]-rh[0]*45-ih[0]*32,c[1]-rh[1]*45-ih[1]*32,90,64),C,Bh,u(64))}if(e.feature===`mcdonalds`&&s(i,`plain`).box(a.c[0],a.c[1],13,a.hl*2+3,4.5,a.hs*2+3,Math.atan2(a.ax[1],a.ax[0]),Lh(5913132)),e.style===`ware`){let t=Wh(`STORAGE`,`#e9e2cc`,`#2a2622`),n=e.p[0],r=e.p[3],a=s(i,`signSTORAGE`,t),o=r[1]-n[1],c=-(r[0]-n[0]),l=Math.hypot(o,c),u=.25,d=[n[0]-o/l*u+(r[0]-n[0])*.15,n[1]-c/l*u+(r[1]-n[1])*.15],f=[n[0]-o/l*u+(r[0]-n[0])*.85,n[1]-c/l*u+(r[1]-n[1])*.85];a.wall(d,f,50,60,0,1,0,1,Bh),a.wall(f,d,50,60,0,1,0,1,Bh)}}),t>=Rp.rooftops.from){let n=e.rooftops.filter(e=>t>=(hh[e.id]??9999)).map(e=>({p:e.p,base:-1}));for(let[e,r]of[[62,1988],[8,1993]])t>=r&&t<=2024&&n.push({p:lh(463+.0845*e,e+2,60,21),base:37.5});let r=s(`rooftops`,`bleacher`),i=s(`rooftops`,`truss`),a=s(`rooftops`,`railing`),o=s(`rooftops`,`crowd`),c=s(`rooftops`,`plain`),u=Lh(0xc4c8ca),d=Lh(t<2004?6969930:9278358);n.forEach((t,n)=>{let s=vh(t.p),f=e.buildings.find(e=>Ud(s,e.p)),p=(t.base>0?t.base:f?T.get(f.id)??38:38)+2.6,m=ah(s),h=ah(Dh),g=Math.abs(m[0]-h[0])>Math.abs(m[1]-h[1]),_=Math.sign(g?m[0]-h[0]:m[1]-h[1])||1,v=g?[rh[0]*_,rh[1]*_]:[ih[0]*_,ih[1]*_],y=[-v[1],v[0]],b=t.p.map(e=>e[0]*v[0]+e[1]*v[1]),x=t.p.map(e=>e[0]*y[0]+e[1]*y[1]),S=Math.min(...b),C=Math.min(Math.max(...b),S+34),w=Math.min(...x),E=Math.max(...x),D=E-w,O=Math.max(4,Math.min(11,Math.round((C-S-4)/2.7))),k=(C-S-4)/O,A=1.45,j=p+1.6,M=(e,t)=>[v[0]*e+y[0]*t,v[1]*e+y[1]*t],N=(e,t,n)=>{let r=M(e,t);return[r[0],n,-r[1]]};l(r,[N(S,w,j),N(S+4,w,j),N(S+4,E,j),N(S,E,j)],u,4);for(let e=0;e<O;e++){let t=S+4+e*k,i=t+k,a=j+(e+1)*A;l(r,[N(t,w,a),N(i,w,a),N(i,E,a),N(t,E,a)],u,4),l(r,[N(t,w,a-A),N(t,E,a-A),N(t,E,a),N(t,w,a)],Lh(9278358),4,[-v[0],.01,v[1]]),J(n*13+e*7)<.9&&o.wall(M(t+k*.55,w+1),M(t+k*.55,E-1),a,a+3.7,n+e*.37,n+e*.37+(D-2)/17,0,1,Bh)}let P=j+O*A;i.wall(M(C,w),M(C,E),p-2.6,P,0,Math.max(1,Math.round(D/9)),0,Math.max(1,Math.round((P-p)/8)),d);for(let e of[w,E])l(i,[N(S+4,e,p-2.6),N(C,e,p-2.6),N(C,e,P),N(S+4,e,j)],d,1,[0,0,1],[0,0,3,0,3,2,0,.3]);a.wall(M(S,w),M(S,E),j,j+3.6,0,D/4,0,1,u),a.wall(M(C,w),M(C,E),P,P+3.6,0,D/4,0,1,u);for(let e of[w,E])a.wall(M(S,e),M(S+4,e),j,j+3.6,0,1,0,1,u);l(c,[N(S,w,p-2.4),N(C,w,p-2.4),N(C,E,p-2.4),N(S,E,p-2.4)],Lh(7039074),12),n%3==0&&c.wall(M(C+.3,w),M(C+.3,E),P+3.6,P+6.4,0,1,0,1,Lh([2047866,3103300][n%2]))})}{let n=Lh(t<1962?3091497:t<1990?5593178:8225670),r=s(`elevated`,`steel`),i=s(`elevated`,`ties`),a=e.rails.filter(e=>e.bridge&&e.p.length>1).map(e=>e.p.map(ah));for(let t of e.rails)if(!(!t.bridge||t.p.length<2)){d(i,t.p,4.7,23,12);for(let e=0;e<t.p.length-1;e++){let i=t.p[e],a=t.p[e+1],o=zd(i,a);o<1||r.box((i[0]+a[0])/2,(i[1]+a[1])/2,18.4,o+.4,4.4,5.6,Math.atan2(a[1]-i[1],a[0]-i[0]),n)}}let o=(e,t)=>{for(let n=0;n<e.length-1;n++){let r=e[n],i=e[n+1];if((r[1]-t)*(i[1]-t)<=0&&Math.abs(i[1]-r[1])>1)return r[0]+(i[0]-r[0])*(t-r[1])/(i[1]-r[1])}return null},c=a.flat(),l=Math.min(...c.map(e=>e[1])),u=Math.max(...c.map(e=>e[1]));for(let e=l+10;e<u;e+=50){let t=a.map(t=>o(t,e)).filter(e=>e!==null);if(!t.length)continue;let i=Math.min(...t)-5,s=Math.max(...t)+5,c=oh((i+s)/2,e);r.box(c[0],c[1],15.2,s-i,3.2,2,sh,n);for(let t of s-i>40?[i+1.2,(i+s)/2,s-1.2]:[i+1.2,s-1.2]){let i=oh(t,e);r.box(i[0],i[1],-.6,1.7,15.8,1.7,sh,n)}}let f=t>=1994,p=Lh(f?0xa9a8a2:6969928),m=Lh(f?9278358:4016706),h=s(`elevated`,`plain`);for(let[e,t]of f?[[593.5,17]]:[[559.5,9],[628.5,9]]){let i=oh(e,-130),a=oh(e,f?-120:-150);h.box(i[0],i[1],25.9,t,.9,f?400:300,sh,p),h.box(a[0],a[1],36.5,t+3,.7,f?250:150,sh,m);for(let t=-240;t<=0;t+=30){if(!f&&(t<-225||t>-75))continue;let i=oh(e,t);r.box(i[0],i[1],26.8,.6,9.8,.6,sh,n)}}let g=t<1950?`lWood`:t<1976?`lGreen`:t<1993?`lBicent`:`lSteel`,_=s(`elevated`,`veh`+g,Nm(g)),v=t<1950?3:t<1976?4:6,y=a.slice().sort((e,t)=>t.length-e.length);for(let[e,t]of[[y[0],190],[y[2]??y[0],-300]])for(let n=0;n<v;n++){let i=t+n*49.5,a=o(e,i),s=o(e,i+10);if(a===null||s===null)continue;let c=oh(a,i),l=oh(s,i+10);_.box(c[0],c[1],24.5,47.5,9.4,9.3,Math.atan2(l[1]-c[1],l[0]-c[0]),Bh,jm),r.box(c[0],c[1],23.3,40,1.3,7,Math.atan2(l[1]-c[1],l[0]-c[0]),Lh(1842204))}}let A=(e,t,n,r,i,a=Bh,o=3,c=C)=>s(e,`flat`+n+o,Lm(n,r,o,.6),!1).poly(t,c,a,i),j=(e,t)=>n=>{let r=ah(n);return[r[0]/e,r[1]/t]},M=[[-243,24],[-212,410],[-486,434],[-312,24]],N=[[-473,-58],[-322,-33],[-324,-192],[-483,-178]],P=[];if(t<=Rp.railroad.to){let e=Bd(gh.map(e=>[e[0]-14,e[1]]),6),t=s(`railroad`,`trackbed`,Lm(`track`,Am,5,1.5),!1);for(let n of[-6.5,6.5])d(t,_h(e,n),5.5,-.41000000000000003,8)}let F=t<=Rp.streetcar.to;if(F){let e=s(`streetcar`,`paint`),t=Lh(2762790),i=[];for(let n of r.pieces)if(/Clark/.test(n.r.name)&&n.inNear)for(let r of[-7.55,-2.85,2.85,7.55]){let a=(e,t)=>[e[0]+n.n[0]*(r+t),-.46,-(e[1]+n.n[1]*(r+t))];l(e,[a(n.a,-.2),a(n.b,-.2),a(n.b,.2),a(n.a,.2)],t,8),(r===-7.55||r===2.85)&&i.push(n.a[0]+n.n[0]*(r+2.35),21.4,-(n.a[1]+n.n[1]*(r+2.35)),n.b[0]+n.n[0]*(r+2.35),21.4,-(n.b[1]+n.n[1]*(r+2.35)))}let a=new Ar;a.setAttribute(`position`,new G(i,3));let o=new Zi(a,Uh);o.userData.feature=`streetcar`,o.raycast=()=>{},n.add(o)}if(t<=1961){A(`coalYard`,M.slice(0,2).concat([[-395,210],[-312,24]]),`cinder`,()=>Yp(`cinder`),u(64),Lh(0x9a948c));let e=s(`coalYard`,`plank`),n=s(`coalYard`,`coal`),r=s(`coalYard`,`shingle`),i=t<1920?[[-300,150,30,60,16],[-325,205,34,50,14],[-290,60,22,40,12]]:[[-345,230,26,40,12]];for(let[t,n,a,o,s]of i){let i=[[t-a/2,n-o/2],[t+a/2,n-o/2],[t+a/2,n+o/2],[t-a/2,n+o/2]],c=Lh(9075818);for(let t=0;t<4;t++)e.wall(i[t],i[(t+1)%4],S,s,0,zd(i[t],i[(t+1)%4])/14,0,s/14,c);let u=(e,t,n)=>[e,t,-n],d=Lh(5063739),f=1.5;l(r,[u(t-a/2-f,s-.5,n-o/2-f),u(t-a/2-f,s-.5,n+o/2+f),u(t,s+a*.3,n+o/2+f),u(t,s+a*.3,n-o/2-f)],d,1,[0,1,0],[0,0,4,0,4,2,0,2]),l(r,[u(t+a/2+f,s-.5,n-o/2-f),u(t+a/2+f,s-.5,n+o/2+f),u(t,s+a*.3,n+o/2+f),u(t,s+a*.3,n-o/2-f)],d,1,[0,1,0],[0,0,4,0,4,2,0,2]),e.tri([t-a/2,s,n-o/2],[t+a/2,s,n-o/2],[t,s+a*.3,n-o/2],c),e.tri([t+a/2,s,n+o/2],[t-a/2,s,n+o/2],[t,s+a*.3,n+o/2],c)}if((t<1920?[[-285,105,14],[-340,150,16],[-275,225,14],[-330,255,15],[-300,280,11]]:[[-282,95,12],[-275,215,13],[-318,250,12]]).forEach(([e,t,r],i)=>{let a=new oa(r,r*.5,11,2),o=a.attributes.position;for(let e=0;e<o.count;e++){let t=.85+.35*J(e*3.7+i*11);o.setXYZ(e,o.getX(e)*t*1.25,o.getY(e)*(.8+.3*J(e+i)),o.getZ(e)*t)}let s=a.attributes.uv;for(let e=0;e<s.count;e++)s.setXY(e,s.getX(e)*4,s.getY(e)*2);a.rotateY(i*1.3),a.translate(e,r*.25-.5,-t),n.add(a,Bh)}),t<1932&&c(nh(th(),Im(`props`),[{u:-292,v:118,ang:1.9},{u:-318,v:178,ang:-.6},{u:-268,v:250,ang:1.5},{u:-340,v:40,ang:2.1}],`coalYard`)),t>=1920){let e=s(`coalYard`,`silo`),t=s(`coalYard`,`corr`),n=Lh(0xf2eee4);for(let[t,r]of[[-316,132],[-327,156],[-338,180],[-296,143],[-307,167]]){let i=new aa(11.5,11.5,64,20,1,!0);i.rotateY(t),i.translate(t,32,-r),e.add(i,n);let a=new oa(12,3.2,20);a.translate(t,65.6,-r);let o=a.attributes.uv;for(let e=0;e<o.count;e++)o.setY(e,.9+o.getY(e)*.1);e.add(a,Lh(0xd9d5ca))}t.box(-300,116,0,16,76,16,0,Lh(0x9a9c98)),t.box(-316,158,66,48,9,13,Math.atan2(24,-11),Lh(9408909)),r.box(-300,116,76,18,1,18,0,Lh(5063739));let i=Bd([[-262,40],[-268,110],[-266,200],[-246,290]],6);d(s(`railroad`,`trackbed`,Lm(`track`,Am,5,1.5),!1),i,5.5,-.41000000000000003,8),[.3,.44,.58].forEach((e,t)=>{let n=Math.floor(e*i.length),r=i[n],a=i[n+1],o=Math.atan2(a[1]-r[1],a[0]-r[0]),c=t===2?`boxcar`:`hopper`;s(`railroad`,`veh`+c,Nm(c)).box(r[0],r[1],2.9,c===`boxcar`?40:34,c===`boxcar`?10:8.2,9.4,o,Bh,jm),s(`railroad`,`steel`).box(r[0],r[1],.3,30,2.6,6.5,o,Lh(1710360))});let a=s(`coalYard`,`signCOAL`,Wh(`COAL  ·  COKE  ·  WOOD`,`#26372c`,`#e6dfc6`,1024,64));for(let e=0;e<7;e++){let t=40+e*30,n=[bh(t)+8,t],r=[bh(t+30)+8,t+30];a.wall(r,n,S,9.5,1-(e+1)/7,1-e/7,0,1,Bh),a.wall(n,r,S,9.5,e/7,(e+1)/7,0,1,Bh)}}}else t<=2014?(A(`parking`,M,`stalls`,om,j(54,60)),P.push(M)):t<=2016?A(`gallagher`,M,`dig`,()=>Yp(`alleyDirt`),u(64),Lh(0xd9c9b0)):(A(`gallagher`,M,`plaza`,sm,u(24)),A(`gallagher`,[[-245,95],[-245,250],[-372,250],[-318,95]],`lawn`,()=>Zp(`lawn`),u(40),Lh(0xb8c4b0),4,-.44));t<1930?A(`pipeYard`,N,`cinder`,()=>Yp(`cinder`),u(64),Lh(0xc9bfae)):t<=2015?(t>=1960?A(`parking`,N,`stalls`,om,j(54,60)):A(`parking`,N,`cinder`,()=>Yp(`cinder`),u(64)),P.push(N)):t<=2017&&A(`hotel`,N,`dig`,()=>Yp(`alleyDirt`),u(64),Lh(0xd9c9b0));{let n=e=>Ud(e,M)||Ud(e,N),i=(e,t=0)=>{let n=ah(e);return n[0]>-330-t&&n[0]<Th+t&&n[1]>Eh-t&&n[1]<405+t},a=t<1918?.02:t<1925?.07:t<1932?.16:t<1946?.32:t<1958?.5:.72,o=Jm(t),l=Ym(t),u=new Map,d=(e,t,n,r)=>{let i=J(r*1.31+4),a=o[0][0];for(let[e,t]of o){if(i<t){a=e;break}i-=t}u.has(a)||u.set(a,[]),u.get(a).push({u:e,v:t,ang:n,y:x,color:l[Math.floor(J(r*2.77+1)*l.length)]})},f=0;for(let e of r.roads){if(e.service)continue;let t=[8,19];for(let n of r.pieces){if(n.r!==e||!n.inNear)continue;let r=zd(n.m,Dh);if(r>980)continue;let i=Math.atan2(n.t[1],n.t[0]);if([1,-1].forEach((o,s)=>{if(n.s<t[s]||(t[s]=n.s+21.5,f++,!n.clear||!n.open[s]||J(f*7.7)>a*(r>620?.5:1))||F&&/Clark/.test(e.name)&&J(f)<.5)return;let c=e.hw-3.7;d(n.m[0]+n.n[0]*o*c,n.m[1]+n.n[1]*o*c,i+(o>0?Math.PI:0),f)}),e.main&&n.clear&&J(n.s*.37+e.hw)<Math.min(.09,a*.12)){let t=J(n.s)<.5?1:-1,r=F&&/Clark/.test(e.name)?13:6;d(n.m[0]+n.n[0]*t*r,n.m[1]+n.n[1]*t*r,i+(t>0?Math.PI:0),++f+500)}}}for(let e of P){let t=e.map(ah),n=Math.floor(Math.min(...t.map(e=>e[0]))/9)*9,r=Math.max(...t.map(e=>e[0])),i=Math.floor(Math.min(...t.map(e=>e[1]))/60)*60,o=Math.max(...t.map(e=>e[1]));for(let t=i;t<o;t+=60)for(let[i,o]of[[9.5,0],[50.5,1]])for(let s=n+4.5;s<r;s+=9){let n=oh(s,t+i);f++,J(f*3.3)>a*.95||![[-3,-9],[3,-9],[3,9],[-3,9]].every(([n,r])=>Ud(oh(s+n,t+i+r),e))||d(n[0],n[1],ch+(o?Math.PI:0),f)}}for(let[e,t]of u)c(nh(qm(e),Im(`car`),t.slice(0,300),`streets`));let p=(e,t,n,i,a)=>{let o=null,c=1e9;for(let n of r.pieces)if(e.test(n.r.name)&&n.clear){let e=zd(n.m,t);e<c&&(c=e,o=n)}if(!o)return;let l=Math.atan2(o.t[1],o.t[0]);s(/car/.test(n)?`streetcar`:`streets`,`veh`+n,Nm(n)).box(o.m[0]+o.n[0]*a,o.m[1]+o.n[1]*a,.5,i,9.6,8.6,l,Bh,jm),s(`streets`,`steel`).box(o.m[0]+o.n[0]*a,o.m[1]+o.n[1]*a,x,i-8,1.6,7.6,l,Lh(1381653))},m=t<1976?`busGreen`:t<2e3?`busWhite`:`busModern`;F?(p(/Clark/,[-330,80],t<1947?`carRed`:`carGreen`,46,5.2),p(/Clark/,[-470,330],t<1947?`carRed`:`carGreen`,46,-5.2)):p(/Clark/,[-360,150],m,40,11),t>=1930&&p(/Addison/,[80,-250],t<1958?`busGreen`:m,t<1958?33:40,-10);let h=t<1920?.42:t<1932?.7:t<1968?1.08:t<1992?.72:t<2008?.88:1,g=t<1920?.55:t<1968?.85:t<1992?.45:.8,_=t<1975,v=[],y=[0xffffff,0xe6f0d8,0xd8e8c8,0xf2f2e0,0xcfe0c0],b=(e,t,n=1)=>v.push({u:e[0],v:e[1],ang:t*2.4,s:h*n*(.75+.5*J(t*1.9)),y:-.3,color:y[Math.floor(J(t*4.1)*y.length)]}),S=0;for(let e of r.roads){if(e.service)continue;let a=[10,24];for(let o of r.pieces)o.r===e&&o.inNear&&Nh(o.m,-10)&&[1,-1].forEach((s,c)=>{if(o.s<a[c])return;a[c]=o.s+(e.green?33:48),S++;let l=[o.m[0]+o.n[0]*s*(e.hw+4.4),o.m[1]+o.n[1]*s*(e.hw+4.4)];!o.open[c]||J(S*5.1)>g*(e.green?1:t>=1995?.6:.12)||i(l)||n(l)||Mh(r,l,e.name,16)||b(l,S)})}let C=e.buildings.map(e=>vh(e.p));for(let t=0;t<260;t++){let a=oh(Sh.e0+J(t*1.37)*(Sh.e1-Sh.e0),Sh.n0+J(t*2.91+3)*(Sh.n1-Sh.n0));if(J(t*7.3)>g*.9||i(a,45)||n(a)||jh(r,a).d<46||jh(r,a,void 0,!0).d<14||C.some(e=>zd(e,a)<30))continue;let o=ah(a);o[0]>545&&o[0]<645||e.buildings.some(e=>Ud(a,e.p))||b(a,t+900,.85)}if(t>=2017)for(let[e,t]of[[-262,80],[-268,268],[-300,280],[-340,290],[-385,270],[-250,300],[-256,180]])b([e,t],e+t,.55);c(nh(Xm(_),Im(`leaf`),v,`streets`));let w=new Map,T=[],E=[];for(let e of r.roads){let a=[20,e.service?1e9:75];for(let o of r.pieces)o.r===e&&o.inNear&&Nh(o.m,-10)&&[1,-1].forEach((s,c)=>{if(o.s<a[c])return;let l=e.service?6.3:e.hw+2.3,u=[o.m[0]+o.n[0]*s*l,o.m[1]+o.n[1]*s*l],d=Math.atan2(-o.n[1]*s,-o.n[0]*s);if(e.service){a[c]=o.s+115,Mh(r,u,e.name,20)||i(u,10)||n(u)||T.push({u:u[0],v:u[1],ang:d,y:-.6});return}if(a[c]=o.s+(e.main?105:150),!o.open[c]||i(u)&&e.green)return;let f=t<1956?`post`:t>=2008&&e.main?`acorn`:`cobra`;if(w.has(f)||w.set(f,[]),w.get(f).push({u:u[0],v:u[1],ang:d}),f===`acorn`){let t=[u[0]+o.t[0]*52,u[1]+o.t[1]*52];Mh(r,t,e.name,6)||(w.has(`cobra`)||w.set(`cobra`,[]),w.get(`cobra`).push({u:t[0],v:t[1],ang:d}))}if(t<1936&&e.green){let t=[u[0]+o.t[0]*60,u[1]+o.t[1]*60];Mh(r,t,e.name,8)||T.push({u:t[0],v:t[1],ang:d,y:0})}if(F&&/Clark/.test(e.name)){let t=[u[0]+o.t[0]*30,u[1]+o.t[1]*30];Mh(r,t,e.name,4)||E.push({u:t[0],v:t[1],ang:d})}})}for(let[e,t]of w)c(nh($m(e),Im(`props`),t,`streets`));c(nh(eh(`utility`),Im(`props`),T,`streets`)),c(nh(eh(`trolley`),Im(`props`),E,`streetcar`))}for(let e of o.values())e.gb.empty||a(e.feat,e.gb.build(),e.m,e.cast);return n}var Uh=new zi({color:1842204,transparent:!0,opacity:.7});function Wh(e,t,n,r=512,i=64){let a=Vh.get(e);return a||(a=new Ho({map:Fm(e,t,n,r,i),roughness:.9}),Vh.set(e,a)),a}var Gh=1914,Kh=2025,qh=[1914,1929,1951,2025],Jh=1914,Yh=[{id:`weeghman`,name:`Weeghman Park`,from:1914,to:1922,blurb:`Single-deck park for the Federal League, square to the street grid, with home plate about 60 ft east of today’s.`,built:!0},{id:`cubspark`,name:`Cubs Park`,from:1923,to:1926,blurb:`Grandstand cut apart, moved and widened.`,built:!0},{id:`upperdeck`,name:`Upper deck`,from:1927,to:1936,blurb:`Second deck added; marquee in 1934.`,built:!0},{id:`ivy`,name:`Bleachers and ivy`,from:1937,to:1987,blurb:`Brick bleachers, hand-turned scoreboard, ivy.`,built:!0},{id:`lights`,name:`Lights`,from:1988,to:2005,blurb:`Night baseball, suites and a new press box.`,built:!0},{id:`expansion`,name:`Bleacher expansion`,from:2006,to:2014,blurb:`Bleachers widened over the sidewalks.`,built:!0},{id:`1060`,name:`1060 Project`,from:2015,to:2025,blurb:`Video boards, new bleachers, plaza and hotel.`,built:!0}],Xh=e=>Yh.find(t=>e>=t.from&&e<=t.to);function Zh(e){return e<=1919?`Weeghman Park`:e<=1926?`Cubs Park`:`Wrigley Field`}var Qh=[[1914,18e3],[1923,31e3],[1927,38396],[1987,38143],[1989,39600],[1990,38711],[1994,38765],[1998,38884],[2001,39059],[2002,39111],[2004,39345],[2005,39538],[2006,41118],[2007,41160],[2009,41210],[2011,41159],[2012,41009],[2013,41019],[2014,41072],[2015,40929],[2016,41268],[2017,41649]];function $h(e){let t=Qh[0][1];for(let[n,r]of Qh)e>=n&&(t=r);return t}function eg(e){return e>=1937?`LF 355 · CF 400 · RF 353 ft`:e>=1926?`LF 364 · CF 440 · RF 321 ft`:e>=1923?`LF 319 · CF 446 · RF 318 ft`:e>=1915?`LF 327 · CF 425 · RF 298 ft (est.)`:`LF 302–327 · RF 298 ft (est.)`}function tg(e){return e<=1914?`Built from the 1894 Sanborn map, two opening-day panoramas and Tribune reports. Fence positions and all heights are estimates.`:e<=1922?`Built from the 1914 photographs, the Sanborn map and Ron Selter’s reconstruction. No photograph of the 1915–22 outfield was available; bleachers and scoreboard are estimates.`:e<=1926?`Grandstand plan from today’s mapped outline (the stand has stood there since 1923); bleachers and roof from the 1923 Engineering News-Record account. Heights are estimates.`:e<=1936?`Compared with the July 1929 panorama. Bleacher sizes are from 1923 engineering figures; deck heights are scaled from photographs (about ±15%).`:e<=1987?`Compared with a 1951 aerial photograph. Wall, scoreboard and field dimensions are published figures; deck and bleacher heights are scaled from photographs.`:`Plan from the 2026 OpenStreetMap outline. Published sizes for the scoreboard, video boards and wall; deck, roof and pole heights are measured from 2024 photographs (±3 to ±6 ft).`}var ng=[{name:`Chicago Federals (“Chi-Feds”)`,from:1914,to:1914,sport:`Federal League baseball`},{name:`Chicago Whales`,from:1915,to:1915,sport:`Federal League baseball`},{name:`Chicago Cubs`,from:1916,to:9999,sport:`National League baseball`},{name:`Chicago Staleys`,from:1921,to:1921,sport:`NFL football`},{name:`Chicago Bears`,from:1922,to:1970,sport:`NFL football`},{name:`Chicago Cardinals`,from:1931,to:1938,sport:`NFL football`}],rg=e=>ng.filter(t=>e>=t.from&&e<=t.to),ig=[{year:1914,kind:`build`,title:`Weeghman Park opens`,text:`Charles Weeghman builds a steel-and-concrete park for his Federal League club on the grounds of a former Lutheran seminary. Architect Zachary Taylor Davis designs it; it goes up in about two months and opens on April 23. The Tribune puts its capacity at about 18,000. Two seminary buildings still stand just beyond the left-field fence.`},{year:1915,kind:`club`,title:`Whales win the pennant, league folds`,text:`In March the seminary buildings come down and wooden bleachers are built across left field. The renamed Chicago Whales take the Federal League title. The league collapses that winter.`},{year:1916,kind:`club`,title:`The Cubs move in`,text:`Weeghman buys the Cubs and brings them north from the West Side Grounds. Their first game here, on April 20, is a 7–6 win over Cincinnati in 11 innings.`},{year:1918,kind:`game`,title:`A World Series played elsewhere`,text:`The Cubs win the pennant but play their home World Series games at larger Comiskey Park.`},{year:1920,kind:`club`,title:`Renamed Cubs Park`,text:`With Weeghman gone and William Wrigley Jr. taking control of the club, the park becomes Cubs Park.`},{year:1921,kind:`club`,title:`Football arrives`,text:`The Chicago Staleys, renamed the Bears a year later, begin half a century of football here.`},{year:1923,kind:`build`,title:`Grandstand moved and widened`,text:`Over the winter the grandstand is cut into sections and rolled apart, new seating fills the gaps, the field is lowered and home plate moves about 60 feet west. Steel bleachers go up in left and right field and capacity rises to about 31,000.`},{year:1927,kind:`build`,title:`Wrigley Field, and an upper deck`,text:`The park takes the Wrigley name. An upper deck goes up along the third-base side in 1927 and the first-base side in 1928, lifting capacity past 38,000.`},{year:1929,kind:`game`,title:`First World Series here`,text:`Temporary bleachers are built over Waveland and Sheffield for the Series against the Philadelphia Athletics.`},{year:1932,kind:`game`,title:`The called shot`,text:`In Game 3 of the World Series on October 1, Babe Ruth gestures toward the outfield and then homers to center. Whether he was calling it is still argued.`},{year:1934,kind:`build`,title:`The marquee`,text:`The sign goes up over the main gate at Clark and Addison. It starts out green with gold trim, unlit, and reads “Home of the Cubs”.`},{year:1937,kind:`build`,title:`Bleachers, scoreboard and ivy`,text:`The outfield is rebuilt in brick with boomerang-shaped bleachers and a hand-operated scoreboard. In September Bill Veeck has ivy planted along the new wall.`},{year:1938,kind:`game`,title:`The Homer in the Gloamin’`,text:`On September 28, with darkness about to end the game, player-manager Gabby Hartnett homers in the ninth to beat Pittsburgh 6–5. The Cubs take the pennant days later.`},{year:1941,kind:`build`,title:`Lights that never arrived`,text:`Steel bought for light towers is donated to the war effort after Pearl Harbor. The scoreboard gets its clock and the park its first organ.`},{year:1944,kind:`build`,title:`Scoreboard painted green`,text:`The reddish-brown scoreboard takes the green it has worn since.`},{year:1945,kind:`game`,title:`Last Series for 71 years`,text:`The Cubs lose the World Series to Detroit in seven games. They will not play another until 2016.`},{year:1952,kind:`build`,title:`Center-field bleachers closed`,text:`A section of seats in dead center is closed to give hitters a dark background.`},{year:1960,kind:`build`,title:`Marquee painted red`,text:`The main-gate sign, green when new and dark blue since about 1938, is painted red. Most accounts give March 1960; some say 1965.`},{year:1968,kind:`build`,title:`Upper deck rebuilt`,text:`From 1968 to 1971 the upper-deck seating is replaced a section at a time.`},{year:1970,kind:`build`,title:`The basket; the Bears leave`,text:`A wire basket is added along the top of the outfield wall. After the season the Bears move to Soldier Field.`},{year:1981,kind:`club`,title:`Tribune Company buys the Cubs`,text:`The Wrigley family sells the club after 65 years.`},{year:1988,kind:`build`,title:`Lights`,text:`Six light banks go up on the roof. The first night game, on August 8, is rained out after three and a half innings; the first official one is played the next night against the Mets.`},{year:1989,kind:`build`,title:`Suites and a new press box`,text:`Private boxes are hung under the upper deck and the press moves to the top of it.`},{year:2004,kind:`club`,title:`Chicago Landmark`,text:`The city gives landmark protection to the marquee, the scoreboard, the ivy-covered wall and the shape of the grandstand and bleachers.`},{year:2006,kind:`build`,title:`Bleachers expanded`,text:`About 1,800 seats are added by widening the bleachers out over the sidewalks.`},{year:2009,kind:`club`,title:`Ricketts family buys the Cubs`,text:`The sale sets up the renovation that follows.`},{year:2015,kind:`build`,title:`The 1060 Project: video boards`,text:`The bleachers are rebuilt further out over Waveland and Sheffield, and video boards rise in left and right field, the first in the park’s history.`},{year:2016,kind:`game`,title:`Champions`,text:`A new clubhouse opens under the plaza site, the World Series returns to Wrigley for Games 3 to 5, and the Cubs win their first title since 1908.`},{year:2017,kind:`build`,title:`Gallagher Way`,text:`The plaza west of the park opens with an office building beside it. The bullpens move from the foul lines to under the bleachers.`},{year:2018,kind:`build`,title:`Hotel Zachary`,text:`A hotel opens across Clark Street, and both dugouts are rebuilt further down the lines.`},{year:2020,kind:`club`,title:`National Historic Landmark`,text:`The federal designation follows the end of the main renovation work.`}],ag={CHF:`Chicago`,KCF:`Kansas City`,BLF:`Baltimore`,PTF:`Pittsburgh`,BUF:`Buffalo`,BRF:`Brooklyn`,SLF:`St. Louis`,IND:`Indianapolis`,NEW:`Newark`,CIN:`Cincinnati`,CHN:`Chicago`,PIT:`Pittsburgh`,SLN:`St. Louis`,BSN:`Boston`,NY1:`New York`,BRO:`Brooklyn`,PHI:`Philadelphia`,MLN:`Milwaukee`,LAN:`Los Angeles`,SFN:`San Francisco`,HOU:`Houston`,NYN:`New York`,ATL:`Atlanta`,MON:`Montreal`,SDN:`San Diego`,COL:`Colorado`,FLO:`Florida`,MIL:`Milwaukee`,KCA:`Kansas City`,MIN:`Minnesota`,CHA:`Chicago (AL)`,CLE:`Cleveland`,ARI:`Arizona`,DET:`Detroit`,TEX:`Texas`,TBA:`Tampa Bay`,NYA:`New York (AL)`,OAK:`Oakland`,TOR:`Toronto`,BOS:`Boston`,WAS:`Washington`,SEA:`Seattle`,BAL:`Baltimore`,ANA:`Los Angeles (AL)`,MIA:`Miami`},og=e=>ag[e]??e,sg={PIT:`#1c2a4a`,CIN:`#b01224`,SLN:`#b3162c`,BSN:`#1b2c57`,NY1:`#20242e`,BRO:`#1d3f8f`,PHI:`#a81c2c`,MLN:`#1b2c57`,LAN:`#1e4fa3`,SFN:`#1f1d1d`,HOU:`#0d2c58`,NYN:`#1f4c9c`,ATL:`#132a52`,MON:`#1c4fa0`,SDN:`#3b2a1e`,COL:`#33236a`,FLO:`#0f7f86`,MIA:`#141414`,MIL:`#12284b`,ARI:`#8f1f2c`,WAS:`#a3172b`,KCA:`#1b4a9c`,MIN:`#0f2445`,CHA:`#161616`,CLE:`#0f2445`,DET:`#0f2445`,TEX:`#103a84`,TBA:`#0f2a52`,NYA:`#12203d`,OAK:`#0d4d36`,TOR:`#1c4fa0`,BOS:`#a31a2b`,SEA:`#0f3550`,BAL:`#d9541a`,ANA:`#a8182b`,KCF:`#1c2a4a`,BLF:`#3a2a1a`,PTF:`#1c2a4a`,BUF:`#1c2a4a`,BRF:`#1c2a4a`,SLF:`#6b1d25`,IND:`#1c2a4a`,NEW:`#1c2a4a`},cg={1938:{date:`19380928`,why:`The “Homer in the Gloamin’”: Gabby Hartnett’s ninth-inning home run in near darkness beat Pittsburgh 6–5.`}},lg={CHN:`C`,CHF:`C`,PIT:`P`,CIN:`C`,SLN:`S`,BSN:`B`,NY1:`N`,BRO:`B`,PHI:`P`,MLN:`M`,LAN:`L`,SFN:`S`,HOU:`H`,NYN:`N`,ATL:`A`,MON:`M`,SDN:`S`,COL:`C`,FLO:`F`,MIA:`M`,MIL:`M`,ARI:`A`,WAS:`W`,KCA:`K`,MIN:`M`,CHA:`C`,CLE:`C`,DET:`D`,TEX:`T`,TBA:`T`,NYA:`N`,OAK:`O`,TOR:`T`,BOS:`B`,SEA:`S`,BAL:`B`,ANA:`A`,KCF:`K`,BLF:`B`,PTF:`P`,BUF:`B`,BRF:`B`,SLF:`S`,IND:`I`,NEW:`N`},ug={PHI:[1972,1988],SLN:[1976,1984],MON:[1969,1991],ATL:[1980,1986],MIL:[1970,1984],KCA:[1973,1991],TOR:[1977,1988],TEX:[1975,1982],MIN:[1973,1986],SEA:[1977,1984]},dg=(e,t)=>{let n=t[0][1];for(let[r,i]of t)e>=r&&(n=i);return n};function fg(e,t,n){let r=e<1972?`flannel`:e<1990?`knit`:`poly`,i=dg(e,[[0,1.2],[1925,1.16],[1940,1.12],[1955,1.08],[1965,1.04],[1972,.97],[1990,1.04],[1998,1.12],[2014,1.05]]),a=dg(e,[[0,.2],[1950,.23],[1972,.2],[1988,.4],[1993,.75],[2e3,1]]),o=dg(e,[[0,0],[1922,.07],[1935,.11],[1948,.16],[1958,.26],[1966,.4],[1972,.6],[1980,.8],[1990,.55],[2e3,0]]),s=e<1922||e>=2e3?`solid`:`stirrup`,c=dg(e,[[0,1],[1920,.95],[1937,.82],[1960,.68],[1972,.52],[1990,.66],[2e3,.74]]),l=e<1920?.3:0,u=e<1930?0:e<1976?1:2,d=e<1957?`none`:e<1974?`flapless`:`flap`,f=e>=1932,p=lg[t]??t[0]??`C`,m={year:e,home:n,fabric:r,baggy:i,hem:a,cut:o,sock:s,sleeve:c,cuff:l,capShape:u,helmet:d,numbers:f,letter:p,collar:e<1920,serif:e<1937};if(n){let t=e<1937?`#1b2a52`:`#0e3386`,n=`#c21f32`,r=e>=1957?`#3a56a4`:e>=1917&&e<=1921?`#34426e`:e===1930?`#7a84a6`:null,i=e<1937?`button`:e<1972?`zip`:e<1990?`pullover`:`button`,a=e>=1940&&e<=1942;return{...m,key:`h${e}`,base:e<1960?`#ebe5d6`:e<1972?`#f0eee6`:`#f5f5f1`,pin:r,trim:t,accent:e>=1937?n:null,front:i,vest:a,sleeve:a?0:c,under:t,letterColor:e>=1957?n:t,letterEdge:e>=1957?t:null,numColor:t,numEdge:null,stripes:e<1937?[`#e9e4d6`,`#e9e4d6`]:e<1972?[`#f1eee6`,n,`#f1eee6`]:[],belt:e>=1972&&e<1990?`elastic`:`leather`,capCrown:t,capBill:t,capLetter:`C`,capLetterColor:e>=1957?n:`#f1eee6`}}let h=sg[t]??`#1c2a4a`,g=ug[t],_=!!g&&e>=g[0]&&e<=g[1],v=0;for(let e of t)v=(v*31+e.charCodeAt(0))%997;let y=e<1972?v%4:0;return{...m,key:`v${e}${t}`,base:_?`#a9c9e6`:r===`flannel`?e<1940?`#a09f98`:`#a8a8a3`:`#b4b7b9`,pin:null,trim:h,accent:null,front:e>=1972&&e<1993?`pullover`:`button`,vest:!1,under:h,letterColor:h,letterEdge:_?`#f4f4f0`:null,numColor:h,numEdge:_?`#f4f4f0`:null,stripes:Array.from({length:y},()=>`#e9e6dc`),belt:e>=1972&&e<1993?`elastic`:`leather`,capCrown:h,capBill:h,capLetter:p,capLetterColor:`#f1eee6`}}function pg(e,t){return{glove:dg(e,[[0,[.58,.26,.14]],[1925,[.66,.29,.14]],[1946,[.92,.38,.14]],[1962,[1.04,.41,.13]]]),leathers:e<1946?[`#4f3320`,`#5e3d24`,`#44301f`]:e<1975?[`#7a4f2a`,`#8a5a2e`,`#6a4426`]:[`#8a5a2e`,`#b07a45`,`#2a2320`,`#6a3f24`,`#9a4a2a`],mitt:e<1950?[.84,.47,.26]:e<1970?[.92,.48,.24]:[1,.46,.2],bat:e<1930?{len:2.95,handle:.058,barrel:.105,colors:[`#b89662`,`#a07a48`,`#7d5a36`]}:e<1975?{len:2.9,handle:.047,barrel:.107,colors:[`#c9a56a`,`#b89058`,`#8a6238`]}:{len:2.82,handle:.04,barrel:.108,colors:[`#d0ad72`,`#c9a56a`,`#2a2422`,`#5a2f22`]},catcherHead:e<1972?`cap`:e<2003?`skull`:`hockey`,protector:e<1950?`#3b352c`:e<1975?`#262b38`:t,guards:e<1950?`#4a3a2a`:e<1975?`#2a2f3c`:t,guardGloss:e>=1950,squat:dg(e,[[0,1.85],[1930,1.62],[1950,1.45],[1968,1.3]]),ump:e<1955?`suit`:e<1975?`blazer`:e<2e3?`blue`:`black`,balloon:e<1921,battingGloves:e>=1982,coachHelmet:e>=2008}}var mg=new Map;function hg(e,t,i,a){let o=mg.get(e);if(o)return o;let s=document.createElement(`canvas`);s.width=t,s.height=i,a(s.getContext(`2d`),t,i);let c=new $i(s);return c.colorSpace=Ie,c.anisotropy=4,c.wrapS=n,c.wrapT=r,mg.set(e,c),c}function gg(e,t,n,r,i,a=1,o=1.4){for(let s=0;s<r;s++){let r=J(s*3.1+a)*t,c=J(s*7.3+a+5)*n,l=J(s*13.7+a);e.fillStyle=l>.5?`rgba(255,255,255,${i*l})`:`rgba(0,0,0,${i*(1-l)})`,e.fillRect(r,c,o*(.6+l),o*(.6+l))}}var _g=e=>e===`flannel`?.1:e===`knit`?.05:.04,vg=(e,t)=>e?`bold ${t}px Georgia, "Times New Roman", "Liberation Serif", "DejaVu Serif", serif`:`900 ${t}px "Arial Black", "Helvetica Neue", "Liberation Sans", "DejaVu Sans", Arial, sans-serif`;function yg(e,t,n,r,i,a,o,s,c=5){e.font=vg(a,i),e.textAlign=`center`,e.textBaseline=`middle`,e.lineJoin=`round`,s&&(e.strokeStyle=s,e.lineWidth=c,e.strokeText(t,n,r)),e.fillStyle=o,e.fillText(t,n,r),a||(e.strokeStyle=o,e.lineWidth=1,e.strokeText(t,n,r))}function bg(e){return hg(`jersey`+e.key,512,256,(t,n,r)=>{t.fillStyle=e.base,t.fillRect(0,0,n,r);for(let e of[0,n/2,n]){let n=t.createLinearGradient(e-46,0,e+46,0);n.addColorStop(0,`rgba(0,0,0,0)`),n.addColorStop(.5,`rgba(0,0,0,0.13)`),n.addColorStop(1,`rgba(0,0,0,0)`),t.fillStyle=n,t.fillRect(e-46,0,92,r)}let i=t.createLinearGradient(0,r*.78,0,r);if(i.addColorStop(0,`rgba(0,0,0,0)`),i.addColorStop(1,`rgba(0,0,0,0.16)`),t.fillStyle=i,t.fillRect(0,r*.78,n,r*.22),e.pin){t.fillStyle=e.pin;for(let e=0;e<30;e++)t.fillRect((e+.5)*n/30-.9,0,1.8,r)}if(gg(t,n,r,5200,_g(e.fabric),3,e.fabric===`flannel`?1.8:1.2),e.fabric===`flannel`){t.strokeStyle=`rgba(0,0,0,0.05)`,t.lineWidth=2;for(let e=0;e<9;e++){let r=J(e*5.1)*n,i=60+J(e*9.7)*150;t.beginPath(),t.moveTo(r,i),t.quadraticCurveTo(r+14,i+24,r+4,i+60),t.stroke()}}let a=n*.25;if(e.front===`button`){t.fillStyle=e.base,t.fillRect(a-8,14,16,r),t.fillStyle=`rgba(0,0,0,0.2)`,t.fillRect(a-9,14,1.3,r),t.fillRect(a+8,14,1.3,r);for(let e=34;e<r-20;e+=40)t.fillStyle=`rgba(40,40,44,0.55)`,t.beginPath(),t.arc(a,e,3.1,0,7),t.fill(),t.fillStyle=`rgba(255,255,255,0.75)`,t.beginPath(),t.arc(a,e,1.9,0,7),t.fill()}else e.front===`zip`&&(t.fillStyle=`rgba(0,0,0,0.16)`,t.fillRect(a-5,14,10,r),t.fillStyle=`rgba(60,62,70,0.75)`,t.fillRect(a-1,14,2,r),t.fillStyle=`rgba(190,190,196,0.9)`,t.fillRect(a-2.5,16,5,7));if(e.front===`pullover`?(t.fillStyle=e.trim,t.fillRect(0,0,n,12),t.fillStyle=`#f2f1ec`,t.fillRect(0,4,n,3.5),t.beginPath(),t.moveTo(a-30,0),t.lineTo(a,40),t.lineTo(a+30,0),t.closePath(),t.fillStyle=e.under,t.fill(),t.lineWidth=9,t.strokeStyle=e.trim,t.stroke(),t.lineWidth=3,t.strokeStyle=`#f2f1ec`,t.stroke()):(t.fillStyle=e.year<1920?e.base:e.trim,t.fillRect(0,0,n,e.year<1920?0:5),t.beginPath(),t.moveTo(a-20,0),t.lineTo(a,20),t.lineTo(a+20,0),t.closePath(),t.fillStyle=e.vest?e.under:`rgba(40,40,48,0.5)`,t.fill(),e.year>=1920&&(t.lineWidth=3,t.strokeStyle=e.trim,t.stroke())),e.vest)for(let r of[0,n/2,n])t.fillStyle=e.trim,t.fillRect(r-40,0,80,3);e.letter&&yg(t,e.letter,n*.352,92,e.serif?62:56,e.serif,e.letterColor,e.letterEdge,7)})}function xg(e){return hg(`fabric`+e.key,64,64,(t,n,r)=>{if(t.fillStyle=e.base,t.fillRect(0,0,n,r),e.pin){t.fillStyle=e.pin;for(let e=0;e<4;e++)t.fillRect(e*16+7.2,0,1.7,r)}gg(t,n,r,420,_g(e.fabric),11,1.6)})}function Sg(e,t=!1){let n=e.sock===`stirrup`&&!t;return hg(`sock${e.key}${n}`,64,128,(t,r,i)=>{t.fillStyle=e.trim,t.fillRect(0,0,r,i);let a=e.stripes.length;for(let n=0;n<a;n++)t.fillStyle=e.stripes[n],t.fillRect(0,i*.4+n*9,r,5);if(n){let n=i*(1-Math.max(.06,e.cut)),a=r*(.13+.08*Math.min(1,e.cut*1.6));t.fillStyle=`#eeece4`;for(let e of[r*.25,r*.75])t.beginPath(),t.ellipse(e,i,a,i-n,0,Math.PI,2*Math.PI),t.fill()}gg(t,r,i,300,.06,21)})}function Cg(e,t,n,r,i){return hg(`cap${e}${t}${n}${r}${i}`,256,64,(a,o,s)=>{a.fillStyle=e,a.fillRect(0,0,o,s),a.fillStyle=`rgba(0,0,0,0.22)`;for(let e=0;e<i;e++)a.fillRect((o*.25+(e+.5)*o/i)%o,0,1.2,s);let c=a.createLinearGradient(0,0,0,s);c.addColorStop(0,`rgba(255,255,255,0.08)`),c.addColorStop(1,`rgba(0,0,0,0.12)`),a.fillStyle=c,a.fillRect(0,0,o,s),gg(a,o,s,500,.05,31),t&&yg(a,t,o*.25,s*.6,r?30:27,r,n,null)})}function wg(e,t,n,r){return hg(`num${e}${t}${n}${r}`,128,96,(i,a,o)=>{yg(i,String(e),a/2,o/2+3,e>9?76:80,r,t,n,9)})}function Tg(e){return hg(`head${e.tone}${e.hair}${e.long}${e.facial}${e.v}`,256,256,(t,n,r)=>{let i=n*.25,a=e=>r*(1-e);t.fillStyle=e.tone,t.fillRect(0,0,n,r);let o=(e,n,r,i,a)=>{let o=t.createRadialGradient(e,n,0,e,n,1);o.addColorStop(0,a),o.addColorStop(1,`rgba(0,0,0,0)`),t.save(),t.translate(e,n),t.scale(r,i),t.translate(-e,-n),t.fillStyle=o,t.fillRect(e-1,n-1,2,2),t.restore()};o(i-30,a(.36),16,34,`rgba(60,25,10,0.2)`),o(i+30,a(.36),16,34,`rgba(60,25,10,0.2)`),o(i-15,a(.56),13,9,`rgba(40,20,10,0.32)`),o(i+15,a(.56),13,9,`rgba(40,20,10,0.32)`),o(i-20,a(.43),12,10,`rgba(190,70,50,0.14)`),o(i+20,a(.43),12,10,`rgba(190,70,50,0.14)`),t.fillStyle=`rgba(0,0,0,0.2)`,t.fillRect(0,0,n,a(.64)),o(i,a(.16),20,14,`rgba(40,20,10,0.25)`);let s=e.long?.2:.33,c=e.long?.36:.47;t.fillStyle=e.hair,t.beginPath(),t.moveTo(n*.455,0),t.lineTo(n*.455,a(c)),t.quadraticCurveTo(n*.5,a(c-.02),n*.54,a(s+.06)),t.quadraticCurveTo(n*.75,a(s-.05),n*.96,a(s+.06)),t.quadraticCurveTo(n,a(c-.02),n*1.045,a(c)),t.lineTo(n*1.045,0),t.closePath(),t.fill(),t.fillRect(0,0,n*.045,a(c)),t.fillStyle=`rgba(0,0,0,0.25)`;for(let r=0;r<160;r++){let i=n*(.46+J(r*2.3+e.v)*.58)%n,o=J(r*5.9)*a(s);t.fillRect(i,o,1,3+J(r)*4)}e.facial>=2&&(t.fillStyle=e.hair,t.globalAlpha=e.facial===3?.85:.28,t.beginPath(),t.moveTo(i-40,a(.5)),t.quadraticCurveTo(i-44,a(.12),i,a(0)),t.quadraticCurveTo(i+44,a(.12),i+40,a(.5)),t.quadraticCurveTo(i+26,a(.34),i+13,a(.345)),t.lineTo(i-13,a(.345)),t.quadraticCurveTo(i-26,a(.34),i-40,a(.5)),t.fill(),t.globalAlpha=1),t.strokeStyle=e.hair,t.lineCap=`round`,t.lineWidth=3.2;for(let e of[-1,1])t.beginPath(),t.moveTo(i+e*8,a(.605)),t.quadraticCurveTo(i+e*15,a(.625),i+e*23,a(.6)),t.stroke();for(let e of[-1,1])t.fillStyle=`rgba(245,240,232,0.9)`,t.beginPath(),t.ellipse(i+e*15,a(.555),5.6,2.6,0,0,7),t.fill(),t.fillStyle=`#1f1612`,t.beginPath(),t.arc(i+e*15,a(.555),2.7,0,7),t.fill(),t.strokeStyle=`rgba(30,16,10,0.75)`,t.lineWidth=1.4,t.beginPath(),t.moveTo(i+e*9,a(.558)),t.quadraticCurveTo(i+e*15,a(.578),i+e*21,a(.558)),t.stroke();t.strokeStyle=`rgba(70,30,15,0.38)`,t.lineWidth=2,t.beginPath(),t.moveTo(i-6,a(.42)),t.quadraticCurveTo(i,a(.395),i+6,a(.42)),t.stroke(),t.strokeStyle=`rgba(95,35,30,0.8)`,t.lineWidth=2.4,t.beginPath(),t.moveTo(i-10,a(.3)),t.quadraticCurveTo(i,a(.288+e.v%2*.012),i+10,a(.3)),t.stroke(),o(i,a(.255),9,4,`rgba(60,25,15,0.25)`),(e.facial===1||e.facial===3)&&(t.strokeStyle=e.hair,t.lineWidth=5,t.beginPath(),t.moveTo(i-12,a(.33)),t.quadraticCurveTo(i,a(.36),i+12,a(.33)),t.stroke()),gg(t,n,r,500,.03,41)})}function Eg(){return hg(`mask`,64,64,(e,t,n)=>{e.strokeStyle=`#17181a`,e.lineWidth=3.4;for(let n of[7,21,34,47,59])e.beginPath(),e.moveTo(0,n),e.lineTo(t,n),e.stroke();for(let t of[3,18,32,46,61])e.beginPath(),e.moveTo(t,0),e.lineTo(t,n),e.stroke();e.fillStyle=`#3a2c20`,e.fillRect(0,0,t,6),e.fillRect(0,n-5,t,5)})}function Dg(e){return hg(`rib`+e,64,64,(t,n,r)=>{t.fillStyle=e,t.fillRect(0,0,n,r);for(let e=0;e<r;e+=8)t.fillStyle=`rgba(0,0,0,0.3)`,t.fillRect(0,e,n,1.6),t.fillStyle=`rgba(255,255,255,0.1)`,t.fillRect(0,e+2.2,n,1.4);t.fillStyle=`rgba(0,0,0,0.25)`,t.fillRect(n/2-1,0,2,r),gg(t,n,r,200,.06,51)})}function Og(e,t){return hg(`ump`+e+t,512,256,(n,r,i)=>{n.fillStyle=t,n.fillRect(0,0,r,i);for(let e of[0,r/2,r]){let t=n.createLinearGradient(e-46,0,e+46,0);t.addColorStop(0,`rgba(0,0,0,0)`),t.addColorStop(.5,`rgba(0,0,0,0.18)`),t.addColorStop(1,`rgba(0,0,0,0)`),n.fillStyle=t,n.fillRect(e-46,0,92,i)}gg(n,r,i,4e3,.06,61);let a=r*.25;if(e===`suit`||e===`blazer`){n.beginPath(),n.moveTo(a-26,0),n.lineTo(a,e===`suit`?84:104),n.lineTo(a+26,0),n.closePath(),n.fillStyle=e===`suit`?`#e9e6dd`:`#b9cfe6`,n.fill(),n.strokeStyle=`rgba(0,0,0,0.45)`,n.lineWidth=3,n.stroke(),n.fillStyle=`#14161c`,e===`suit`?(n.beginPath(),n.moveTo(a-13,12),n.lineTo(a,19),n.lineTo(a-13,27),n.closePath(),n.fill(),n.beginPath(),n.moveTo(a+13,12),n.lineTo(a,19),n.lineTo(a+13,27),n.closePath(),n.fill()):(n.beginPath(),n.moveTo(a-5,14),n.lineTo(a+5,14),n.lineTo(a+7,80),n.lineTo(a,96),n.lineTo(a-7,80),n.closePath(),n.fill()),n.fillStyle=`rgba(0,0,0,0.35)`,n.fillRect(a-1,e===`suit`?84:104,2,i);for(let t=e===`suit`?110:130;t<i-30;t+=46)n.fillStyle=`rgba(8,9,12,0.9)`,n.beginPath(),n.arc(a+7,t,3.4,0,7),n.fill()}else n.fillStyle=`rgba(0,0,0,0.22)`,n.fillRect(a-7,20,1.4,96),n.fillRect(a+6,20,1.4,96),n.beginPath(),n.moveTo(a-22,0),n.lineTo(a,26),n.lineTo(a+22,0),n.closePath(),n.fillStyle=e===`blue`?`#e8e8e4`:`#101114`,n.fill(),n.strokeStyle=`rgba(0,0,0,0.4)`,n.lineWidth=2.5,n.stroke(),n.fillStyle=`rgba(0,0,0,0.25)`,n.fillRect(r*.335,70,34,2),n.fillRect(r*.335,70,2,30),n.fillRect(r*.335+32,70,2,30)})}var Z=Math.PI/180,kg=1.45,Ag=1.38,jg=.27,Mg=.3,Ng=.45,Pg=1.33,Fg=.63,Ig=1.47,Lg=1,Rg=.85,zg=(e,t)=>J(e*7.13+t*13.7);function Bg(e){let t=e=>e&&[-e[0],e[1],e[2]],n=e=>e&&[e[0],-e[1],-e[2]],r=e=>[-e[0],e[1],-(e[2]??0),e[3]??0],i=e=>e===`knee`?e:[-e[0],e[1],e[2]];return{pel:t(e.pel),pelRot:n(e.pelRot),spine:n(e.spine),head:n(e.head),fL:r(e.fR),fR:r(e.fL),kL:t(e.kR),kR:t(e.kL),hL:i(e.hR),hR:i(e.hL),eL:t(e.eR),eR:t(e.eL),palmL:t(e.palmR),palmR:t(e.palmL),glove:e.glove,gloveSide:-(e.gloveSide??1),gloveDir:t(e.gloveDir),gloveFace:t(e.gloveFace),bat:t(e.bat),batHand:e.batHand?-e.batHand:void 0,flap:e.flap?-e.flap:void 0,fist:e.fist}}function Vg(e,t){let n=zg(t,9);return e===`batter`||e===`ondeck`?n<.34:e===`pitcher`?n<.27:e===`outfield`&&n<.2}var Hg=e=>e>=1980;function Ug(e,t,n,r){let i=zg(n,1),a=zg(n,2),o=zg(n,3),s=(e,t)=>(zg(n,e)-.5)*2*t;switch(e){case`batter`:{let e=t<1935,n=s(11,.08),r=s(12,.12),i=e?[-.62,4.02+s(13,.1),.42]:[-.8,4.5+s(13,.14)+n,.3],a=e?[-.5,.72,-.45]:[-.28+s(14,.12),.88,-.32+s(15,.1)];return{pel:[-.06,2.76+n,-.14],pelRot:[9*Z,-8*Z,0],spine:[9*Z,-13*Z,0],head:[-6*Z,76*Z,4*Z],fL:[.98+r*.3,.06+r,6*Z],fR:[-.96,0,-6*Z],kL:[.15,0,1],kR:[-.25,0,1],hL:i,hR:[i[0]-.05,i[1]+(e?.34:.22),i[2]-.02],eL:[.1,-1,.5],eR:[-.7,.1,-.7],bat:a,batHand:1,flap:1,fist:!0}}case`ondeck`:return i<.5?{pel:[-.05,3.04,0],pelRot:[0,6*Z,-2*Z],spine:[2*Z,0,0],head:[2*Z,18*Z,0],fL:[.4,.05,16*Z],fR:[-.36,-.03,-12*Z],hL:[.66,3.42,.02],eL:[1,0,-.6],hR:[-.56,4.72,.62],eR:[-.6,-1,.1],bat:[-.12,.5,-.86],batHand:-1,fist:!0}:{pel:[-.08,3.03,0],pelRot:[0,-8*Z,-3*Z],spine:[4*Z,0,2*Z],head:[0,30*Z,0],fL:[.44,.1,22*Z],fR:[-.36,-.05,-10*Z],hL:[.64,3.44,0],eL:[1,0,-.6],hR:[-.82,2.76,.36],eR:[-.8,0,-.6],bat:[-.04,-1,.06],batHand:-1,fist:!0};case`pitcher`:{if(Hg(t))return{pel:[.02,3.05,0],pelRot:[2*Z,0,0],spine:[3*Z,6*Z,0],head:[0,74*Z,0],fL:[.46,.06,8*Z],fR:[-.3,0,-4*Z],hL:[.1,4.2+s(11,.2),.74],hR:[-.06,4.18+s(11,.2),.7],eL:[.8,-.8,0],eR:[-.8,-.8,0],glove:`glove`,gloveDir:[-.35,.9,.1],gloveFace:[-.5,0,-1]};let e=t<1960?6.3:5.85;return{pel:[-.04,3.03,0],pelRot:[-3*Z,-12*Z,0],spine:[-7*Z,-8*Z,3*Z],head:[8*Z,18*Z,-3*Z],fR:[-.22,.12,-24*Z],fL:[.36,-.78,10*Z,.14],hL:[.1,e,.3],hR:[-.1,e-.04,.24],eL:[1,0,.45],eR:[-1,0,.45],glove:`glove`,gloveDir:[-.2,1,0],gloveFace:[0,0,1]}}case`catcher`:{let e=r.squat,n=e<1.5,i=n?.2:e<1.7?.1:.03,a=n?8:e<1.7?16:26;return{pel:[0,e,-.46],pelRot:[a*Z,0,0],spine:[(n?22:24)*Z,0,0],head:[-(a+16)*Z,0,0],fL:[.82,.12,36*Z,i],fR:[-.8,0,-38*Z,i],kL:[.75,.1,.7],kR:[-.75,.1,.7],hL:[.12,e+1,e<1.7?1.72:1.85],eL:[.9,-.6,-.1],hR:t>=1968?[-.72,e+.2,-.5]:[-.3,e+.92,e<1.7?1.5:1.62],eR:t>=1968?[-1,0,-.6]:[-.9,-.6,-.1],glove:`mitt`,gloveDir:[.1,1,.25],gloveFace:[0,-.2,1],fist:t<1968}}case`umpire`:return r.balloon?{pel:[0,2.9,-.25],pelRot:[16*Z,0,0],spine:[14*Z,0,0],head:[-20*Z,0,0],fL:[.62,.02,18*Z],fR:[-.62,-.02,-18*Z],hL:[.66,3.5,1.02],hR:[-.66,3.5,1.02],eL:[1,-.5,-.3],eR:[-1,-.5,-.3],palmL:[-1,0,0],palmR:[1,0,0]}:{pel:[0,2.62,-.42],pelRot:[27*Z,0,0],spine:[20*Z,0,0],head:[-40*Z,0,0],fL:[.78,.06,20*Z],fR:[-.76,-.05,-20*Z],kL:[.3,0,1],kR:[-.3,0,1],hL:`knee`,hR:`knee`,eL:[1,.2,-.2],eR:[-1,.2,-.2]};case`ready`:return i<.45?{pel:[s(11,.05),2.5+s(12,.08),-.5],pelRot:[36*Z,s(13,5)*Z,0],spine:[20*Z,0,0],head:[-46*Z,0,0],fL:[.98,.12,22*Z],fR:[-.94,-.06,-24*Z],kL:[.35,0,1],kR:[-.35,0,1],hL:[.36,1.85+a*.3,1.3],hR:[-.34,2+a*.3,1.22],eL:[1,-.3,-.2],eR:[-1,-.3,-.2],glove:`glove`,gloveDir:[0,-.9,.45],gloveFace:[0,.4,1]}:{pel:[s(11,.05),2.62+s(12,.08),-.55],pelRot:[33*Z,s(13,6)*Z,0],spine:[20*Z,0,0],head:[-44*Z,s(14,10)*Z,0],fL:[.86,.1,20*Z],fR:[-.84,-.04,-22*Z],kL:[.3,0,1],kR:[-.3,0,1],hL:`knee`,hR:`knee`,eL:[1,.2,-.2],eR:[-1,.2,-.2],glove:`glove`,gloveDir:[.15,-.8,.6],gloveFace:[0,.5,1]};case`outfield`:return i<.4?{pel:[0,2.74+s(12,.06),-.5],pelRot:[28*Z,0,0],spine:[18*Z,0,0],head:[-36*Z,s(14,8)*Z,0],fL:[.74,.06,18*Z],fR:[-.72,-.04,-18*Z],kL:[.25,0,1],kR:[-.25,0,1],hL:`knee`,hR:`knee`,eL:[1,.2,-.2],eR:[-1,.2,-.2],glove:`glove`,gloveDir:[.15,-.8,.6],gloveFace:[0,.5,1]}:i<.75?{pel:[.03,2.9,-.2],pelRot:[14*Z,0,0],spine:[10*Z,0,0],head:[-18*Z,0,0],fL:[.66,.14,16*Z],fR:[-.62,-.1,-18*Z],kL:[.2,0,1],kR:[-.2,0,1],hL:[.34,2.95,.95],hR:[-.5,2.9,.75],eL:[1,-.4,-.5],eR:[-1,-.3,-.6],glove:`glove`,gloveDir:[-.3,-.6,.7],gloveFace:[0,.6,1]}:{pel:[.06,3.04,0],pelRot:[0,0,-3*Z],spine:[3*Z,0,3*Z],head:[-3*Z,s(14,14)*Z,0],fL:[.44,.04,18*Z],fR:[-.34,-.04,-10*Z],hL:[.74,3.42,.12],eL:[1,0,-.6],hR:[-.82,2.96,.14],glove:`glove`,gloveDir:[.3,-.9,.2],gloveFace:[1,0,.3]};case`umpStand`:return i<.4&&t>=1950?{pel:[0,2.78,-.48],pelRot:[26*Z,0,0],spine:[18*Z,0,0],head:[-36*Z,0,0],fL:[.72,.04,18*Z],fR:[-.72,-.04,-18*Z],kL:[.25,0,1],kR:[-.25,0,1],hL:`knee`,hR:`knee`,eL:[1,.2,-.2],eR:[-1,.2,-.2]}:i<.7?{pel:[0,3.05,0],spine:[2*Z,0,0],head:[0,s(14,12)*Z,0],fL:[.38,.02,16*Z],fR:[-.38,-.02,-16*Z],hL:[.16,3.3,-.5],hR:[-.16,3.26,-.5],eL:[1,0,-.7],eR:[-1,0,-.7],palmL:[0,0,-1],palmR:[0,0,-1]}:{pel:[.04,3.05,0],pelRot:[0,0,-2*Z],spine:[2*Z,0,2*Z],fL:[.42,.04,18*Z],fR:[-.36,-.02,-12*Z],hL:[-.3,4.2,.6],hR:[.3,4.1,.56],eL:[.9,-.8,.1],eR:[-.9,-.8,.1],palmL:[0,0,1],palmR:[0,0,1]};case`hands`:case`coach`:return i<.35?{pel:[.05,3.04,0],pelRot:[0,0,-3*Z],spine:[2*Z,0,3*Z],head:[0,s(14,16)*Z,0],fL:[.44,.04,20*Z],fR:[-.36,-.03,-12*Z],hL:[.66,3.44,.02],hR:[-.66,3.44,.02],eL:[1,0,-.6],eR:[-1,0,-.6]}:i<.65?{pel:[0,2.8,-.46],pelRot:[25*Z,0,0],spine:[18*Z,0,0],head:[-36*Z,s(14,10)*Z,0],fL:[.66,.04,16*Z],fR:[-.66,-.04,-16*Z],kL:[.25,0,1],kR:[-.25,0,1],hL:`knee`,hR:`knee`,eL:[1,.2,-.2],eR:[-1,.2,-.2]}:{pel:[-.04,3.05,0],pelRot:[0,0,2*Z],spine:[2*Z,0,-2*Z],head:[0,s(14,16)*Z,0],fL:[.36,-.02,12*Z],fR:[-.42,.04,-18*Z],hL:[-.3,4.2,.6],hR:[.3,4.1,.56],eL:[.9,-.8,.1],eR:[-.9,-.8,.1],palmL:[0,0,1],palmR:[0,0,1]};default:return{pel:[.04,3.05,0],pelRot:[0,0,-2*Z],spine:[2*Z,0,2*Z],head:[0,(o-.5)*20*Z,0],fL:[.4,.03,16*Z],fR:[-.36,-.02,-12*Z],hL:[.84,2.96,.14],hR:[-.84,2.96,.1]}}}function Wg(e,t={}){let n=t.segs??10,r=t.n??2,[i,a]=t.arc??[0,1],o=n+1,s=t.uRep??1,c=[],l=[],u=[],d=e.map(e=>e[0]),f=Math.min(...d),p=Math.max(...d)-f||1;for(let[o,u,d,m=0,h=0]of e)for(let e=0;e<=n;e++){let g=e/n,_=i+(a-i)*g,v=2*Math.PI*(_-.25),y=Math.sin(v),b=Math.cos(v);r!==2&&(y=Math.sign(y)*Math.abs(y)**(2/r),b=Math.sign(b)*Math.abs(b)**(2/r)),c.push(h+u*y,o,m+d*b),l.push((t.uvArc?g:_)*s,(o-f)/p)}let m=e[e.length-1][0]>e[0][0];for(let t=0;t<e.length-1;t++)for(let e=0;e<n;e++){let n=t*o+e,r=n+1,i=n+o,a=i+1;m?u.push(n,r,i,r,a,i):u.push(n,i,r,r,i,a)}let h=(t,r)=>{let[i,,,a=0,d=0]=e[t],m=c.length/3;c.push(d,i,a),l.push(.5*s,(i-f)/p);for(let e=0;e<n;e++){let n=t*o+e,i=n+1;r?u.push(m,n,i):u.push(m,i,n)}},g=m?e.length-1:0,_=m?0:e.length-1;t.capTop&&h(g,!0),t.capBot&&h(_,!1);let v=new Ar;if(v.setAttribute(`position`,new G(c,3)),v.setAttribute(`uv`,new G(l,2)),v.setIndex(u),v.computeVertexNormals(),!t.arc){let t=v.getAttribute(`normal`),r=new W,i=new W;for(let a=0;a<e.length;a++){let e=a*o,s=e+n;r.fromBufferAttribute(t,e).add(i.fromBufferAttribute(t,s)).normalize(),t.setXYZ(e,r.x,r.y,r.z),t.setXYZ(s,r.x,r.y,r.z)}}return v}var Gg=new Map,Kg=(e,t)=>{let n=Gg.get(e);return n||Gg.set(e,n=t()),n},qg=e=>Math.max(4,Math.round(2*Math.PI*e/.115))/4,Jg=[[-.08,.49,.36,0],[.08,.52,.39,0],[.4,.53,.385,.005],[.8,.6,.405,.02],[1.1,.655,.4,.01],[1.28,.65,.35,0],[1.4,.4,.28,0],[1.5,.2,.2,.02]],Yg=(e,t,n=0)=>Jg.map(([r,i,a,o],s)=>{let c=s===1||s===2?e*t:s===3?(e+1)/2:1;return[r,i*(s<5?c:1)+n,a*(s<5?c*(s<4?t:1):1)+n,o+(s>0&&s<4?(t-1)*.3:0)]}),Xg=(e,t)=>{for(let n=0;n<e.length-1;n++)if(t<=e[n+1][0]){let r=e[n],i=e[n+1],a=(t-r[0])/(i[0]-r[0]);return[t,r[1]+(i[1]-r[1])*a,r[2]+(i[2]-r[2])*a,(r[3]??0)+((i[3]??0)-(r[3]??0))*a]}return e[e.length-1]},Zg=e=>Math.round(e*25)/25,Qg={torso:(e,t)=>Kg(`torso${e}|${t}`,()=>Wg(Yg(e,t),{segs:18,n:2.4})),pelvis:(e,t)=>Kg(`pelvis${e}|${t}`,()=>Wg([[-.42,.14,.18,0],[-.3,.4*e,.36*e,-.02],[-.15,.54*e,.42*e,-.03],[0,.58*e,.44*e,-.04],[.3,.53*e*t,.4*e*t,0],[.5,.5*t,.37*t,0]],{segs:14,n:2.3,capTop:!0,capBot:!0,uRep:qg(.5*e)})),belt:(e,t)=>Kg(`belt${e}|${t}`,()=>Wg([[.39,.53*t+.012,.395*t+.012,0],[.51,.512*t+.012,.38*t+.012,0]],{segs:14,n:2.3,capTop:!0})),thigh:e=>Kg(`thigh${e}`,()=>Wg([[.1,.2*e,.22*e],[0,.29*e,.31*e],[-.35,.3*e,.325*e,-.01],[-.95,.25*e,.26*e],[-1.45,.2*e,.21*e],[-1.55,.15*e,.16*e]],{segs:10,capTop:!0,capBot:!0,uRep:qg(.28*e)})),shin:(e,t)=>Kg(`shin${e}|${t}`,()=>Wg(t?[[.12,.15*e,.17*e],[0,.2*e,.21*e],[-.45,.19*e,.2*e,-.02],[-1,.165*e,.17*e,-.01],[-1.42,.17*e,.2*e,.02],[-1.5,.165*e,.21*e,.03]]:[[.12,.13,.15],[0,.175,.185],[-.4,.17,.185,-.03],[-.9,.125,.135,-.01],[-1.3,.105,.115],[-1.4,.11,.12]],{segs:10,capTop:!0,uRep:t?qg(.19*e):1})),cuff:(e,t,n)=>Kg(`cuff${e}|${t}|${n}`,()=>Wg(n?[[.14,.17*e,.19*e],[0,.21*e,.22*e],[-t*Ag*.6,.19*e,.21*e,-.02],[-t*Ag,.15*e+.02,.16*e+.02,-.01]]:[[.14,.17*e,.19*e],[0,.225*e,.235*e],[-t*Ag*.55,.235*e,.25*e,-.02],[-t*Ag+.05,.225*e,.24*e,-.02],[-t*Ag-.02,.17,.185,-.02]],{segs:10,capTop:!0,uRep:qg(.22*e)})),shoe:()=>Kg(`shoe`,()=>{let e=Wg([[.3,.08,.1,-.16],[.2,.135,.155,-.115],[0,.15,.16,-.11],[-.24,.165,.125,-.145],[-.46,.165,.1,-.17],[-.58,.14,.085,-.185],[-.63,.08,.05,-.2]],{segs:8,n:2.5,capTop:!0,capBot:!0});return e.rotateX(-Math.PI/2),e}),upperArm:()=>Kg(`uarm`,()=>Wg([[.13,.1,.1],[.02,.18,.185],[-.35,.165,.175],[-1,.13,.135],[-1.08,.1,.1]],{segs:8,capTop:!0,capBot:!0})),sleeve:(e,t)=>Kg(`sleeve${e}|${t}`,()=>Wg([[.16,.11,.11],[.04,.185*e+.015,.195*e+.015],[-.3*t,.185*e+.015,.195*e+.015],[-t,.17*e+.02,.18*e+.02]],{segs:8,capTop:!0,capBot:!0,uRep:qg(.19*e)})),forearm:()=>Kg(`farm`,()=>Wg([[.08,.1,.1],[-.02,.135,.14],[-.2,.135,.14],[-.6,.1,.105],[-.85,.08,.075],[-.9,.06,.055]],{segs:8,capTop:!0,capBot:!0})),foreSleeve:(e,t)=>Kg(`fsleeve${e}|${t}`,()=>Wg([[.12,.12*e,.12*e],[0,.165*e,.17*e],[-t*.85,.11+.045*e,.115+.045*e]],{segs:8,capTop:!0,capBot:!0,uRep:qg(.16*e)})),hand:e=>Kg(`hand${e}`,()=>Wg(e?[[.04,.075,.065],[-.1,.13,.11],[-.26,.135,.12],[-.36,.09,.08]]:[[.04,.075,.06],[-.14,.125,.06],[-.3,.135,.055,.01],[-.46,.115,.045,.03],[-.58,.07,.035,.05]],{segs:8,n:2.4,capTop:!0,capBot:!0})),glove:(e,t,n)=>Kg(`glove${e}|${t}|${n}`,()=>Wg([[.08,.11,.085],[-.18*e,t*.8,n,.02],[-.5*e,t,n,.05],[-.82*e,t*.93,n*.75,.09],[-e,t*.5,n*.45,.12]],{segs:10,n:2.7,capTop:!0,capBot:!0})),bat:(e,t,n)=>Kg(`bat${e}|${t}|${n}`,()=>Wg([[.03,.03,.03],[.02,.062,.062],[-.03,t,t],[-e*.42,t*1.2,t*1.2],[-e*.7,n,n],[-e*.96,n,n],[-e,n*.6,n*.6]],{segs:8,capTop:!0,capBot:!0})),neck:()=>Kg(`neck`,()=>Wg([[-.14,.2,.2],[.05,.17,.18],[.36,.165,.18]],{segs:10})),head:()=>Kg(`head`,()=>Wg([[-.43,.09,.09,.14],[-.37,.19,.19,.09],[-.25,.245,.265,.05],[-.1,.275,.3,.03],[.06,.285,.325,.01],[.22,.28,.325,0],[.34,.225,.265,-.01],[.41,.11,.13,-.01]],{segs:16,capTop:!0,capBot:!0})),nose:()=>Kg(`nose`,()=>{let e=new Ao(.05,6,5);return e.scale(.8,1.6,1.15),e.translate(0,-.07,.325),e}),ear:e=>Kg(`ear${e}`,()=>{let t=new Ao(.075,6,5);return t.scale(.35,1,.62),t.translate(.283*e,-.04,-.02),t}),crown:e=>Kg(`crown${e}`,()=>Wg(e===0?[[.15,.3,.342,0],[.28,.3,.34,0],[.39,.25,.285,-.01],[.445,.12,.14,-.01]]:e===1?[[.15,.302,.344,0],[.31,.304,.344,.004],[.43,.255,.292,0],[.49,.12,.14,0]]:e===2?[[.15,.305,.347,0],[.33,.308,.345,.018],[.47,.262,.295,.012],[.53,.12,.14,0]]:[[.1,.33,.375,0],[.31,.33,.375,0],[.45,.28,.32,0],[.52,.13,.15,0]],{segs:14,capTop:!0})),bill:e=>Kg(`bill${e}`,()=>{let t=[],n=[],r=[];for(let r of[0,-.022]){t.push(0,r,.1),n.push(.5,0);for(let i=0;i<=10;i++){let a=i/10*Math.PI,o=.3*Math.cos(a),s=.2+(e+.12)*Math.sin(a);t.push(o,r-.5*o*o-.12*(s-.2),s),n.push(i/10,1)}}for(let e=0;e<10;e++)r.push(0,2+e,1+e),r.push(12,13+e,14+e);let i=new Ar;return i.setAttribute(`position`,new G(t,3)),i.setAttribute(`uv`,new G(n,2)),i.setIndex(r),i.computeVertexNormals(),i}),flap:e=>Kg(`flap${e}`,()=>Wg([[.12,.335,.38,0],[-.1,.335,.37,0],[-.24,.31,.3,0]],{segs:6,arc:e>0?[.37,.66]:[-.16,.13]})),shell:()=>Kg(`shell`,()=>Wg([[.12,.335,.38,0],[-.12,.33,.37,0],[-.36,.3,.33,0]],{segs:12,arc:[.4,1.1]})),mask:()=>Kg(`mask`,()=>Wg([[.33,.24,.36,0],[.12,.3,.45,0],[-.2,.3,.45,0],[-.46,.2,.34,0]],{segs:8,arc:[.07,.43],uvArc:!0})),protector:(e,t)=>Kg(`prot${e}|${t}`,()=>Wg([[1.32,.46,.4,0],[1.05,.7,.47,.01],[.5,.6*e,.46*e,.01],[0,.56*e,.45*e,0],...t?[[-.55,.36,.5,0]]:[[-.2,.42,.46,0]]],{segs:10,n:2.4,arc:[.05,.45],uvArc:!0})),guard:()=>Kg(`guard`,()=>Wg([[.36,.13,.19,.02],[.12,.2,.27,.01],[-.1,.19,.24,0],[-.6,.2,.235,-.02],[-1.32,.15,.17,0],[-1.42,.17,.3,.02]],{segs:8,arc:[.03,.47],uvArc:!0})),balloon:()=>Kg(`balloon`,()=>Wg([[1.3,.42,.06,.62],[1.15,.72,.17,.62],[.3,.76,.2,.62],[-.45,.64,.18,.62],[-.62,.4,.06,.62]],{segs:12,n:3.6,capTop:!0,capBot:!0})),coat:(e,t)=>Kg(`coat${e}|${t}`,()=>Wg([[.06,.53*e*t,.4*e*t,0],[-.3,.6*e,.47*e*t,-.02],[-.66,.62*e,.48*e,-.03]],{segs:14,n:2.4,capBot:!0})),collar:()=>Kg(`collar`,()=>Wg([[1.38,.26,.25,.02],[1.58,.2,.215,.035]],{segs:10})),patch:(e,t)=>Kg(`patch${e}|${t}`,()=>{let n=Yg(e,t,.012);return Wg([.5,.7,.9,1.1].map(e=>Xg(n,e)),{segs:6,n:2.4,arc:[.635,.865],uvArc:!0})})},$g=new Map,e_=(e,t)=>{let n=$g.get(e);return n||$g.set(e,n=t()),n},t_=(e,t=.9,n=0)=>e_(`flat${e}|${t}|${n}`,()=>new Ho({color:e,roughness:t,metalness:n})),n_=(e,t,n=1,r={})=>e_(e,()=>new Ho({map:t(),roughness:n,...r})),r_=[`#e2b698`,`#d7a787`,`#c79471`,`#a67450`,`#835637`,`#613f2b`],i_=[`#2a1d14`,`#1a1512`,`#4a3220`,`#6b4a2a`,`#8c6a3c`,`#8d8a86`];function a_(e,t,n,r,i){let a=zg(t,21),o=!n&&zg(t,22)<r?3+Math.floor(zg(t,23)*3):Math.floor(a*3),s=zg(t,24)<i?5:Math.floor(o>=3?zg(t,25)*2:zg(t,25)*5),c=zg(t,26),l=e<1968?c<.12?2:0:e<1992?c<.3?1:c<.4?2:0:e<2010?c<.15?1:c<.35?3:c<.5?2:0:c<.45?3:c<.65?2:0,u={tone:r_[o],hair:i_[s],long:e>=1970&&e<1990&&zg(t,27)<.6,facial:l,v:Math.floor(zg(t,28)*3)};return{tone:r_[o],face:u}}function o_(e,t){return e<1947||t&&e<1954?0:e<1950?.06:e<1955?.12:e<1960?.2:e<1970?.3:.38}function s_(e,t,n,r,i,a,o){let s=pg(e,t.trim),c=t.hem>=1&&zg(n,31)<.22,l=t.vest||zg(n,32)<(e<1920?.3:e<1972?.55:.4),u=e>=2012&&zg(n,33)<.4?zg(n,34)<.5?`#e9e9e6`:t.trim:`#141518`,d=Math.floor(zg(n,35)*(e<1950?30:56))+1,f=s.leathers[Math.floor(zg(n,36)*s.leathers.length)],p=s.bat.colors[Math.floor(zg(n,37)*s.bat.colors.length)],m=n_(`cap${t.key}`,()=>Cg(t.capCrown,t.capLetter,t.capLetterColor,t.serif,t.capShape===0?8:6),.95),h=t_(r.tone,.75),g=r.face;return{jersey:i,pants:o,sleeve:a,cap:m,skin:h,socks:n_(`sock${t.key}${c}`,()=>Sg(t,c),.95),baggy:t.baggy,knickers:t.hem<.9,helmet:t.helmet!==`none`,year:e,style:t,x:{fabric:a,under:l?t_(t.under,.95):null,belt:t.belt===`elastic`?t_(t.trim,.9):t_(e<1960?`#2a1f18`:`#16171a`,.6),bill:t_(t.capBill,.9),helmet:t_(t.capCrown,.28,.05),head:n_(`head${g.tone}${g.hair}${g.long}${g.facial}${g.v}`,()=>Tg(g),.75),hair:t_(g.hair,.9),shoe:t_(u,.5),glove:t_(f,.7),bat:t_(p,.45),hands:s.battingGloves&&zg(n,38)<.8?t_(zg(n,39)<.5?`#ecebe6`:t.trim,.8):null,number:t.numbers?e_(`num${d}${t.key}`,()=>new Ho({map:wg(d,t.numColor,t.numEdge,t.serif),roughness:1,transparent:!0,alphaTest:.35,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})):null,highSock:c,build:[.95+zg(n,40)*.13,.955+zg(n,41)*.085]}}}function c_(e,t,n,r=1){let i=fg(e,t,n),a=i.fabric===`flannel`?1:i.fabric===`knit`?.82:.88,o=n_(`jersey${i.key}`,()=>bg(i),a),s=n_(`fabric${i.key}`,()=>xg(i),a);return s_(e,i,r,a_(e,r,!1,o_(e,n),0),o,s,s)}function l_(e,t){let n=pg(e,`#1a2233`),r=n.ump===`suit`?`#1b1e27`:n.ump===`blazer`?`#1a2440`:n.ump===`blue`?`#9dbfe0`:`#17181b`,i=n.ump===`suit`?`#1b1e27`:n.ump===`blazer`?`#2b3040`:n.ump===`blue`?`#5a5e66`:`#4a4d54`,a=n.ump===`black`?`#141518`:`#171c2c`,o=n.ump===`suit`||n.ump===`blazer`,s={...fg(e,`CHN`,!1),key:`ump${n.ump}`,base:r,pin:null,trim:a,fabric:o?`flannel`:`poly`,vest:!1,collar:!1,sleeve:o?1:.62,cuff:+!!o,baggy:o?1.12:1.06,hem:1,sock:`solid`,stripes:[],belt:`leather`,numbers:!1,capCrown:a,capBill:a,capLetter:``,capShape:e<1930?0:1,helmet:`none`,letter:``},c=n_(`ump${n.ump}`,()=>Og(n.ump,r),.95),l=t_(r,.95),u=s_(e,s,t,a_(e,t+.5,e<1973,.12,.35),c,l,t_(i,.95));return u.x.under=null,u.x.shoe=t_(`#101113`,.45),u.x.build=[1.02+zg(t,40)*.14,.95+zg(t,41)*.07],u}var u_=e=>new W(e[0],e[1],e[2]),d_=e=>new $t().makeRotationFromEuler(new un(e?.[0]??0,e?.[1]??0,e?.[2]??0,`YXZ`));function f_(e,t,n){let r=e.clone().sub(t).normalize(),i=n.clone().addScaledVector(r,-n.dot(r));return i.lengthSq()<1e-5&&(i.set(1,0,0).addScaledVector(r,-r.x),i.lengthSq()<1e-5&&i.set(0,0,1)),i.normalize(),new $t().makeBasis(new W().crossVectors(r,i),r,i).setPosition(e)}function p_(e,t,n,r,i){let a=t.clone().sub(e),o=a.length();a.normalize();let s=(n+r)*.995,c=Math.abs(n-r)+.05;(o>s||o<c)&&(o=Math.min(s,Math.max(c,o)),t.copy(e).addScaledVector(a,o));let l=(n*n-r*r+o*o)/(2*o),u=Math.sqrt(Math.max(0,n*n-l*l)),d=i.clone().addScaledVector(a,-i.dot(a));return d.lengthSq()<1e-5&&d.set(0,0,1).addScaledVector(a,-a.z),d.normalize(),e.clone().addScaledVector(a,l).addScaledVector(d,u)}function m_(e){let t=0,n=0;for(let r of e)t+=r.g.getAttribute(`position`).count,n+=r.g.index.count;let r=new Float32Array(t*3),i=new Float32Array(t*3),a=new Float32Array(t*2),o=t>65535?new Uint32Array(n):new Uint16Array(n),s=new W,c=new Mt,l=0,u=0;for(let t of e){let e=t.g.getAttribute(`position`),n=t.g.getAttribute(`normal`),d=t.g.getAttribute(`uv`),f=t.g.index;c.getNormalMatrix(t.x);for(let o=0;o<e.count;o++)s.fromBufferAttribute(e,o).applyMatrix4(t.x),r.set([s.x,s.y,s.z],(l+o)*3),s.fromBufferAttribute(n,o).applyMatrix3(c).normalize(),i.set([s.x,s.y,s.z],(l+o)*3),a[(l+o)*2]=d.getX(o),a[(l+o)*2+1]=d.getY(o);for(let e=0;e<f.count;e++)o[u+e]=f.getX(e)+l;l+=e.count,u+=f.count}let d=new Ar;return d.setAttribute(`position`,new gr(r,3)),d.setAttribute(`normal`,new gr(i,3)),d.setAttribute(`uv`,new gr(a,2)),d.setIndex(new gr(o,1)),d}function h_(e,t,n=1){let r=e.year??1990,i=t===`umpire`||t===`umpStand`,a=t===`catcher`;if(i&&(e=l_(r,n)),!e.style||!e.x){let t=c_(r,`CHN`,!0,n);e={...t,...e,style:e.style??t.style,x:e.x??t.x}}let o=e.style,s=e.x,c=pg(r,o.trim),l=t===`stand`?`idle`:t,u=Ug(l,r,n,c);Vg(l,n)&&(u=Bg(u));let d=l===`batter`||l===`ondeck`,f=l===`hands`||l===`coach`,p=i&&o.cuff>=1,m=i?1.1+zg(n,51)*.12:f?1.04+zg(n,51)*.12:a?1.05:1+zg(n,51)*.05,h=Zg(o.baggy),g=Zg(m),_=new Map,v=(e,t,n)=>{let r=_.get(t);r||_.set(t,r=[]),r.push({g:e,x:n})},y=(e,t,n)=>new $t().makeTranslation(e,t,n),b=d_(u.pelRot).setPosition(u_(u.pel)),x=b.clone().multiply(d_(u.spine).setPosition(0,Ng,0)),S=x.clone().multiply(d_(u.head).setPosition(0,Ig,.03)),C=S.clone().multiply(y(0,.56,.05));v(Qg.pelvis(h,g),e.pants,b),v(Qg.belt(h,g),s.belt,b),v(Qg.torso(h,g),e.jersey,x),p&&v(Qg.coat(h,g),e.sleeve,x),o.collar&&v(Qg.collar(),e.sleeve,x),s.number&&!a&&v(Qg.patch(h,g),s.number,x),v(Qg.neck(),e.skin,S),v(Qg.head(),s.head,C),v(Qg.nose(),e.skin,C),v(Qg.ear(1),e.skin,C),v(Qg.ear(-1),e.skin,C);let w=[.2,.26,.3][o.capShape],T=e_(`mask`,()=>new Ho({map:Eg(),roughness:.6,metalness:.3,alphaTest:.4,side:2})),E=a||t===`umpire`;if(a&&c.catcherHead!==`cap`)v(Qg.crown(3),s.helmet,C),c.catcherHead===`hockey`&&v(Qg.shell(),s.helmet,C);else if(d&&o.helmet!==`none`||f&&c.coachHelmet)v(Qg.crown(3),s.helmet,C),v(Qg.bill(w),s.helmet,C.clone().multiply(y(0,.15,.06))),d&&o.helmet===`flap`&&(r>=1986||zg(n,52)<.7)&&v(Qg.flap(u.flap??1),s.helmet,C);else{let t=a?C.clone().multiply(new $t().makeRotationY(Math.PI)):C;v(Qg.crown(o.capShape),e.cap,t),v(Qg.bill(E&&!a?.14:w),s.bill,t.clone().multiply(y(0,.17,.03)))}E&&v(Qg.mask(),T,C);let D={},O=o.hem>=.9&&!s.highSock,k=s.highSock?.2:o.hem,A=a?n_(`rib${c.guards}`,()=>Dg(c.guards),c.guardGloss?.45:.85,{side:2}):null,j=(t,n,i)=>{let a=new W(Mg*t,0,0).applyMatrix4(b),c=n[2]??0,l=n[3]??0,u=new W(n[0],jg+l,n[1]),d=new W(Math.sin(c),0,Math.cos(c)),f=i?u_(i):d.clone(),p=p_(a,u,kg,Ag,f);D[t]=p,v(Qg.thigh(h),e.pants,f_(a,p,f));let m=f_(p,u,f.clone().add(d));O?v(Qg.shin(Zg(h*(r>=1998?1.08:1)),!0),e.pants,m):(v(Qg.shin(1,!1),e.socks,m),v(Qg.cuff(h,k,o.fabric===`knit`||o.hem>.3),e.pants,m)),A&&v(Qg.guard(),A,m),v(Qg.shoe(),s.shoe,y(u.x,u.y,u.z).multiply(new $t().makeRotationY(c)).multiply(new $t().makeRotationX(Math.asin(Math.min(.9,l/.62)))))};j(1,u.fL,u.kL),j(-1,u.fR,u.kR);let M=new W(0,0,1),N=Zg(o.fabric===`knit`?.9:h),P=d&&s.hands?s.hands:e.skin,F={},I=(t,n,r,i)=>{let a=new W(Fg*t,Pg,0).applyMatrix4(x),l;if(n===`knee`){let e=D[t].clone().add(new W(0,.2,.06));l=e.clone().addScaledVector(a.clone().sub(e).normalize(),.38)}else l=u_(n);let d=p_(a,l,Lg,Rg,r?u_(r):new W(.6*t,-.4,-.8)),f=f_(a,d,M),p=f_(d,l,M),m=s.under??e.skin;o.sleeve<.97&&v(Qg.upperArm(),m,f),o.sleeve>0&&v(Qg.sleeve(N,Zg(o.sleeve)),e.sleeve,f),o.cuff>=1?v(Qg.foreSleeve(1,1),e.sleeve,p):(v(Qg.forearm(),m,p),o.cuff>0&&v(Qg.foreSleeve(N,o.cuff),e.sleeve,p));let h=l.clone().sub(d).normalize();if(F[t]={w:l,dir:h},u.glove&&t===(u.gloveSide??1)){let[e,t,n]=u.glove===`mitt`?c.mitt:c.glove,r=u.gloveDir?u_(u.gloveDir).normalize():h;v(Qg.glove(e,t,n),s.glove,f_(l,l.clone().add(r),u.gloveFace?u_(u.gloveFace):M))}else v(Qg.hand(!!u.fist),P,f_(l,l.clone().add(h),i?u_(i):new W(-t,0,.2)))};if(I(1,u.hL,u.eL,u.palmL),I(-1,u.hR,u.eR,u.palmR),u.bat){let e=u_(u.bat).normalize(),t=F[u.batHand??1],n=t.w.clone().addScaledVector(t.dir,.2).clone().addScaledVector(e,-.14);v(Qg.bat(c.bat.len,c.bat.handle,c.bat.barrel),s.bat,f_(n,n.clone().sub(e),M).multiply(new $t().makeRotationX(Math.PI)))}a&&v(Qg.protector(h,r<1960),n_(`rib${c.protector}`,()=>Dg(c.protector),.85,{side:2}),x.clone().multiply(y(0,0,.05))),t===`umpire`&&c.balloon&&v(Qg.balloon(),t_(`#4a4334`,.85),x);let ee=new On;for(let[e,t]of _){let n=new bi(m_(t),e);n.castShadow=!0,ee.add(n)}return ee.scale.set(s.build[0]*s.build[1],s.build[1],s.build[0]*s.build[1]),ee}var g_=[``,`Pitcher`,`Catcher`,`First base`,`Second base`,`Shortstop`,`Third base`,`Left field`,`Center field`,`Right field`],__={1:[42.3,42.3,`pitcher`],2:[-3.3,-3.3,`catcher`],3:[84,19,`ready`],4:[116,72,`ready`],5:[68,119,`ready`],6:[19,84,`ready`],7:[98,258,`outfield`],8:[222,222,`outfield`],9:[258,98,`outfield`]};function v_(e,t){let n=new On;n.name=`players`;let r=t?.home??`CHN`,i=t?.vis??`PIT`,a=0,o=(t,o,s,c,l,u,d,f,p=0)=>{a++;let m=h_(c_(e,c?r:i,c,a+e),s,a+e);return m.position.copy(Id(t,o,p)),m.rotation.y=Math.atan2(l-t,-(u-o)),m.userData.player={who:d,role:f,team:c?r:i},m.traverse(e=>{e.userData.feature=`players`}),n.add(m),m},s=t=>Vg(t,a+1+e);for(let n=1;n<=9;n++){let[r,i,a]=__[n],c=t?.hlu.find(e=>e[1]===n)?.[0]??``,l=n===2?60:.6,u=n===2?60:.6;if(n===1&&Hg(e)){let e=s(a)?1:-1;l=r+e,u=i-e}o(r,i,a,!0,l,u,c,g_[n],n===1?.75:0)}let c=s(`batter`)?-1:1;return o(.7-2.75*c,.7+2.75*c,`batter`,!1,.7,.7,t?.vlu[0]?.[0]??``,`Batting, leading off`),o(37,-22,`ondeck`,!1,0,0,t?.vlu[1]?.[0]??``,`On deck`),o(85,-19,`coach`,!1,20,20,``,`First-base coach`),o(-19,85,`coach`,!1,20,20,``,`Third-base coach`),o(-6.1,e<1921?-6.1:-6.1+.9*c,`umpire`,!0,60,60,``,`Home-plate umpire`),o(99,-7,`umpStand`,!0,40,40,``,e<1933?`Base umpire`:`First-base umpire`).userData.ump=!0,e>=1933&&(o(-7,99,`umpStand`,!0,40,40,``,`Third-base umpire`).userData.ump=!0),e>=1952&&(o(99,110,`umpStand`,!0,40,40,``,`Second-base umpire`).userData.ump=!0),n}var y_=class{canvas;ctxData;lineupFor;namesFor;pinsFor;renderer;scene=new Ln;camera;controls;worlds=new Map;yearA=2025;yearB=null;split=.5;overlay=!1;walking=!1;pinsVisible=!0;onPick=()=>{};onCamera=()=>{};onMode=()=>{};hold(e,t){t?this.keys.add(e):this.keys.delete(e)}onGo=()=>{};zoomK=1;touches=new Map;pinch=0;tierMats=new Map;tween=null;keys=new Set;yaw=0;pitch=0;last=performance.now();prev=performance.now();ray=new Gs;dirty=!0;coarse=!1;pad={right:0,bottom:0};setPad(e,t){this.pad={right:e,bottom:t},this.resize()}constructor(e,t,n,r,i){this.canvas=e,this.ctxData=t,this.lineupFor=n,this.namesFor=r,this.pinsFor=i,this.renderer=new cd({canvas:e,antialias:!0,powerPreference:`high-performance`});let a=matchMedia(`(pointer: coarse)`).matches;this.coarse=a,this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,a?1.5:2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=1,this.renderer.toneMapping=4,this.renderer.toneMappingExposure=.62,this.camera=new ws(48,1,1,9e3),this.controls=new yd(this.camera,e),Object.assign(this.controls,{enableDamping:!0,dampingFactor:.08,maxPolarAngle:Math.PI*.455,minDistance:6,maxDistance:2600,maxTargetRadius:700,screenSpacePanning:!1,zoomSpeed:1.4,rotateSpeed:.55}),this.controls.addEventListener(`change`,()=>{this.dirty=!0,this.onCamera()}),this.light();for(let[e,t]of Object.entries(Ip))this.tierMats.set(e,new Ho({color:t.color,roughness:.85,side:2}));this.setView(`aerial`,!0),this.bind(),new ResizeObserver(()=>this.resize()).observe(e.parentElement),this.resize(),this.renderer.setAnimationLoop(()=>this.frame())}light(){let e=new W().setFromSphericalCoords(1,Ot.degToRad(44),Ot.degToRad(-38)),t=new bi(new Ao(7e3,32,16),new Bo({side:1,depthWrite:!1,fog:!1,uniforms:{sun:{value:e}},vertexShader:`varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`varying vec3 d; uniform vec3 sun;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
        float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n2(p); p = p * 2.03 + 17.0; a *= 0.5; } return s; }
        void main(){ vec3 n = normalize(d); float h = clamp(n.y, 0.0, 1.0);
          vec3 c = mix(vec3(0.70, 0.82, 0.93), vec3(0.17, 0.40, 0.76), pow(h, 0.5));
          float sd = max(dot(n, sun), 0.0);
          c += vec3(1.0, 0.86, 0.62) * (pow(sd, 6.0) * 0.12 + pow(sd, 320.0) * 1.2);
          // fair-weather cumulus on a flat layer overhead
          vec2 q = n.xz / (n.y + 0.12) * 1.4;
          float cl = smoothstep(0.52, 0.78, fbm(q + 3.0)) * smoothstep(0.02, 0.22, n.y);
          float lit = 0.78 + 0.22 * fbm(q * 2.3 + sun.xz * 4.0);
          c = mix(c, vec3(1.0, 0.99, 0.96) * lit, cl * 0.82);
          c = mix(c, vec3(0.80, 0.87, 0.93), smoothstep(0.07, 0.0, n.y));
          c = mix(c, vec3(0.50, 0.58, 0.67), smoothstep(0.0, -0.45, n.y));
          gl_FragColor = vec4(c, 1.0); }`}));t.frustumCulled=!1,this.scene.add(t);{let e=new yc(this.renderer),n=new Ln;n.add(t),this.scene.environment=e.fromScene(n,.04,10,8e3).texture,this.scene.environmentIntensity=.55,e.dispose(),this.scene.add(t)}this.renderer.clippingPlanes=wh(),this.scene.add(new fs(0xd6e6ff,8025190,1.2));let n=new Ds(0xfff1dc,2.7);n.position.copy(e).multiplyScalar(1400).add(new W(150,0,-150)),n.target.position.set(150,0,-150),n.castShadow=!0,n.shadow.mapSize.set(this.coarse?2048:4096,this.coarse?2048:4096);let r=n.shadow.camera;r.left=-720,r.right=720,r.top=720,r.bottom=-720,r.near=100,r.far=3200,n.shadow.bias=-4e-4,n.shadow.normalBias=.6,this.scene.add(n,n.target)}world(e){let t=this.worlds.get(e);if(!t){let n=new On,r=this.namesFor(e),i=v_(e,this.lineupFor(e));e<1923&&Jf(i),n.add(Cp(e,r),Hh(this.ctxData,e),i);let a=new On;a.name=`pins`;for(let t of this.pinsFor(e)){let e=x_();e.position.copy(Id(t.pos[0],t.pos[1],t.pos[2])),e.userData.photoId=t.id,a.add(e)}if(n.add(a),t={year:e,root:n,pins:a},this.worlds.set(e,t),this.scene.add(n),this.worlds.size>5){for(let[t,n]of this.worlds)if(t!==this.yearA&&t!==this.yearB&&t!==e){this.scene.remove(n.root),S_(n.root),this.worlds.delete(t);break}}this.applyOverlay(t)}return t}invalidate(e){let t=this.worlds.get(e);t&&(this.scene.remove(t.root),S_(t.root),this.worlds.delete(e),this.dirty=!0)}setYear(e){this.yearA=e,this.world(e),this.dirty=!0}setCompare(e){this.yearB=e,e!==null&&this.world(e),this.dirty=!0}setOverlay(e){this.overlay=e;for(let e of this.worlds.values())this.applyOverlay(e);this.dirty=!0}setPins(e){this.pinsVisible=e,this.dirty=!0}applyOverlay(e){e.root.traverse(t=>{let n=t;n.isMesh&&n.userData.feature&&(n.userData.orig||(n.userData.orig=n.material),n.material=this.overlay?this.tierMats.get(zp(n.userData.feature,e.year)):n.userData.orig)})}setView(e,t=!1){let n=Fp[e];if(!n)return;let r=this.viewYear<1923&&!n.street&&!n.orbit,i=e=>{let t=Id(...e);return r&&(t.applyAxisAngle(new W(0,1,0),qf.rot),t.x+=qf.o[0],t.z-=qf.o[1]),t},a=n.pos,o=n.look;r&&e===`upper`&&(a=[-88,-88,44]),r&&e===`bleachers`&&(a=[150,300,22]),this.viewYear<1923&&e===`marquee`&&(a=[-200,-230,6],o=[-80,-120,20]);let s=i(a),c=i(o);n.orbit&&this.camera.aspect<1&&s.sub(c).multiplyScalar(1.3).add(c),this.flyTo(s,c,t,!n.orbit)}get viewYear(){return this.yearA}flyTo(e,t,n=!1,r=!1){let i=new W;this.camera.getWorldDirection(i);let a=this.walking?this.camera.position.clone().addScaledVector(i,80):this.controls.target.clone();this.controls.enabled=!1,this.walking=!1,this.zoomK=1,this.resize(),this.onMode(r),this.tween={t:+!!n,dur:1.2,p0:this.camera.position.clone(),p1:e.clone(),q0:a,q1:t.clone(),stand:r},this.dirty=!0}endTween(e,t){if(e){let e=t.clone().sub(this.camera.position).normalize();this.yaw=Math.atan2(-e.x,-e.z),this.pitch=Math.asin(Ot.clamp(e.y,-1,1)),this.walking=!0,this.controls.enabled=!1}else this.walking=!1,this.controls.enabled=!0,this.controls.target.copy(t),this.controls.update()}standPos(e,t){let n=e.face?e.face.normal.clone().transformDirection(e.object.matrixWorld):new W(0,1,0),r=e.point.clone();if(n.y<.45){if(n.y=0,n.lengthSq()<1e-6)return null;n.normalize(),n.dot(t)>0&&n.negate(),r.addScaledVector(n,7),r.y=this.groundAt(r.x,r.z,e.point.y+1)}return r.y+=5.6,r}goTo(e){this.worlds.get(this.yearA).root.children.filter(e=>e.name!==`pins`),Id(150,150,4);let t=this.ray.ray.direction.clone(),n=e=>!e.face||e.face.normal.clone().transformDirection(e.object.matrixWorld).y>=.45,r=e=>{let t=e.object;for(;t;){if(t.userData.feature)return t.userData.feature;t=t.parent}return``},i=e[0],a=e=>!!Rp[r(e)]?.seating;(n(i)?!a(i)&&r(i)!==`field`&&r(i)!==`streets`:a(i))&&(i=e.slice(1,10).find(e=>Rp[r(e)]?.seating&&n(e))??i);let o=this.standPos(i,t);if(!o)return;let s=o,c=new W;this.camera.getWorldDirection(c),c.y=0;let l=Math.hypot(s.x-150,s.z+150)>170,u=!this.walking&&l?Id(150,150,8):s.clone().addScaledVector(c.lengthSq()>1e-4?c.normalize():new W(.7,0,-.7),80).setY(s.y-(this.walking?0:4));this.flyTo(s,u,!1,!0),this.onGo()}setWalk(e){!e&&this.walking&&this.setView(`aerial`)}groundAt(e,t,n=this.camera.position.y+3){let r=this.worlds.get(this.yearA);if(!r)return 0;this.ray.set(new W(e,n,t),new W(0,-1,0)),this.ray.far=400;let i=this.ray.intersectObjects([r.root.children[0],r.root.children[1]],!0).filter(e=>e.object.userData.feature!==`roof`&&e.object.userData.feature!==`basket`);return this.ray.far=1/0,i.length?i[0].point.y:0}bind(){let e=this.canvas,t=null,n=!1,r=0,i=0,a=()=>{let e=[...this.touches.values()];return e.length===2?Math.hypot(e[0].x-e[1].x,e[0].y-e[1].y):0},o=e=>{this.zoomK=Ot.clamp(this.zoomK*e,.6,3.2),this.resize()};e.addEventListener(`wheel`,e=>{this.walking&&(e.preventDefault(),o(Math.exp(-e.deltaY*.0015)))},{passive:!1}),e.addEventListener(`pointerdown`,e=>{(e.isPrimary||e.pointerType!==`touch`)&&this.touches.clear(),this.touches.set(e.pointerId,{x:e.clientX,y:e.clientY}),this.pinch=a(),this.touches.size>1&&(n=!0)});for(let e of[`blur`,`visibilitychange`])addEventListener(e,()=>{this.touches.clear(),this.pinch=0});e.addEventListener(`lostpointercapture`,e=>{this.touches.delete(e.pointerId),this.pinch=0});for(let t of[`pointerup`,`pointercancel`,`pointerleave`])e.addEventListener(t,e=>{this.touches.delete(e.pointerId),this.pinch=0});e.addEventListener(`pointerdown`,e=>{this.touches.size>1||(t={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId},r=e.clientX,i=e.clientY,n=!1)}),e.addEventListener(`pointermove`,e=>{if(this.touches.has(e.pointerId)&&this.touches.set(e.pointerId,{x:e.clientX,y:e.clientY}),this.touches.size>=2&&!this.touches.has(e.pointerId)&&this.touches.clear(),this.touches.size===2){let e=a();this.walking&&this.pinch>0&&e>0&&o(e/this.pinch),this.pinch=e}else if(t&&e.pointerId===t.id){if(Math.hypot(e.clientX-t.x,e.clientY-t.y)>(e.pointerType===`touch`?10:5)&&(n=!0),this.walking&&(e.buttons||e.pointerType===`touch`)){let t=(e.pointerType===`touch`?.0075:.0045)/this.zoomK;this.yaw+=(e.clientX-r)*t,this.pitch=Ot.clamp(this.pitch+(e.clientY-i)*t,-1.3,1.3),this.dirty=!0}r=e.clientX,i=e.clientY}}),e.addEventListener(`pointerup`,e=>{t&&e.pointerId===t.id&&!n&&performance.now()-t.t<600&&this.pick(e.clientX,e.clientY),t&&e.pointerId===t.id&&(t=null)}),e.addEventListener(`pointercancel`,()=>{t=null}),window.addEventListener(`keydown`,e=>{e.target.tagName!==`INPUT`&&this.keys.add(e.key.toLowerCase())}),window.addEventListener(`keyup`,e=>this.keys.delete(e.key.toLowerCase())),window.addEventListener(`blur`,()=>this.keys.clear())}pick(e,t){let n=this.canvas.getBoundingClientRect(),r=(e-n.left)/n.width,i=(t-n.top)/n.height,a=this.yearB!==null&&r>this.split?this.yearB:this.yearA,o=this.worlds.get(a);if(!o)return;if(this.ray.setFromCamera(new U(r*2-1,-(i*2-1)),this.camera),this.pinsVisible){let e=this.ray.intersectObjects(o.pins.children,!1);if(e.length){this.onPick({feature:`photo`,year:a,point:e[0].point,photoId:e[0].object.userData.photoId});return}}let s=this.ray.intersectObjects(o.root.children.filter(e=>e.name!==`pins`),!0).filter(e=>{let t=e.object.material;return!(t&&(t.transparent||t.alphaTest>0))});if(this.overlay){for(let e of s){let t=e.object,n,r;for(;t;)n??=t.userData.feature,r??=t.userData.player,t=t.parent;if(n){this.onPick({feature:n,year:a,point:e.point,player:r});return}}this.onPick(null)}else{let e=s.filter(e=>!/^(roof|lights|scoreboard|videoBoard|flag)/.test(e.object.userData.feature??``));e.length&&!this.tween&&this.goTo(e)}}resize(){let e=this.canvas.parentElement,t=e.clientWidth,n=e.clientHeight;this.renderer.setSize(t,n,!1),this.camera.aspect=t/n;let r=t/n>=1.2?this.walking||this.tween?.stand?58:48:Math.min(68,Ot.radToDeg(2*Math.atan(.5/(t/n))));this.camera.fov=Ot.radToDeg(2*Math.atan(Math.tan(Ot.degToRad(r)/2)/this.zoomK)),this.pad.right||this.pad.bottom?this.camera.setViewOffset(t,n,this.pad.right/2,-this.pad.bottom/2,t,n):this.camera.clearViewOffset(),this.camera.updateProjectionMatrix(),this.dirty=!0}frame(){let e=performance.now(),t=Math.min(.05,(e-this.last)/1e3);if(this.prev=this.last,this.last=e,this.tween){let t=this.tween;t.t=Math.min(1,t.t+Math.min(.25,(e-this.prev)/1e3)/t.dur);let n=t.t<.5?4*t.t**3:1-(-2*t.t+2)**3/2;this.camera.position.lerpVectors(t.p0,t.p1,n),this.camera.lookAt(new W().lerpVectors(t.q0,t.q1,n)),t.t>=1&&(this.tween=null,this.endTween(t.stand,t.q1),this.resize()),this.dirty=!0}else if(this.walking){let e=(this.keys.has(`w`)||this.keys.has(`arrowup`)?1:0)-(this.keys.has(`s`)||this.keys.has(`arrowdown`)?1:0),n=+!!this.keys.has(`d`)-!!this.keys.has(`a`);if(e||n){let r=(this.keys.has(`shift`)?60:26)*t,i=this.camera.position,a=(-Math.sin(this.yaw)*e+Math.cos(this.yaw)*n)*r,o=(-Math.cos(this.yaw)*e-Math.sin(this.yaw)*n)*r,s=this.worlds.get(this.yearA),c=Math.hypot(a,o);if(s&&c>0){this.ray.set(new W(i.x,i.y-2.2,i.z),new W(a/c,0,o/c)),this.ray.far=c+3.5;let e=this.ray.intersectObjects([s.root.children[0],s.root.children[1]],!0).some(e=>{let t=e.object.material;return!(t&&(t.transparent||t.alphaTest>0))});this.ray.far=1/0,e||(i.x+=a,i.z+=o)}let l=this.groundAt(i.x,i.z)+5.6;i.y+=(l-i.y)*Math.min(1,t*10),this.dirty=!0,this.onCamera()}this.camera.rotation.set(this.pitch,this.yaw,0,`YXZ`)}else{this.controls.update();let e=this.controls.target;e.y!==0&&(this.camera.position.y-=e.y,e.y=0),this.camera.position.y<12&&(this.camera.position.y=12)}if(!this.dirty)return;this.dirty=!1;let n=this.renderer.getSize(new U);for(let e of this.worlds.values())e.root.visible=!1,e.pins.visible=this.pinsVisible&&!this.overlay;let r=this.worlds.get(this.yearA),i=this.yearB===null?null:this.worlds.get(this.yearB);if(r&&i){this.renderer.setScissorTest(!0);let e=Math.round(n.x*this.split);r.root.visible=!0,this.renderer.setScissor(0,0,e,n.y),this.renderer.render(this.scene,this.camera),r.root.visible=!1,i.root.visible=!0,this.renderer.setScissor(e,0,n.x-e,n.y),this.renderer.render(this.scene,this.camera),this.renderer.setScissorTest(!1)}else r&&(r.root.visible=!0,this.renderer.render(this.scene,this.camera))}requestRender(){this.dirty=!0}},b_=null;function x_(){if(!b_){let e=document.createElement(`canvas`);e.width=e.height=128;let t=e.getContext(`2d`);t.fillStyle=`rgba(12,18,24,0.82)`,t.beginPath(),t.arc(64,64,54,0,7),t.fill(),t.strokeStyle=`#ffd98a`,t.lineWidth=7,t.stroke(),t.fillStyle=`#ffd98a`,t.beginPath(),t.roundRect(32,46,64,42,8),t.fill(),t.fillRect(50,38,28,12),t.fillStyle=`rgba(12,18,24,0.95)`,t.beginPath(),t.arc(64,67,13,0,7),t.fill(),b_=new $i(e),b_.colorSpace=Ie}let e=new ti(new Vr({map:b_,sizeAttenuation:!1,depthTest:!1,transparent:!0}));return e.scale.setScalar(matchMedia(`(max-width: 820px)`).matches?.034:.04),e.renderOrder=20,e}function S_(e){e.traverse(e=>{let t=e;t.isMesh&&t.geometry.dispose()})}var Q=e=>document.querySelector(e),C_=e=>e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),w_=async(e,t)=>{try{let n=await fetch(e);return n.ok?await n.json():t}catch{return t}},T_=[`Jan`,`Feb`,`Mar`,`Apr`,`May`,`Jun`,`Jul`,`Aug`,`Sep`,`Oct`,`Nov`,`Dec`],E_=e=>`${T_[e.slice(4,6)-1]} ${+e.slice(6,8)}`,D_=e=>Math.max(e,Jh),O_=`public/`,k_=location.hash.slice(1),A_=new URLSearchParams(/^\d{4}$/.test(k_)?`y=`+k_:k_),$={year:M_(+(A_.get(`y`)??2025)),compare:null,tab:`history`,overlay:!1,pins:!1,film:!1,view:`aerial`},j_=()=>window.innerWidth<=820;function M_(e){return Math.max(Gh,Math.min(Kh,Math.round(e)||2025))}var[N_,P_]=await Promise.all([w_(O_+`data/context.json`,null),w_(O_+`data/photos.json`,[]).then(e=>e.map(e=>({...e,file:O_+e.file,thumb:O_+e.thumb})))]),F_=new Map,I_=new Map;async function L_(e){if(!F_.has(e)){let t=Math.floor(e/10)*10;I_.has(t)||I_.set(t,w_(`${O_}data/schedule/${t}s.json`,{}));let n=await I_.get(t);for(let e in n)F_.set(+e,n[e]);F_.has(e)||F_.set(e,{year:e,home:null,record:[0,0,0],games:[]})}return F_.get(e)}function R_(e){let t=F_.get(e);if(!t||!t.games.length)return null;let n=cg[e];return n&&t.games.find(e=>e.date===n.date)||t.games[0]}var z_={"behind-home-upper":{pos:[-104,-104,62],look:[160,160,0]},"behind-home-lower":{pos:[-62,-62,17],look:[160,160,5]},"third-base-side":{pos:[-110,70,34],look:[180,120,0]},"first-base-side":{pos:[70,-110,34],look:[120,180,0]},"field-level":{pos:[20,20,6],look:[200,200,20]},"lf-bleachers":{pos:[60,372,30],look:[40,40,0]},"cf-bleachers":{pos:[300,296,40],look:[0,0,0]},"rf-bleachers":{pos:[366,150,32],look:[30,30,0]},"marquee-exterior":{pos:[-255,-255,7],look:[-161,-161,26]},waveland:{pos:[130,440,8],look:[140,300,30]},sheffield:{pos:[440,160,8],look:[330,180,30]},"west-exterior":{pos:[-330,60,8],look:[-200,60,30]},aerial:{pos:[-260,-260,520],look:[140,140,0]}};function B_(e){return P_.filter(t=>Math.abs(t.year-e)<=(e>=2006?12:14))}function V_(e){let t=new Map;return B_(e).filter(e=>z_[e.viewpoint]).map(e=>{let n=t.get(e.viewpoint)??0;t.set(e.viewpoint,n+1);let r=z_[e.viewpoint].pos;return{id:e.id,pos:[r[0]+n*9,r[1]-n*9,r[2]+3]}})}await Promise.all([L_($.year),L_(D_($.year))]);var H_=new y_(Q(`#gl`),N_,e=>{let t=R_(e);return t?{home:t.home,vis:t.vis,hlu:t.hlu,vlu:t.vlu,date:t.date}:null},e=>{let t=R_(e);return{home:`Chicago`,vis:t?og(t.vis).replace(/ \(.*/,``):`Visitor`}},V_);window.engine=H_;function U_(){let e=$.year,t=Xh(e);Q(`#year`).textContent=String(e),Q(`#parkname`).innerHTML=`${Zh(e)}<small>${C_(t.name)} era, ${t.from}–${t.to===2025?`today`:t.to}</small>`}function W_(e){let t=rg(e).map(e=>e.name.replace(`Chicago `,``)).join(` · `),n=eg(e);return`<div class="facts"><span class="chip">About <b>${$h(e).toLocaleString()}</b> seats</span>`+(n?`<span class="chip">${n}</span>`:``)+`<span class="chip">${C_(t)}</span></div>`}var G_=Kh-Gh,K_=e=>(e-Gh)/G_*100,q_=[`#6d5a47`,`#7d6a4c`,`#8a7a52`,`#4f8a63`,`#4d7fa8`,`#6b6fb3`,`#b3565f`];function J_(){Q(`#tl-eras`).innerHTML=Yh.map((e,t)=>`<div class="${e.built?``:`unbuilt`}" style="flex:${e.to-e.from+1};background-color:${q_[t]}" title="${C_(e.name)}: ${C_(e.blurb)}"></div>`).join(``),Q(`#tl-events`).innerHTML=ig.map(e=>`<i style="left:${K_(e.year)}%" title="${e.year}: ${C_(e.title)}"></i>`).join(``)+qh.map(e=>`<i class="key" style="left:${K_(e)}%" title="${e}: checked model"></i>`).join(``),Q(`#tl-labels`).innerHTML=[1920,1940,1960,1980,2e3,2020].map(e=>`<span style="left:${K_(e)}%">${e}</span>`).join(``);let e=Q(`#tl-track`),t=t=>{let n=e.getBoundingClientRect();a1(Gh+(t.clientX-n.left)/n.width*G_)},n=Q(`#timeline`),r=Q(`#tl-bubble`),i=-1,a=e=>{t(e),r.hidden=!1,r.textContent=String($.year),r.style.left=K_($.year)+`%`};n.addEventListener(`pointerdown`,e=>{i=e.pointerId,n.setPointerCapture(e.pointerId),a(e),e.preventDefault()}),n.addEventListener(`pointermove`,e=>{e.pointerId===i&&a(e)});for(let e of[`pointerup`,`pointercancel`])n.addEventListener(e,()=>{i=-1,r.hidden=!0})}function Y_(){Q(`#tl-thumb`).style.left=K_($.year)+`%`}function X_(){document.querySelectorAll(`.tabs button`).forEach(e=>e.classList.toggle(`on`,e.dataset.tab===$.tab));let e=Q(`#panel-body`),t=$.year;if(e.dataset.tab!==$.tab&&(e.scrollTop=0,e.dataset.tab=$.tab),$.tab===`history`){let n=Xh(t);e.innerHTML=`<h2>${Zh(t)}, ${t}</h2>${W_(t)}<p class="lede">${C_(n.blurb)}</p>
      <div class="key"><span><i style="background:var(--ivy)"></i>Construction</span><span><i style="background:var(--gold)"></i>On the field</span><span><i style="background:#8fb7ff"></i>Club</span></div>`+ig.map(e=>`<button class="ev ${e.kind} ${e.year>t?`future`:``} ${e.year===t?`now`:``}" data-year="${e.year}"><i class="y">${e.year}</i><i class="dot"></i><b>${C_(e.title)}</b><span>${C_(e.text)}</span></button>`).join(``);let r=[...e.querySelectorAll(`.ev:not(.future)`)].pop();r&&(e.scrollTop=Math.max(0,r.offsetTop-150))}else if($.tab===`season`){let n=F_.get(t);if(!n){e.innerHTML=`<p>Loading season…</p>`,L_(t).then(()=>$.year===t&&$.tab===`season`&&X_());return}if(!n.games.length){e.innerHTML=`<h2>${t} season</h2><p>No home games are on record at this park for ${t}.</p>`;return}let r=n.home===`CHF`?t===1914?`Chicago Federals`:`Chicago Whales`:`Chicago Cubs`,i=cg[t],a=R_(t),o=n.games.reduce((e,t)=>e+(t.att??0),0),s=n.games.filter(e=>e.att).length,c=n.games.filter(e=>e.dn===`N`).length;e.innerHTML=`<h2>${t} ${r}</h2><p class="lede">${n.games.length} home games at ${Zh(t)}${t===1918?`. The World Series home games were played at Comiskey Park.`:`.`}</p>
      <div class="record"><div><b>${n.record[0]}–${n.record[1]}${n.record[2]?`–`+n.record[2]:``}</b><span>home record</span></div>
      <div><b>${s>n.games.length/2?Math.round(o/s).toLocaleString():`—`}</b><span>average crowd</span></div>
      <div><b>${c}</b><span>night games</span></div></div>`+(i&&a?`<div class="feature"><b>On the field in the model: ${E_(a.date)}</b><p>${C_(i.why)}</p></div>`:a&&t>=1914?`<div class="feature"><b>On the field in the model: ${E_(a.date)}</b><p>The home opener, against ${C_(og(a.vis))}. Click a figure for the name in that day’s starting line-up.</p></div>`:``)+`<h3>Home schedule and results</h3>`+n.games.map(e=>{let n=e.hs>e.vs?`W`:e.hs<e.vs?`L`:`T`,r=Math.max(e.vline.length,e.hline.length,9),i=e=>Array.from({length:r},(t,n)=>`<td>${e[n]??``}</td>`).join(``),o=e=>e.filter(e=>e[0]).map(e=>`<div>${C_(e[0])}<em>${[``,`P`,`C`,`1B`,`2B`,`3B`,`SS`,`LF`,`CF`,`RF`,`DH`][e[1]]??``}</em></div>`).join(``),s=/^[0-9x]*$/.test(e.vline+e.hline);return`<details class="game ${a&&e===a&&t>=1914?`star`:``}"><summary><span class="d">${E_(e.date)}${e.dh?` (`+e.dh+`)`:``}</span><span class="opp">${C_(og(e.vis))}</span><span class="sc">${e.hs}–${e.vs}</span><span class="wl ${n}">${n}</span></summary>
          <div class="gd">${s?`<table><tr><th></th>${Array.from({length:r},(e,t)=>`<th>${t+1}</th>`).join(``)}<th>R</th></tr><tr><td>${C_(og(e.vis))}</td>${i(e.vline)}<td class="tot">${e.vs}</td></tr><tr><td>${C_(og(e.home))}</td>${i(e.hline)}<td class="tot">${e.hs}</td></tr></table>`:``}
          ${e.dow}, ${e.dn===`N`?`night`:`day`} game${e.att?` · ${e.att.toLocaleString()} paid`:``}${e.mins?` · ${Math.floor(e.mins/60)}:${String(e.mins%60).padStart(2,`0`)}`:``}<br>
          ${e.wp&&e.wp!==`(none)`?`W: ${C_(e.wp)} · L: ${C_(e.lp)}${e.sv?` · S: ${C_(e.sv)}`:``}`:``}
          ${e.hlu[0]?.[0]?`<div class="lu"><div><h4>${C_(og(e.vis))}</h4>${o(e.vlu)}</div><div><h4>${C_(og(e.home))}</h4>${o(e.hlu)}</div></div>`:``}</div></details>`}).join(``)}else if($.tab===`photos`){let n=B_(t),r=P_.filter(e=>!n.includes(e)).sort((e,t)=>e.year-t.year),i=e=>`<button class="ph" data-photo="${e.id}"><img loading="lazy" src="${e.thumb}" alt="${C_(e.title)}"><span>${e.yearApprox?`c. `:``}${e.year} · ${C_(e.title)}</span></button>`;e.innerHTML=`<h2>Photographs</h2><p class="lede">${P_.length?`Public-domain and Creative Commons photographs. Gold camera pins in the model mark roughly where each was taken.`:`No photographs have been added yet.`}</p>`+(n.length?`<h3>Around ${t}</h3><div class="grid">${n.sort((e,t)=>e.year-t.year).map(i).join(``)}</div>`:P_.length?`<h3>Around ${t}</h3><p>None within a dozen years of ${t} yet.</p>`:``)+(r.length?`<h3>Other years</h3><div class="grid">${r.map(i).join(``)}</div>`:``)}else e.innerHTML=`<h2>How we know</h2><p class="lede">Every object in the model carries a tier. Turn on <b>How we know</b> in the ⋯ menu to color the model by tier, then tap any object for its source.</p>`+Object.values(Ip).map(e=>`<div class="tier"><i style="background:${e.color}"></i><b>${e.label}</b><span>${C_(e.meaning)}</span></div>`).join(``)+`<h3>The ${t} model</h3><p>${C_(tg(t))}</p><h3>What this model is</h3><p>A code-built reconstruction, not a scan. Plan shapes come from map outlines and published dimensions; heights and surface details are estimated from photographs. It is accurate in layout and proportion, and deliberately plain where the evidence is thin.</p>
      <h3>Sources</h3><div class="src"><ul>
      <li>Plan outlines and neighborhood: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors, ODbL.</li>
      <li>Schedules, results and line-ups: the information used here was obtained free of charge from and is copyrighted by Retrosheet. Interested parties may contact Retrosheet at <a href="https://www.retrosheet.org" target="_blank" rel="noopener">www.retrosheet.org</a>.</li>
      <li>Dates of construction and alterations: Chicago Cubs ballpark history, the City of Chicago landmark designation report, and Wikipedia’s “History of Wrigley Field”.</li>
      <li>Photographs: credited individually; open any photo for its license and source.</li></ul></div>
      <h3>Not affiliated</h3><p>An independent personal project. Not affiliated with or endorsed by the Chicago Cubs or Major League Baseball.</p>`}function Z_(e){let t=Q(`#card`);if(!e){t.hidden=!0;return}if(e.feature===`photo`){Q_(e.photoId);return}let n=Rp[e.feature];if(!n){t.hidden=!0;return}let r=Ip[zp(e.feature,e.year)],i=n.name,a=``;if(e.player){let t=R_(e.year);i=e.player.who||e.player.role,a=`<p><b style="color:var(--ink)">${C_(e.player.role)}</b>${e.player.who?`, ${C_(og(e.player.team))}`:``}${t&&e.player.who?`, starting line-up of ${E_(t.date)}, ${e.year}`:``}</p>`}t.hidden=!1,t.innerHTML=`<button class="x" aria-label="Close">×</button><h4>${C_(i)}</h4>
    <span class="badge"><i style="background:${r.color}"></i>${r.label}</span> <span class="badge">${n.from}–${n.to??`today`}</span>${a}
    <p>${C_(n.note)}</p><p><b style="color:var(--ink)">Source:</b> ${C_(n.source)}</p>`}Q(`#card`).addEventListener(`click`,e=>{e.target.classList.contains(`x`)&&Z_(null)});function Q_(e){let t=P_.find(t=>t.id===e);if(!t)return;let n=Q(`#lightbox`);n.hidden=!1;let r=z_[t.viewpoint];n.innerHTML=`<img src="${t.file}" alt="${C_(t.title)}"><div><button class="x" aria-label="Close">×</button>
    <div class="yr">${t.yearApprox?`c. `:``}${t.year}</div><h4>${C_(t.title)}</h4><p>${C_(t.description)}</p>
    <p>Looking at: ${C_(t.lookingAt)}</p>
    <p class="credit">${C_(t.credit)} · ${t.licenseUrl?`<a href="${C_(t.licenseUrl)}" target="_blank" rel="noopener">${C_(t.license)}</a>`:C_(t.license)} · <a href="${C_(t.sourceUrl)}" target="_blank" rel="noopener">source</a></p>
    ${r?`<button class="act" data-id="${t.id}">Stand where this was taken</button>`:``}</div>`}Q(`#lightbox`).addEventListener(`click`,e=>{let t=e.target;if(t.classList.contains(`act`)){let e=P_.find(e=>e.id===t.dataset.id),n=z_[e.viewpoint];Math.abs(e.year-$.year)>12&&a1(e.year),H_.flyTo(Id(...n.pos),Id(...n.look),!1,e.viewpoint!==`aerial`),s1(``),Q(`#lightbox`).hidden=!0,Q(`#panel`).classList.remove(`open`)}else(t.id===`lightbox`||t.classList.contains(`x`))&&(Q(`#lightbox`).hidden=!0)});var $_=new Map(ig.filter(e=>e.kind===`build`).map(e=>[e.year,e.title]));function e1(e){let t=``;for(let n=Jh;n<=Kh;n++)t+=`<option value="${n}"${n===e?` selected`:``}>${n}${$_.has(n)?` · `+C_($_.get(n)):``}</option>`;return t}function t1(){let e=Q(`#comparebar`),t=Q(`#divider`),n=$.compare!==null;if(Q(`#q-compare`).classList.toggle(`on`,n),document.body.classList.toggle(`cmp`,n),$.compare===null){e.hidden=!0,t.hidden=!0,H_.setCompare(null);return}e.hidden=!1,t.hidden=!1;let r=(e,t,n)=>`<div class="side"><small>${t}</small><button data-${e}="-1" aria-label="${t}: earlier year">&#8249;</button><select data-sel="${e}" aria-label="${t} year">${e1(n)}</select><button data-${e}="1" aria-label="${t}: later year">&#8250;</button></div>`;e.innerHTML=r(`a`,`Left`,D_($.year))+`<button class="swap" data-swap="1" title="Swap sides" aria-label="Swap sides">&#8644;</button>`+r(`b`,`Right`,$.compare)+`<button data-close="1" aria-label="Close comparison">&times;</button>`,t.style.left=H_.split*100+`%`,t.querySelectorAll(`.splitlabel`).forEach(e=>e.remove()),t.insertAdjacentHTML(`beforeend`,`<div class="splitlabel l">${D_($.year)}</div><div class="splitlabel r">${$.compare}</div>`)}async function n1(e){$.compare=e===null?null:Math.max(Jh,M_(e)),$.compare!==null&&(await L_($.compare),H_.setCompare($.compare)),t1(),g1()}function r1(){if($.compare!==null){n1(null);return}let e=D_($.year),t=e>=1960?1938:Kh;t<e?(n1(e),a1(t)):n1(t)}Q(`#comparebar`).addEventListener(`click`,e=>{let t=e.target.closest(`button`)?.dataset;if(t&&$.compare!==null){if(t.a)a1($.year+ +t.a);else if(t.b)n1($.compare+ +t.b);else if(t.swap){let e=D_($.year),t=$.compare;n1(e),a1(t)}else t.close&&n1(null)}}),Q(`#comparebar`).addEventListener(`change`,e=>{let t=e.target;t.dataset.sel===`a`?a1(+t.value):t.dataset.sel===`b`&&n1(+t.value)});{let e=Q(`#divider`);e.addEventListener(`pointerdown`,t=>{e.setPointerCapture(t.pointerId),t.preventDefault()}),e.addEventListener(`pointermove`,t=>{e.hasPointerCapture(t.pointerId)&&(H_.split=Math.max(.05,Math.min(.95,t.clientX/window.innerWidth)),e.style.left=H_.split*100+`%`,H_.requestRender())})}var i1=0;function a1(e){if(e=M_(e),e!==$.year){$.year=e,U_(),Y_(),Z_(null),h1();try{history.replaceState(null,``,`#`+e)}catch{}clearTimeout(i1),i1=window.setTimeout(async()=>{await Promise.all([L_(e),L_(D_(e))]),$.year===e&&(H_.setYear(D_(e)),X_(),$.compare!==null&&t1())},140),$.tab!==`season`&&X_()}}var o1={1938:`plate`,1941:`plate`,1944:`plate`,1952:`plate`,1965:`marquee`,1970:`plate`,1988:`upper`,1989:`upper`,2006:`upper`,2015:`upper`,2017:`aerial`,2018:`aerial`};Q(`#views`).innerHTML=Object.entries(Fp).map(([e,t])=>`<button data-view="${e}">${t.label}</button>`).join(``);function s1(e){$.view=e,document.querySelectorAll(`#views button`).forEach(t=>{let n=t.dataset.view===e;t.classList.toggle(`on`,n),n&&t.scrollIntoView({block:`nearest`,inline:`center`,behavior:`smooth`})})}function c1(e){H_.setView(e),s1(e)}Q(`#views`).addEventListener(`click`,e=>{let t=e.target.dataset.view;t&&c1(t)}),H_.onGo=()=>s1(``),H_.onMode=e=>{Q(`#pad`).hidden=!e};{let e=Q(`#pad`),t=``,n=()=>{t&&H_.hold(t,!1),t=``};e.addEventListener(`pointerdown`,r=>{let i=r.target.dataset.k;if(i){n(),t=i,H_.hold(i,!0);try{e.setPointerCapture(r.pointerId)}catch{}r.preventDefault()}});for(let t of[`pointerup`,`pointercancel`,`lostpointercapture`])e.addEventListener(t,n);e.addEventListener(`contextmenu`,e=>e.preventDefault())}function l1(e){!e&&H_.walking&&c1(`aerial`)}function u1(){let e=Q(`#hint`);e.hidden=!1,e.innerHTML=`<div class="legend">${Object.values(Ip).map(e=>`<span><i style="background:${e.color}"></i>${e.label}</span>`).join(``)}</div>`}Q(`#q-compare`).addEventListener(`click`,r1);var d1=await w_(O_+`data/eras.json`,[]),f1=0;function p1(e){f1=(e+d1.length)%d1.length;let t=d1[f1],n=Q(`#ep-img`);n.src=O_+t.image,n.width=t.width,n.height=t.height,Q(`#ep-wrap`).style.setProperty(`--ar`,String(t.width/t.height)),Q(`#ep-years`).textContent=t.from===t.to?String(t.from):t.from+`–`+t.to,Q(`#ep-label`).textContent=t.label,Q(`#ep-hot`).innerHTML=t.sources.map((e,n)=>`<i data-k="${n}" style="left:${e.rect[0]/t.width*100}%;top:${e.rect[1]/t.height*100}%;width:${e.rect[2]/t.width*100}%;height:${e.rect[3]/t.height*100}%"></i>`).join(``),Q(`#ep-cap`).hidden=!0,Q(`#erapic`).hidden=!1;let r=Q(`#ep-scroll`);requestAnimationFrame(()=>{r.scrollLeft=(r.scrollWidth-r.clientWidth)/2,r.scrollTop=0})}d1.length&&(Q(`#q-photo`).hidden=!1,Q(`#q-photo`).addEventListener(`click`,()=>{let e=d1.findIndex(e=>$.year>=e.from&&$.year<=e.to);p1(e<0?d1.reduce((e,t,n)=>Math.abs(t.from-$.year)<Math.abs(d1[e].from-$.year)?n:e,0):e)}),Q(`#ep-prev`).addEventListener(`click`,()=>p1(f1-1)),Q(`#ep-next`).addEventListener(`click`,()=>p1(f1+1)),Q(`#ep-x`).addEventListener(`click`,()=>{Q(`#erapic`).hidden=!0}),Q(`#ep-hot`).addEventListener(`click`,e=>{let t=e.target.dataset.k,n=Q(`#ep-cap`);if(t===void 0){n.hidden=!0;return}let r=d1[f1].sources[+t];n.hidden=!1,n.innerHTML=`<b>${C_(String(r.title))}</b> · ${C_(String(r.year))}<br><span>${C_(r.credit)} · ${r.sourceUrl?`<a href="${C_(r.sourceUrl)}" target="_blank" rel="noopener">${C_(r.license)}</a>`:C_(r.license)}</span>`}));var m1=()=>{Q(`#menu`).hidden=!0,Q(`#more`).setAttribute(`aria-expanded`,`false`)};Q(`#more`).addEventListener(`click`,()=>{let e=Q(`#menu`);e.hidden=!e.hidden,Q(`#more`).setAttribute(`aria-expanded`,String(!e.hidden))}),Q(`#gl`).addEventListener(`pointerdown`,()=>{m1(),j_()&&Q(`#panel`).classList.remove(`open`)});function h1(){let e=$.year,t=Q(`#gl`).classList;t.remove(`film-a`,`film-b`,`film-c`,`film-d`),$.film&&t.add(e<1936?`film-a`:e<1958?`film-b`:e<1996?`film-c`:`film-d`)}Q(`#t-film`).addEventListener(`click`,()=>{$.film=!$.film,Q(`#t-film`).classList.toggle(`on`,$.film),h1(),m1()}),Q(`#t-accuracy`).addEventListener(`click`,()=>{$.overlay=!$.overlay,H_.setOverlay($.overlay),Q(`#t-accuracy`).classList.toggle(`on`,$.overlay),$.overlay?u1():(Q(`#hint`).hidden=!0,Z_(null)),m1()}),Q(`#t-pins`).addEventListener(`click`,()=>{$.pins=!$.pins,H_.setPins($.pins),Q(`#t-pins`).classList.toggle(`on`,$.pins),m1()}),Q(`#prev`).addEventListener(`click`,()=>a1($.year-1)),Q(`#next`).addEventListener(`click`,()=>a1($.year+1)),window.addEventListener(`keydown`,e=>{e.target.tagName!==`INPUT`&&(e.key===`Escape`&&(Q(`#erapic`).hidden?Q(`#lightbox`).hidden?Q(`#card`).hidden?l1(!1):Z_(null):Q(`#lightbox`).hidden=!0:Q(`#erapic`).hidden=!0),e.key===`ArrowLeft`&&a1($.year-1),e.key===`ArrowRight`&&a1($.year+1))}),document.querySelector(`.tabs`).addEventListener(`click`,e=>{let t=e.target.dataset.tab;if(!t)return;let n=Q(`#panel`);j_()&&n.classList.contains(`open`)&&t===$.tab?n.classList.remove(`open`):($.tab=t,n.classList.add(`open`),X_())}),Q(`#panel-toggle`).addEventListener(`click`,()=>Q(`#panel`).classList.toggle(`open`)),Q(`#panel-body`).addEventListener(`click`,e=>{let t=e.target.closest(`.ev`);if(t){let e=+t.dataset.year;a1(e),j_()&&Q(`#panel`).classList.remove(`open`),o1[e]&&e>=1914&&c1(o1[e])}let n=e.target.closest(`.ph`);n&&Q_(n.dataset.photo)}),H_.onPick=Z_;function g1(){let e=!j_();H_.setPad(e?390:0,e?130:150)}g1(),window.addEventListener(`resize`,g1),J_(),U_(),Y_(),X_(),H_.setYear(D_($.year)),H_.setPins($.pins),Q(`#t-pins`).classList.toggle(`on`,$.pins),s1(`aerial`),A_.get(`v`)&&(H_.setView(A_.get(`v`),!0),s1(A_.get(`v`))),A_.get(`c`)&&n1(+A_.get(`c`)),A_.get(`tab`)&&($.tab=A_.get(`tab`),X_()),A_.get(`acc`)&&Q(`#t-accuracy`).click(),A_.get(`film`)&&Q(`#t-film`).click(),window.addEventListener(`hashchange`,()=>{let e=location.hash.slice(1);/^\d{4}$/.test(e)&&a1(+e)}),requestAnimationFrame(()=>Q(`#loading`).classList.add(`done`));