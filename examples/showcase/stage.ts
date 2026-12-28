import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const tau = Math.PI * 2;
const {sin,cos} = Math;
function generator(seed: number) {
  return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
}

function painting(size: number, draw: (ctx: CanvasRenderingContext2D)=>void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d')!;
  c.translate(size/2,size/2);
  draw(c);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// Carve the dial into individual radial flagstones. Fixed seed keeps the material
// independent of particle randomness and reproducible across capture sessions.
function sundial() {
  const rng = generator(307);
  return painting(2048,c=>{
    c.fillStyle='#111322';
    c.fillRect(-1024,-1024,2048,2048);
    const brass='#bb8752', gilt='#ffdb86';
    const ring=(r:number,w:number,col:string)=>{
      c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke();
    };
    const diamond=(x:number,y:number,w:number,h:number,col:string)=>{
      c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w,y);c.lineTo(x,y+h);c.lineTo(x-w,y);c.closePath();
      c.fillStyle=col;c.fill();
    };
    const bands=[1,225,285,488,680,736,875,980,1024];
    for(let b=1;b<bands.length;b++){
      const n=[0,8,16,16,24,32,32,40,48][b];
      c.rotate(Math.PI/n);
      const inner=bands[b-1],outer=bands[b];
      for(let j=0;j<n;j++){
        c.rotate(tau/n);
        c.beginPath();c.arc(0,0,outer,0,tau/n);c.arc(0,0,inner,tau/n,0,true);c.closePath();
        c.fillStyle='hsl('+(228+rng()*12)+' 24% '+([0,24,17,26,28,17,27,19,30][b]+rng()*6)+'%)';
        c.fill();c.strokeStyle='#151830';c.lineWidth=5;c.stroke();
        c.beginPath();c.arc(0,0,outer-4,0,tau/n);c.strokeStyle='#9293aa80';c.lineWidth=3;c.stroke();
      }
    }
    for(let i=0;i<72000;i++){
      c.fillStyle=rng()>.5?'#e1d7ff13':'#080a201c';
      c.fillRect(rng()*2048-1024,rng()*2048-1024,2+rng()*7,1+rng()*3);
    }
    for(const r of [69,210,229,277,293,468,681,696,725,742,872,889,960,980,1015])ring(r,4,brass);
    for(const r of [225,284,687,735,878,975])ring(r,2,gilt);
    for(let i=0;i<96;i++){
      c.rotate(tau/96);
      diamond(0,925,i%4?4:14,i%4?12:33,i%4?brass:gilt);
      if(i%4===0){
        diamond(0,790,22,82,brass);diamond(0,790,15,62,'#242842');diamond(0,766,7,23,gilt);
      }
      if(i%12===0){
        const r=i%24===0?452:322;
        diamond(0,r/2,41,r/2,brass);diamond(0,r/2,32,r/2-19,'#262848');
        diamond(0,r/2,8,r/2-42,gilt);
      }
    }
    ring(67,9,gilt);diamond(0,0,18,55,gilt);diamond(0,0,55,18,gilt);
  });
}

export function buildStage(scene:T.Scene) {
  const rng=generator(710);
  const batches=new Map<string,T.BufferGeometry[]>();
  function stone(geom:T.BufferGeometry,color:string,x:number,y:number,z:number,rot=0,tilt=0) {
    geom.rotateZ(tilt).rotateY(rot).translate(x,y,z);
    if(!batches.has(color)) batches.set(color,[]);
    batches.get(color)!.push(geom.index?geom.toNonIndexed():geom);
  }
  function tier(x:number,z:number,y:number,top:number,bottom:number,h:number,col:string,n=8){
    stone(new T.CylinderGeometry(top,bottom,h,n),col,x,y,z,Math.PI/n);
  }
  const basalt='#292741',rim='#57516a',gold='#c78741',light='#ffe59e';
  const floor = new T.Mesh(new T.CircleGeometry(5.15,128),
    new T.MeshStandardMaterial({map:sundial(),roughness:.65,metalness:.16}));
  floor.rotation.x=-Math.PI/2;
  floor.receiveShadow=true;
  scene.add(floor);
  tier(0,0,-.17,5.16,5.08,.32,basalt,96);
  tier(0,0,-.29,5.13,5.13,.06,gold,96);
  tier(0,0,-.55,5.04,4.78,.5,rim,96);
  const halo=painting(128,c=>{
    const radial=c.createRadialGradient(0,0,0,0,0,64);
    for(const [p,a] of [[0,1],[.14,.66],[.4,.24],[1,0]]) radial.addColorStop(p,'rgba(255,255,255,'+a+')');
    c.fillStyle=radial;c.fillRect(-64,-64,128,128);
  });
  function glow(x:number,y:number,z:number,color:string,size:number,strength:number) {
    const s=new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,opacity:strength,
      blending:T.AdditiveBlending,depthWrite:false}));
    s.position.set(x,y,z);s.scale.setScalar(size); scene.add(s);return s;
  }
  function puddle(x:number,z:number,color:string,w:number,d:number,a:number,shadow=false) {
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:halo,color,transparent:true,
      opacity:a,depthWrite:false,blending:shadow?T.NormalBlending:T.AdditiveBlending}));
    mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.012,z);scene.add(mesh);return mesh;
  }
  const contactPools: ReturnType<typeof puddle>[][] = [];
  const sentinels: T.Group[] = [];
  const posts:T.Vector3[]=[];
  const torches:T.PointLight[]=[];
  const flares:T.Sprite[]=[];
  for(const side of [-1,1]){
    const x=side*3.85,z=-2.15;
    posts.push(new T.Vector3(x,1.39,z));
    tier(x,z,.1,.38,.49,.2,rim);
    tier(x,z,.29,.26,.34,.18,gold);
    tier(x,z,.76,.19,.28,.8,basalt);
    tier(x,z,1.1,.29,.22,.11,gold);
    tier(x,z,1.26,.48,.21,.23,basalt);
    tier(x,z,1.37,.49,.47,.06,gold);
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      stone(new T.OctahedronGeometry(1).scale(.062,.21,.062),gold,x+.43*cos(a),1.39,z+.43*sin(a));
    }
    const l=new T.PointLight('#ff7824',12,5,1.6);l.position.set(x,1.8,z);scene.add(l);torches.push(l);
    flares.push(glow(x,1.72,z,'#ff7025',2.4,.66));
    contactPools.push([
      puddle(side*2.4,0,'#000007',2.35,1.5,1,true),
      puddle(side*2.4,0,'#000007',1.22,.84,1,true),
      puddle(side*2.4,0,side<0?'#29dcec':'#ff4521',1.9,1.9,.27),
    ]);
    // Outer sentinels, broken into alternating bands and floating capstones.
    for(let i=0;i<4;i++){
      const xx=side*[5.95,3.8,2.25,8.4][i], zz=[-4.9,-7.2,-8.6,-5.7][i];
      const h=[4.46,2.42,1.12,6.1][i],w=[.66,.44,.28,1.02][i];
      tier(xx,zz,h/2-2,w*.82,w,h+4,basalt,6);
      tier(xx,zz,h-.31,w*.95,w*.99,.15,gold,6);
      tier(xx,zz,h-.105,w*1.14,w,.24,rim,6);
      tier(xx,zz,h+.04,w*1.11,w*1.11,.07,gold,6);
      tier(xx,zz,h+.16,w*.79,w,.16,basalt,6);
      for(const d of [-1,1]){
        stone(new T.BoxGeometry(.04,h+1,.05),gold,xx+d*w*.43,h/2-.88,zz+w*.78);
      }
      const sentinel=new T.Group();
      sentinel.position.set(xx,h+w*1.25+.25,zz);
      sentinel.userData.baseHeight=sentinel.position.y;
      const gem=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({
        color:'#57eaff',emissive:'#116287',flatShading:true
      }));
      gem.scale.set(w*.36,w*.93,w*.36);
      const glint=glow(0,0,.16,'#42ceff',w*3,.73);
      sentinel.add(gem,glint);
      sentinels.push(sentinel);
      scene.add(sentinel);
    }
    // Crystals at the edges of the platform frame the fighters.
    for(let j=0;j<20;j++){
      const a=.12+rng()*.66;
      const r=4.48+rng()*.55,xx=side*r*cos(a),zz=r*sin(a);
      const h=.12+rng()**2*.72, w=.065+rng()*.115;
      const gem=new T.CylinderGeometry(w*.73,w,h,5);
      const tilt=(rng()-.48)*.96;
      const col=['#6556ba','#584b9b','#2d969f','#388bad'][j%4];
      stone(gem,col,xx,h*.38,zz,0,tilt);
      stone(new T.ConeGeometry(w*.73,h*.42,5),'#84dafa',xx-h*.69*sin(tilt),h*(.38+.69*cos(tilt)),zz,0,tilt);
    }
    for(let j=0;j<26;j++){
      const xx=side*(4.4+rng()*7),zz=-3-rng()*10, y=-2+rng()*4;
      const r=.075+rng()**3*.76;
      stone(new T.DodecahedronGeometry(r).scale(1,1.4,1),rim,xx,y,zz,r,xx);
    }
  }
  for(const [color,geos] of batches){
    const material=new T.MeshStandardMaterial({color,flatShading:true,roughness:.64,
      metalness:color===gold?.42:.04,emissive:'#000000'});
    scene.add(new T.Mesh(mergeGeometries(geos),material));
    geos.forEach(g=>g.dispose());
  }
  scene.add(new T.HemisphereLight('#ffe3f2','#7068ba',1.14));
  const sun=new T.DirectionalLight('#fff0bc',1.74);
  sun.position.set(-3,6,3);scene.add(sun);
  const moon=new T.DirectionalLight('#83cdff',2.6);
  moon.position.set(1,3,-6);
  moon.castShadow=true;
  moon.shadow.mapSize.set(1024,1024);
  moon.shadow.normalBias=.018;
  moon.shadow.bias=-.0003;
  moon.shadow.radius=3;
  scene.add(moon);
  // Local additive light follows the default orb's arc and casts a pool on the floor.
  const trail = glow(0,0,0,'#ff630d',1.45,0);
  const reflected = puddle(0,0,'#ff7621',3,2.4,0);
  const core = glow(2.4,.91,.52,'#ff3a09',.94,.48);
  const moonGlow = glow(-2.39,1.34,.4,'#19ceff',.72,.25);
  let flight = Infinity;
  const start = new T.Vector3(), end = new T.Vector3();
  const flash=new T.PointLight(light,0,4);scene.add(flash);
  const motes=new Float32Array(155*3);
  for(let i=0;i<motes.length;i+=3){
    motes[i]=(rng()-.5)*12;motes[i+1]=rng()*5;motes[i+2]=rng()*7-5;
  }
  const geo=new T.BufferGeometry();
  const pos=new T.BufferAttribute(motes.slice(),3);
  geo.setAttribute('position',pos);
  const dust=new T.Points(geo,new T.PointsMaterial({color:'#ffdf9a',size:.054,map:halo,transparent:true,opacity:.93,depthWrite:false,blending:T.AdditiveBlending}));
  scene.add(dust);
  return {posts,
    alignActors(left:number,right:number){
      contactPools[0]!.forEach(pool=>pool.position.x=left);
      contactPools[1]!.forEach(pool=>pool.position.x=right);
      moonGlow.position.x=left+.01;
      core.position.x=right;
    },
    // The paired flight example has two mages and no glowing enemy core.
    // Soften ground contact as they rise without moving the shadows off the floor.
    liftActors(height:number){
      core.visible=moonGlow.visible=false;
      const fade=1/(1+height*1.7);
      for(const pool of contactPools){
        pool[0]!.scale.setScalar(1+height*.32);
        pool[0]!.material.opacity=fade;
        pool[1]!.material.opacity=fade*fade;
        pool[2]!.material.opacity=0;
      }
    },
    castOrb(ice:boolean, from:number[], to:number[]){
      flight=0;
      start.fromArray(from);end.fromArray(to);
      const color=ice?'#2aaeff':'#ff660a';
      trail.material.color.set(color);reflected.material.color.set(color);
    },
    flash(x:number,c:string,power:number){
      flash.position.set(x,.97,.45); flash.color.set(c);flash.intensity=power;
    },
    update(t:number,dt:number,lit:boolean){
      sentinels.forEach((s,i)=>{
        s.position.y=s.userData.baseHeight+.066*sin(t*1.65+i);
        s.rotation.y=t*.7+i;
      });
      flight+=dt;
      const travel=T.MathUtils.clamp((flight-.3)/.8,0,1);
      const strength=flight<1.1?Math.min(1,flight*6):Math.exp(-9*(flight-1.1));
      trail.position.lerpVectors(start,end,travel);
      trail.position.y+=1.6*travel*(1-travel);
      trail.position.z+=.18;
      trail.material.opacity=.75*strength;
      reflected.position.x=trail.position.x;
      reflected.material.opacity=.54*strength;
      core.material.opacity=.42+.1*sin(4*t);
      moonGlow.material.opacity=.25+.06*sin(3*t);
      flash.intensity*=Math.exp(-dt*6);
      torches.forEach((l,i)=>{
        const v=lit?1+.11*sin(13*t+i)+.065*sin(t*24+i):0;
        l.intensity=v*12;flares[i].material.opacity=v*.66;
      });
      for(let j=0;j<pos.count;j++) {
        const i=j*3;
        pos.setXYZ(j,motes[i]+.23*sin(t*.71+j), (motes[i+1]+t*(.09+.02*(j%7)))%5,motes[i+2]);
      }
      pos.needsUpdate=true;
    }
  };
}
