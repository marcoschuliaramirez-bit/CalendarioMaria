import * as T from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';
import {GOAL, pace, route, clears, claim} from './route.mjs';

export function setup() {
  const $ = id => document.getElementById(id);
  const scene = new T.Scene();
  scene.background = new T.Color(0xffaf92);
  scene.fog = new T.FogExp2(0xffb598,.014);
  const camera = new T.PerspectiveCamera(54, 1, .1, 145);
  const renderer = new T.WebGLRenderer({antialias:devicePixelRatio < 2, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 650 ? 1.4 : 1.75));
  document.body.prepend(renderer.domElement);
  scene.add(new T.HemisphereLight(0xffefe1,0x444972,2.25));
  const sun = new T.DirectionalLight(0xffde9f,2.3);
  sun.position.set(-18,26,10);
  scene.add(sun);
  const materials = new Map(), geometries = new Map();
  function mat(color, metalness=0, glow=0) {
    const id = [color,metalness,glow].join();
    if (!materials.has(id)) materials.set(id,new T.MeshStandardMaterial({color,metalness,roughness:.43,emissive:color,emissiveIntensity:glow}));
    return materials.get(id);
  }
  function part(parent,kind,size,color,x,y,z,metal=0,glow=0) {
    const id = [kind,...size].join();
    if(!geometries.has(id)){
      const Shape = {box:T.BoxGeometry,sphere:T.SphereGeometry,round:T.CapsuleGeometry,cylinder:T.CylinderGeometry,ring:T.TorusGeometry}[kind];
      geometries.set(id,new Shape(...size));
    }
    const mesh = new T.Mesh(geometries.get(id),mat(color,metal,glow));
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  const box=(p,w,h,d,c,x,y,z)=>part(p,'box',[w,h,d],c,x,y,z);
  const ball=(p,r,c,x,y,z)=>part(p,'sphere',[r,12,8],c,x,y,z);
  const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
  let seed=3412;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const road = group(scene);
  const span=36;
  const streetColors=[0x33607c,0x9c5c73,0x68608a,0xe89b71,0x569b94];
  function tile(j) {
    const g=group(road,0,0,-j*span);
    box(g,52,.35,span,0x5d515d,0,-.32,-span/2);
    for(const lane of [-1,0,1]){
      const x=lane*3;
      box(g,2.55,.09,span,0x4a424e,x,-.12,-span/2);
      for(const side of [-.78,.78])box(g,.11,.14,span,0xa9a7af,x+side,.01,-span/2);
    }
    const ties=new T.InstancedMesh(new T.BoxGeometry(2.2,.11,.24),mat(0x754f45),66);
    const m=new T.Matrix4(); let i=0;
    for(let n=0;n<22;n++)for(const lane of [-1,0,1])ties.setMatrixAt(i++,m.makeTranslation(lane*3,-.03,-n*span/22));
    g.add(ties);
    for(const side of [-1,1]){
      box(g,2,.52,span,0x917281,side*6,.04,-span/2);
      box(g,.18,.11,span,0xf7ba77,side*5.15,.33,-span/2);
      for(let k=0;k<3;k++){
        const z=-5-k*12, height=5+rand()*12, x=side*(11+rand()*4), color=streetColors[Math.floor(rand()*streetColors.length)];
        box(g,6,height,9,color,x,height/2,z);
        box(g,6.35,.24,9.3,0x4d435b,x,height,z);
        box(g,5.92,.17,9.15,0xf5a790,x,height*.58,z);
        const windows=new T.InstancedMesh(new T.BoxGeometry(.09,.58,.68),mat(0xffcb85,0,.32),12);
        let q=0;
        for(let floor=1;floor<=4;floor++)for(let col=-1;col<=1;col++)windows.setMatrixAt(q++,m.makeTranslation(x-side*3, height*floor/5,z+col*1.72));
        g.add(windows);
      }
      const x=side*6.15;
      box(g,.13,4.2,.14,0x3e344c,x,2.1,-13);
      box(g,.83,.15,.36,0x4c3a55,x-side*.32,4.13,-13);
      part(g,'box',[.59,.07,.29],0xffdea1,x-side*.34,4.02,-13,0,.8);
      const tree=group(g,side*7.1,0,-27);
      box(tree,.22,1.9,.26,0x65404b,0,.85,0);
      ball(tree,1.08,0x4e9083,0,2.04,0);
      ball(tree,.72,0x73ad8b,.46,2.35,.16);
    }
    return g;
  }
  const tiles=Array.from({length:6},(_,i)=>tile(i));
  for (const z of [250,507,752,GOAL+3]) {
    const station=group(scene,0,0,-z);
    for(const side of [-1,1]){
      box(station,1,6,6,0x5b4769,side*5.1,3,0);
      part(station,'box',[.18,3,.18],0xffc662,side*4.55,3,2.9,0,.7);
    }
    box(station,11,1.3,6,0x554569,0,5.6,0);
    part(station,'box',[9,.14,.12],0xfed48c,0,5.15,3.04,0,.8);
  }
  const runner=group(scene), body=group(runner);
  const rose=0xd23564, blue=0x293d62, skin=0xd59373;
  const torso=part(body,'round',[.37,.52,5,12],rose,0,1.36,0);
  torso.scale.z=.72;
  const hood=ball(body,.31,0xec6b82,0,1.73,.14);hood.scale.set(1,.83,.67);
  const head=ball(body,.255,skin,0,2.02,-.04);head.scale.y=1.1;
  const hair=ball(body,.257,0x39263f,0,2.11,.02);hair.scale.set(1.02,.85,1.08);
  ball(body,.115,0x39263f,0,2.10,.25);
  for(const x of [-.24,.24])ball(body,.069,skin,x,2.02,-.03);
  const bag=part(body,'round',[.24,.27,5,12],0xe8a947,0,1.39,.31);bag.scale.z=.48;
  box(body,.32,.035,.025,0xffd57f,0,1.36,.44);
  const limbs=[-1,1].map(side=>{
    const arm=group(body,side*.37,1.61,0), fore=group(arm,0,-.3,0);
    part(arm,'round',[.105,.18,4,9],rose,0,-.13,0);
    part(fore,'round',[.082,.17,4,9],0xec6b82,0,-.09,0);
    ball(fore,.087,skin,0,-.23,0);
    const leg=group(body,side*.17,1.02,0), shin=group(leg,0,-.44,0);
    part(leg,'round',[.133,.26,4,9],blue,0,-.18,0);
    part(shin,'round',[.105,.25,4,9],blue,0,-.15,0);
    const shoe=ball(shin,.15,0xf6e2c3,0,-.4,-.085);shoe.scale.set(.86,.61,1.5);
    return {arm,fore,leg,shin,side};
  });
  const shadow=ball(scene,.56,0x373247,0,.015,0);shadow.scale.set(1,.045,.58);
  const props=group(scene), gold=0xffc644;
  function object(e) {
    const o=group(props,e.lane*3,0,-e.z);
    if(e.type==='coin'){
      const disk=part(o,'cylinder',[.24,.24,.085,18],gold,0,.75,0,.58,.22);
      disk.rotation.x=Math.PI/2;
      part(o,'ring',[.177,.021,6,16],0xffed91,0,.75,.05,.4,.32);
    }else if(e.type==='jump'||e.type==='slide'){
      const high=e.type==='slide', height=high?1.52:.54;
      for(const x of [-.91,.91])box(o,.15,height+.1,.22,0x55465a,x,height/2,0);
      box(o,2,.31,.23,high?0xffba57:0xe75a65,0,height,0);
      for(const x of [-.7,-.24,.24,.7]){
        const stripe=box(o,.15,.31,.04,0xffe6bc,x,height,.125);stripe.rotation.z=-.37;
      }
    }else{
      const c=e.type==='train'?0x218b90:0x9a5276;
      box(o,2.48,2.73,6,c,0,1.45,-1.7);
      box(o,2.54,.34,6.2,0xddd0c2,0,2.88,-1.7);
      box(o,2.54,.11,6.04,0xffba76,0,1.22,-1.7);
      box(o,1.72,.76,.08,0x283b53,0,2.1,1.34);
      for(const side of [-1,1]){
        part(o,'box',[.32,.19,.09],0xffdb95,side*.85,.81,1.34,0,.9);
        for(let n=0;n<3;n++)box(o,.045,.6,1.05,0x35485d,side*1.25,2.03,-n*1.55);
        for(const z of [-3.6,.57]){const wheel=part(o,'cylinder',[.27,.27,.15,12],0x383342,side*1.02,.24,z);wheel.rotation.z=Math.PI/2;}
      }
    }
    return o;
  }
  const key=group(scene,0,1.75,-GOAL-1);
  part(key,'ring',[.49,.117,10,26],gold,0,.54,0,.69,.27);
  part(key,'round',[.108,1.0,5,12],gold,0,-.22,0,.69,.27);
  for(const y of [-.46,-.72])box(key,.37,.135,.17,gold,.17,y,0);
  const sparks=Array.from({length:46},()=>ball(scene,.025+rand()*.04,0xffdf62,0,0,0));
  const abort=new AbortController();
  const listen=(target,type,fn,opts={})=>target.addEventListener(type,fn,{...opts,signal:abort.signal});
  let state='ready', frame, last=0, time=0, distance=0, lane=0, jump=0, slide=0, hp=3, coins=0, invul=0, finish=0, muted=false, audio, gain, beat=0, nextBeat=0, events=[], cursor=0;
  function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}
  listen(window,'resize',resize);resize();
  function sound(freq,span=.13,type='triangle',delay=0,volume=.12){
    if(!audio||audio.state!=='running')return;
    const at=audio.currentTime+delay, osc=audio.createOscillator(), envelope=audio.createGain();
    osc.type=type;osc.frequency.value=freq;envelope.gain.setValueAtTime(volume,at);envelope.gain.exponentialRampToValueAtTime(.001,at+span);
    osc.connect(envelope).connect(gain);osc.start(at);osc.stop(at+span+.01);
  }
  function start(){
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(Audio&&!audio){audio=new Audio();gain=audio.createGain();gain.gain.value=muted?0:.65;gain.connect(audio.destination);}
      audio?.resume().catch(()=>{});
    }catch{}
    props.clear();events=route();cursor=0;distance=0;lane=0;runner.position.x=0;hp=3;coins=0;jump=slide=invul=finish=beat=nextBeat=0;
    state='running';$('panel').hidden=true;
  }
  function input(action){
    if(state!=='running')return;
    if(action==='left'||action==='right')lane=T.MathUtils.clamp(lane+(action==='left'?-1:1),-1,1);
    else if(action==='up'&&!jump&&!slide){jump=.83;sound(530);}
    else if(action==='down'&&!jump&&!slide){slide=.84;sound(190,.17);}
  }
  const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};
  listen(window,'keydown',e=>{if(keys[e.key]){e.preventDefault();if(!e.repeat)input(keys[e.key]);}});
  let pointer;
  listen(renderer.domElement,'pointerdown',e=>{pointer={id:e.pointerId,x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId);});
  listen(renderer.domElement,'pointermove',e=>{
    if(!pointer||pointer.id!==e.pointerId)return;
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
    pointer=null;input(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down');
  });
  for(const name of ['pointerup','pointercancel'])listen(renderer.domElement,name,()=>pointer=null);
  listen($('mute'),'click',()=>{muted=!muted;$('mute').setAttribute('aria-pressed',String(muted));$('mute').textContent=muted?'♪ ×':'♫';if(gain)gain.gain.value=muted?0:.65;});
  let saveError=false;
  function ending(won){
    state=won?'won':'failed';
    $('title').textContent=won?'¡LLAVE 2/3 OBTENIDA!':'¡Casi, bby!';
    $('message').textContent=won?'Muy bien, bby. Ya estás un paso más cerca de descubrir la gran sorpresa. Solo queda una llave…':'Respira y vuelve a intentarlo. Siempre hay un carril libre.';
    if(won&&saveError)$('message').textContent+=' El navegador no ha permitido guardar la llave.';
    $('start').textContent='Volver a jugar';$('back').hidden=false;$('panel').hidden=false;
  }
  const notes=[261,329,392,523,293,349,440,587,329,392,493,659,293,349,440,523];
  function animate(now){
    const dt=last?Math.min(.045,(now-last)/1000):0;last=now;time+=dt;
    if(state==='running'){
      const before=distance;distance=Math.min(GOAL,distance+pace(distance)*dt);
      jump=Math.max(0,jump-dt);slide=Math.max(0,slide-dt);invul=Math.max(0,invul-dt);
      while(cursor<events.length&&events[cursor].z<distance+104){const e=events[cursor++];e.mesh=object(e);}
      if(time>=nextBeat){sound(notes[beat%notes.length],.18,'triangle',0,.055);if(beat%4===0)sound(notes[beat%notes.length]/2,.23,'sine',0,.085);nextBeat=time+.24;beat++;}
      const height=jump?Math.sin(Math.PI*jump/.83)*1.62:0;
      for(let i=cursor-1;i>=0&&events[i].z>=distance-10;i--){
        const e=events[i];if(!e.mesh)continue;
        if(e.type==='coin')e.mesh.rotation.y=time*6+i;
        if(e.checked||e.z>distance||e.z<=before)continue;e.checked=true;
        if(Math.abs(runner.position.x-e.lane*3)>1.02)continue;
        if(e.type==='coin'){coins++;e.mesh.visible=false;sound(880,.1);continue;}
        if(!invul&&!clears(e.type,height,slide>0)){hp--;invul=1.0;sound(87,.35,'sawtooth');if(!hp){ending(false);break;}}
      }
      for(const e of events)if(e.mesh&&e.z<distance-10){props.remove(e.mesh);e.mesh=null;}
      if(hp&&distance>=GOAL){
        state='celebrate';finish=0;
        try{saveError=!claim(localStorage,distance);}catch{saveError=true;}
        [392,523,659,784,1046,784,1046].forEach((n,i)=>sound(n,.42,'triangle',i*.135,.15));
      }
    }
    if(state==='celebrate'){finish+=dt;if(finish>2.65)ending(true);}
    for(const [i,tile] of tiles.entries()){const base=Math.max(0,Math.floor(distance/span)-1);tile.position.z=-(base+(i-base%tiles.length+tiles.length)%tiles.length)*span;}
    const rolling=state==='running';
    const targetX=lane*3;
    runner.position.x=T.MathUtils.lerp(runner.position.x,targetX,1-Math.exp(-15*dt));
    runner.position.z=-distance;
    runner.position.y=jump?Math.sin(Math.PI*jump/.83)*1.62:0;
    runner.visible=!invul||Math.floor(time*15)%2===0;
    const step=time*(12+distance*.006);
    body.scale.y=T.MathUtils.lerp(body.scale.y,slide?.50:1,1-Math.exp(-18*dt));
    body.rotation.x=slide?-.46:.11;
    body.rotation.z=(runner.position.x-targetX)*.12;
    body.position.y=rolling&&!jump&&!slide?Math.abs(Math.sin(step))*.095:0;
    for(const {arm,fore,leg,shin,side} of limbs){
      const swing=rolling?Math.sin(step)*side:0;
      arm.rotation.x=swing*.82;fore.rotation.x=-.8;leg.rotation.x=jump?-0.7:swing*.91;shin.rotation.x=jump?1.14:Math.max(0,-swing)*1.05;
    }
    shadow.position.set(runner.position.x,.018,-distance);
    key.rotation.y=time*1.7;key.position.y=1.82+Math.sin(time*2.7)*.18;
    const win=state==='celebrate'||state==='won', zoom=Math.min(1,finish/2);
    for(const [i,s] of sparks.entries()){
      const a=i*2.399+time*.55,r=win?.6+finish*(.45+i%5*.11):.68+(i%6)*.16;
      s.position.set(Math.cos(a)*r,key.position.y+Math.sin(i*1.87+time*2)*r,key.position.z+Math.sin(a)*r);
    }
    camera.position.set(runner.position.x*.42*(1-zoom),3.7-zoom*.7,-distance+6.6-zoom*3.4);
    camera.lookAt(runner.position.x*.30*(1-zoom),1.26+zoom*.52,-distance-8+zoom*7);
    document.querySelector('progress').value=distance/GOAL;
    $('score').textContent=coins+' monedas · '+hp+' vidas';
    renderer.render(scene,camera);
    frame=requestAnimationFrame(animate);
  }
  $('start').textContent='Empezar';$('start').disabled=false;
  listen($('start'),'click',start);
  listen(document,'visibilitychange',()=>{last=0;if(document.hidden)audio?.suspend().catch(()=>{});else if(state==='running')audio?.resume().catch(()=>{});});
  listen(window,'pagehide',()=>{
    cancelAnimationFrame(frame);abort.abort();audio?.close().catch(()=>{});
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
    scene.traverse(o=>{if(o.isInstancedMesh){o.geometry.dispose();o.dispose();}});
    renderer.dispose();
  });
  frame=requestAnimationFrame(animate);
}
