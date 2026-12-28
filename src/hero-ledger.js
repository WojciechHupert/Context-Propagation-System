import {
  WebGLRenderer, Scene, PerspectiveCamera, Vector3, Color,
  Group, BufferGeometry, Line, LineBasicMaterial, LineDashedMaterial,
  PlaneGeometry, BoxGeometry, Mesh, MeshBasicMaterial, DoubleSide,
  CanvasTexture, SpriteMaterial, Sprite, QuadraticBezierCurve3, SphereGeometry, SRGBColorSpace,
} from 'three';
import data from './hero-ledger-data.json';

// The Studio ledger's layout uses time × character lane × semantic depth.
// Preserve its visual grammar here: square symbols, restrained colour states,
// curved directional communication links and gentle pulses. This is a reduced,
// read-only excerpt of recorded events; no live CPS process or authored story.
const PALETTE = {background:'#121211', speech:'#3a9a6c', report:'#d08134', ear:'#4a8cc2', brain:'#8a73b8', rule:'#2e2e2b', ink:'#e6e4de'};
const SYMBOLS = {
  mouth:'M2 12 Q6 5 10 8 Q12 10 14 8 Q18 5 22 12 Q17 19 12 19 Q7 19 2 12 Z M2 12 Q8 14 12 12 Q16 10 22 12',
  ear:'M6 9 A7 7 0 0 1 20 9 C20 15 15 15 13 19 C11 23 7 21 7 18 M10 10 A3 3 0 0 1 16 10 C16 13 12 13 11 16',
  brain:'M12 5 C10 2 6 3 6 6 C3 6 2 9 4 11 C2 14 4 17 7 17 C7 20 10 21 12 18 C14 21 17 20 17 17 C20 17 22 14 20 11 C22 9 20 6 18 6 C18 3 14 2 12 5 Z M12 5 V18 M6 6 C9 6 9 8 8 10 M4 11 C7 10 9 12 8 15 M7 17 C10 17 10 15 10 14 M18 6 C15 6 15 8 16 10 M20 11 C17 10 15 12 16 15 M17 17 C14 17 14 15 14 14',
  decision:'M5 12 L10 17 L20 6',
  eye:'M2 12 Q6 5 12 5 Q18 5 22 12 Q18 19 12 19 Q6 19 2 12 Z M15 12 A3 3 0 1 1 9 12 A3 3 0 1 1 15 12',
};
const Z={speech:0, consequences:-4.7, overheard:6.4};
const x=i=>-15.5+i*4.25;
const y=lane=>7.5-lane*3.0;

export function makeHeroLedger(host) {
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let renderer;
  try { renderer=new WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'}); }
  catch { return; }
  renderer.setClearColor(0x121211,0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.domElement.setAttribute('aria-hidden','true');
  renderer.domElement.className='cps-ledger-canvas';
  host.append(renderer.domElement);
  const scene=new Scene(), camera=new PerspectiveCamera(38,1,.1,180);
  const group=new Group();scene.add(group);
  const textures=new Map(), disposables=[];
  const keep=obj=>{disposables.push(obj);return obj;};
  const spriteTexture=(symbol,color)=>{
    const key=symbol+color;if(textures.has(key))return textures.get(key);
    const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');
    g.fillStyle='#18201e';g.fillRect(22,22,116,116);
    g.strokeStyle=color;g.lineWidth=7;g.strokeRect(22,22,116,116);
    g.save();g.translate(44,44);g.scale(3,3);g.strokeStyle=PALETTE.ink;g.lineWidth=1.65;g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(SYMBOLS[symbol]));g.restore();
    const tex=keep(new CanvasTexture(c));tex.colorSpace=SRGBColorSpace;textures.set(key,tex);return tex;
  };
  const mkline=(a,b,color,opacity)=>{
    const mat=keep(new LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}));
    const geo=keep(new BufferGeometry().setFromPoints([a,b]));const line=new Line(geo,mat);group.add(line);
  };
  // Actor lanes and three semantic rails, exactly the orientation used by the Studio.
  for(let lane=0;lane<data.lanes;lane++)mkline(new Vector3(-19,y(lane),0),new Vector3(20,y(lane),0),PALETTE.rule,.77);
  for(const band of [
    {z:Z.consequences,col:PALETTE.report,depth:4.2},{z:Z.speech,col:'#77746e',depth:5.7},{z:Z.overheard,col:PALETTE.ear,depth:4.2}
  ]){
    const floor=new Mesh(keep(new PlaneGeometry(39,band.depth)),keep(new MeshBasicMaterial({color:band.col,transparent:true,opacity:.065,side:DoubleSide,depthWrite:false})));
    floor.rotation.x=-Math.PI*.5;floor.position.set(0,-11,band.z);group.add(floor);
    mkline(new Vector3(-19,-11,band.z),new Vector3(20,-11,band.z),band.col,.45);
  }
  for(let i=0;i<9;i++)mkline(new Vector3(x(i),-11,-7),new Vector3(x(i),-11,9),'#69665f',.19);
  const node=(pos,symbol,color,volume=false)=>{
    if(volume){const box=new Mesh(keep(new BoxGeometry(2.2,2.2,1.3)),keep(new MeshBasicMaterial({color,transparent:true,opacity:.055,depthWrite:false})));box.position.copy(pos);group.add(box);}
    const card=new Sprite(keep(new SpriteMaterial({map:spriteTexture(symbol,color),transparent:true,depthWrite:false})));
    card.position.copy(pos);card.scale.set(2.12,2.12,1);group.add(card);return card;
  };
  const pulses=[];
  const pointGeo=keep(new SphereGeometry(.105,7,5));
  const edge=(from,to,kind)=>{
    const mid=from.clone().lerp(to,.5);
    mid.z+=kind==='overheard'?2.1:-1.6;
    if(Math.abs(from.y-to.y)<.2)mid.y+=.8;
    const curve=new QuadraticBezierCurve3(from,mid,to), dash=kind==='overheard';
    const color=dash?PALETTE.ear:kind==='private-thought'?PALETTE.brain:'#b0aea7';
    const mat=keep(dash?new LineDashedMaterial({color,dashSize:.28,gapSize:.2,transparent:true,opacity:.63,depthWrite:false}):new LineBasicMaterial({color,transparent:true,opacity:.58,depthWrite:false}));
    const line=new Line(keep(new BufferGeometry().setFromPoints(curve.getPoints(32))),mat);if(dash)line.computeLineDistances();group.add(line);
    const bead=new Mesh(pointGeo,keep(new MeshBasicMaterial({color:dash?PALETTE.ear:kind==='private-thought'?PALETTE.brain:kind==='consequence'?PALETTE.report:PALETTE.speech})));group.add(bead);
    pulses.push({curve,bead,speed:dash?.11:.16,phase:(pulses.length*.371)%1});
  };
  let reportSource=null;
  const speechPositions=new Map();
  data.events.forEach((event,i)=>{
    const from=new Vector3(x(i),y(event.speaker),Z.speech);
    const to=new Vector3(x(i)+.55,y(event.recipient),Z.speech);
    const color=event.player?PALETTE.report:PALETTE.speech;
    node(from,'mouth',color,true);node(to,'mouth',PALETTE.speech);
    speechPositions.set(event.seconds,from);
    edge(from,to,'addressed');
    if(event.privateThoughtRetained){
      // Same accepted reply record contains this owner-private thought disposition.
      const thought=new Vector3(x(i)-1.65,y(event.speaker)+4.8,Z.consequences-1.6);
      node(thought,'brain',PALETTE.brain,true);edge(thought,from,'private-thought');
    }
    for(let j=0;j<event.overheard.length;j++){const h=new Vector3(x(i)+.4+j*.27,y(event.overheard[j]),Z.overheard);node(h,'ear',PALETTE.ear,true);edge(from,h,'overheard');}
    if(event.seconds===data.settlement.sourceSeconds)reportSource=from;
  });
  for(const link of data.conversationLinks)edge(speechPositions.get(link.from),speechPositions.get(link.to),'addressed');
  const result=new Vector3(x(0)+1.55,y(data.settlement.lane),Z.consequences);
  node(result,'decision',PALETTE.speech,true);
  if(reportSource)edge(reportSource,result,'consequence');
  node(new Vector3(x(8),y(data.reflection.lane),Z.consequences),'eye',PALETTE.speech,true);
  let frame=0, visible=true, paused=reduced.matches, last=0,start=performance.now();
  function draw(now,still=false){
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    const t=still?0:(now-start)/1000;
    camera.aspect=w/h;
    // A slowly drifting view emphasizes depth without moving the text or scrolling.
    const small=w<600, drift=still?0:Math.sin(t*.16);
    camera.position.set(15+drift*3.4,12+Math.cos(t*.16)*1.2,small?49:43);
    camera.lookAt(1,-1.7,0);camera.updateProjectionMatrix();
    for(const p of pulses){
      const u=still?.52:(t*p.speed+p.phase)%1;
      p.bead.position.copy(p.curve.getPoint(u*.94));
      p.bead.scale.setScalar(still?.8:Math.max(.05,Math.min(1,u/.14,(1-u)/.16))*(1+.18*Math.sin(u*Math.PI*3)));
    }
    renderer.render(scene,camera);
  }
  function resize(){if(host.clientWidth&&host.clientHeight){renderer.setSize(host.clientWidth,host.clientHeight,false);draw(performance.now(),paused);}}
  const ro=new ResizeObserver(resize);ro.observe(host);resize();
  function loop(now){if(now-last>32){draw(now);last=now;}if(visible&&!paused&&!document.hidden)frame=requestAnimationFrame(loop);else frame=0;}
  function sync(){
    host.setAttribute('aria-label', paused ? 'Play Ledger animation' : 'Pause Ledger animation');host.setAttribute('aria-pressed',String(paused));
    if(visible&&!paused&&!document.hidden&&!frame)frame=requestAnimationFrame(loop);
    if((paused||!visible||document.hidden)&&frame){cancelAnimationFrame(frame);frame=0;}
    if(paused)draw(performance.now(),true);
  }
  const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();});io.observe(host);
  // The graphic itself remains an accessible pause/play control without visual chrome.
  host.setAttribute('role','button');host.tabIndex=0;
  const toggleMotion=()=>{paused=!paused;sync();};
  host.addEventListener('click',toggleMotion);
  host.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleMotion();}});
  reduced.addEventListener('change',()=>{paused=reduced.matches;sync();});
  document.addEventListener('visibilitychange',sync);
  renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();paused=true;sync();host.classList.remove('has-ledger-canvas');host.removeAttribute('role');host.removeAttribute('tabindex');host.removeAttribute('aria-pressed');host.removeAttribute('aria-label');});
  host.classList.add('has-ledger-canvas');sync();
}
