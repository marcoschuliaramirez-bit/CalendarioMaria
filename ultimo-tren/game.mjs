import * as T from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

import { DURATION, landscape } from './journey.mjs?v=azul-hielo-2';

export const finishRow=48;
export const step=1.6;
export const trafficRows=[1,2,4,5,7,9,10,12,13,15,16,19,20,22,23,25,27,28,30,31,33,36,37,39,41,42,45,46];
export const trainRows=[7,12,16,20,25,30,33,39,45];
export const wrap=(v,min,max)=>min+((v-min)%(max-min)+(max-min))%(max-min);
export function setup({calendarUrl, storageKey}){
  const $=id=>document.getElementById(id);
  const scene=new T.Scene();
  scene.background=new T.Color(0xbadff6);
  scene.fog=new T.Fog(0xbadff6,25,60);
  const camera=new T.PerspectiveCamera(39,1,.1,85);
  const renderer=new T.WebGLRenderer({antialias:devicePixelRatio<2});
  renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));
  document.body.prepend(renderer.domElement);
  scene.add(new T.HemisphereLight(0xf1dfc0,0x646088,2.4));
  const sun=new T.DirectionalLight(0xd5ac70,2.1);
  sun.position.set(-5,12,4);scene.add(sun);
  const materials=new Map();
  function mesh(parent,geometry,color,x,y,z){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.65}));
    const m=new T.Mesh(geometry,materials.get(color));m.position.set(x,y,z);parent.add(m);return m;
  }
  const box=(p,w,h,d,c,x,y,z)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z);
  const round=(p,r,c,x,y,z)=>mesh(p,new T.SphereGeometry(r,12,8),c,x,y,z);
  const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
  const gold=0xd5ac70, rose=0x995554, blue=0x142137, peach=0xf1dfc0;
  const badgeCanvas = document.createElement('canvas');
  badgeCanvas.width = badgeCanvas.height = 64;
  const badgeInk = badgeCanvas.getContext('2d');
  badgeInk.fillStyle = '#eceef2';
  badgeInk.beginPath(); badgeInk.arc(32,32,29,0,Math.PI*2); badgeInk.fill();
  badgeInk.fillStyle = '#29364a';
  badgeInk.beginPath(); badgeInk.arc(32,32,24,0,Math.PI*2); badgeInk.fill();
  badgeInk.fillStyle = '#fff';
  badgeInk.font = 'bold 25px sans-serif'; badgeInk.textAlign = 'center';
  badgeInk.fillText('V',32,29); badgeInk.fillText('W',32,47);
  const badgeMap = new T.CanvasTexture(badgeCanvas);
  badgeMap.colorSpace = T.SRGBColorSpace;
  const badgeMaterial = new T.MeshBasicMaterial({map:badgeMap,transparent:true});
  const badgeGeometry = new T.PlaneGeometry(.14,.14);
  function hatchback(car, direction, shade) {
    const red = [0xbe2838,0xda3444,0xa52232][shade%3];
    box(car,1.84,.42,.96,red,0,.40,0);
    box(car,1.82,.14,.97,0x76212b,0,.24,0);
    const cabin = new T.Shape();
    cabin.moveTo(-.70,.57); cabin.lineTo(-.51,.94);
    cabin.lineTo(.22,.94); cabin.lineTo(.56,.57); cabin.closePath();
    const geometry = new T.ExtrudeGeometry(cabin,{depth:.75,bevelEnabled:false});
    geometry.translate(0,0,-.375);
    mesh(car,geometry,0x263e57,0,0,0);
    box(car,.76,.045,.79,red,-.14,.951,0);
    for(const side of [-1,1]){
      box(car,.045,.28,.044,red,-.13,.77,side*.389);
      box(car,1.56,.045,.036,0xe37277,0,.59,side*.49);
      box(car,.11,.11,.14,red,.39,.69,side*.45);
      box(car,.045,.105,.18,0xffefd0,.92,.50,side*.33);
      box(car,.045,.115,.20,0xff5264,-.92,.49,side*.33);
      for(const axle of [-.57,.57]){
        const tire=round(car,.16,0x22242d,axle,.18,side*.447); tire.scale.z=.48;
        const hub=round(car,.071,0xadb4bc,axle,.18,side*.514); hub.scale.z=.18;
      }
    }
    for(const end of [-1,1]){
      box(car,.025,.095,.46,0x242631,end*.934,.37,0);
      const badge=new T.Mesh(badgeGeometry,badgeMaterial);
      badge.position.set(end*.955,.54,0);badge.rotation.y=end*Math.PI/2;car.add(badge);
    }
    car.rotation.y=direction<0?Math.PI:0;
  }
  const traffic=[];
  for(let row=-2;row<=finishRow+8;row++){
    const z=-row*step, live=trafficRows.includes(row), rail=trainRows.includes(row);
    box(scene,17,.21,step+.01,live?rail?0x789ebc:0x65819e:row>=finishRow?0xa7cce7:0xcceafa,0,-.13,z);
    if(live){
      if(rail){
        for(const shift of [-.42,.42])box(scene,17,.07,.07,0xe4f6ff,0,.03,z+shift);
        for(let x=-8;x<=8;x+=.55)box(scene,.13,.06,1.12,0x436d91,x,0,z);
      }else for(let x=-8;x<=8;x+=1.2)box(scene,.53,.013,.049,0xe2f5ff,x,-.016,z+.72);
      const dir=row%2?1:-1, speed=(rail?4.7:2.1)+row*.06;
      for(let n=0;n<(rail?2:3);n++){
        const car=group(scene,0,0,z), len=rail?4.35:1.84;
        if (rail) {
          const hue=[0x88c8f2,0xd3efff,0x437cae,0x9bd5f7][(n+row)%4];
          box(car,len,.56,.99,hue,0,.43,0);
          box(car,len*.96,.38,.83,0xd3efff,-.06,.83,0);
          for(let j=0;j<5;j++)box(car,.44,.19,.855,blue,(j-2)*.72,.87,0);
          for(const offset of [-1,1]){
            const wheel=round(car,.16,0x39374c,offset*len*.31,.18,.43);wheel.scale.z=.45;
            box(car,.065,.13,.15,gold,dir*(len/2+.025),.49,offset*.32);
          }
        } else hatchback(car,dir,n+row);
        traffic.push({car,row,dir,speed,len,offset:(n+.32)*22/(rail?2:3)});
      }
    }else{
      for(const side of [-1,1]){
        const x=side*6.7;
        box(scene,.18,.9,.18,0x76505b,x,.44,z);
        const crown=round(scene,.56,row%2?0x5591b6:0x8bc4e2,x,1.05,z);
        crown.scale.y=1.28;
        if(row%3===0){box(scene,.08,1.58,.08,blue,side*5.7,.78,z);round(scene,.15,gold,side*5.7,1.6,z);}
      }
    }
  }
  for(const side of [-1,1])for(let n=0;n<10;n++){
    const z=4-n*4.8,x=side*(9+n%2),h=2.3+(n*7%5)*.8;
    box(scene,2.7,h,3.8,[0x6a9dc1,0x9bcce8,0x527fa5][n%3],x,h/2,z);
    box(scene,2.9,.18,3.94,blue,x,h,z);
    for(let i=1;i<h;i+=.83)for(const d of [-1,0,1])box(scene,.055,.29,.43,0xffd698,x-side*1.36,i,z+d*.85);
  }
  const stop=group(scene,0,0,-finishRow*step);
  for(let x=-6;x<=6;x+=.55)box(stop,.28,.04,.11,gold,x,0,.55);
  const train=group(scene,0,0,-(finishRow+1.5)*step);
  box(train,8.5,1.66,1.36,0xd3efff,0,.94,0);
  box(train,8.4,.15,1.42,0x8bcaf3,0,1.82,0);
  box(train,8.5,.15,1.4,0x8bcaf3,0,.7,0);
  for(const x of [-3.3,-2.16,-1.07,1.07,2.16,3.3])box(train,.68,.38,.07,0xf2c57d,x,1.23,.7);
  const doors=[-1,1].map(side=>box(train,.45,1.27,.09,0x8bcaf3,side*.23,.78,.738));
  for(const x of [-3.95,3.95])box(train,.18,.17,.08,gold,x,.54,.73);
  const journey=landscape(T,scene,train);
  const townKeyZ=-(finishRow+3)*step;
  const person=group(scene);
  const skin=0xd49b7b, dress=0x202c48, hair=0x78503d;
  const torso=round(person,.25,dress,0,.79,0);torso.scale.set(.93,1.30,.72);
  mesh(person,new T.CylinderGeometry(.164,.34,.64,16),dress,0,.39,0);
  mesh(person,new T.CylinderGeometry(.087,.097,.14,12),skin,0,1.03,0);
  const head=round(person,.223,skin,0,1.25,-.025);
  head.scale.set(.88,1.13,.90);
  const hairCap=round(person,.232,hair,0,1.34,.039);hairCap.scale.set(1,.79,1);
  const nose=round(person,.048,skin,0,1.24,-.219);nose.scale.set(.75,.88,1);
  const smileCurve=new T.QuadraticBezierCurve3(new T.Vector3(-.052,1.182,-.205),new T.Vector3(0,1.153,-.215),new T.Vector3(.052,1.182,-.205));
  mesh(person,new T.TubeGeometry(smileCurve,8,.009,5,false),0x743c41,0,0,0);
  box(person,.045,.019,.018,0x242334,0,1.30,-.222);
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const curl=round(person,.105-i*.006,i%2?0x986a4c:hair,side*(.161+Math.sin(i*1.35)*.040),1.31-i*.073,.075+i*.021);
      curl.scale.set(.86,1.12,.91);
    }
    const lens=mesh(person,new T.TorusGeometry(.070,.010,7,18),0x242334,side*.087,1.30,-.205);
    lens.scale.x=1.12;
    round(person,.018,0x352a2a,side*.084,1.30,-.212);
    const sleeve=round(person,.13,dress,side*.213,.84,.005);sleeve.scale.set(1,1.14,.96);
    const arm=round(person,.071,skin,side*.257,.64,.012);arm.scale.set(.78,1.9,.78);arm.rotation.z=side*.16;
    round(person,.072,0x181b29,side*.108,.09,-.077).scale.z=1.50;
  }
  round(person,.035,0xd5ac70,-.267,.54,-.045);
  const key=group(scene,0,1.25,-21*step);key.visible=false;
  mesh(key,new T.TorusGeometry(.36,.09,10,24),gold,0,.43,0);
  box(key,.13,.9,.13,gold,0,-.16,0);
  box(key,.34,.12,.15,gold,.12,-.47,0);
  const sparks=Array.from({length:24},()=>round(key,.035,0xffe29a,0,0,0));
  const arrows={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
  const offsets={up:[0,1],down:[0,-1],left:[-1,0],right:[1,0]};
  let col=0,row=0,mode='intro',seconds=0,last=0,hop=0,ride=0,frame;
  let fromX=0,fromZ=0,gesture;
  const panel=$('panel'), action=$('action'), music=$('soundtrack'), musicToggle=$('musicToggle');
  music.volume=.65;
  musicToggle.addEventListener('click',()=>{
    music.muted=!music.muted;
    musicToggle.textContent=music.muted?'♫ ×':'♫';
    musicToggle.setAttribute('aria-pressed',String(music.muted));
    musicToggle.setAttribute('aria-label',music.muted?'Activar música':'Silenciar música');
    if(!music.muted&&mode!=='intro'&&music.paused)music.play().catch(()=>{});
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)music.pause();
    else if(mode!=='intro'&&!music.muted)music.play().catch(()=>{});
  });
  function reset(){
    if(music.paused)music.play().catch(()=>{});
    col=row=seconds=hop=ride=0;mode='play';person.position.set(0,0,0);person.visible=true;person.rotation.y=0;key.visible=false;key.position.set(0,1.25,townKeyZ);journey.scenery.visible=false;scene.background.set(0xbadff6);scene.fog.color.set(0xbadff6);scene.fog.far=60;train.position.x=0;panel.hidden=true;
    $('progress').value=0;$('status').textContent='Cruza hacia el andén';
  }
  function move(direction){
    if(mode!=='play'||hop>0)return;
    const [dx,dz]=offsets[direction];
    const nextX=T.MathUtils.clamp(col+dx,-3,3),nextRow=T.MathUtils.clamp(row+dz,0,finishRow);
    if(nextX===col&&nextRow===row)return;
    fromX=person.position.x;fromZ=person.position.z;col=nextX;row=nextRow;hop=.18;
    person.rotation.y=Math.atan2(-dx,dz);
  }
  function show(title,message,label,handler){
    $('title').textContent=title;$('message').textContent=message;
    action.textContent=label;action.onclick=handler;panel.hidden=false;
  }
  function tick(now){
    const dt=last?Math.min(.045,(now-last)/1000):0;last=now;
    if(mode==='play'||mode==='board')seconds+=dt;
    for(const entry of traffic){
      entry.car.position.x=entry.dir*wrap(seconds*entry.speed+entry.offset,-11,11);
      if(mode==='play'&&Math.abs(person.position.z-entry.car.position.z)<.55&&Math.abs(person.position.x-entry.car.position.x)<entry.len/2+.16){
        mode='crash';show('Vuelve a intentarlo','Espera en la acera y cruza cuando quede un hueco.','Reintentar',reset);
      }
    }
    if(mode==='play'&&hop>0){
      hop=Math.max(0,hop-dt);const t=1-hop/.18;
      person.position.set(T.MathUtils.lerp(fromX,col*step,t),Math.sin(Math.PI*t)*.34,T.MathUtils.lerp(fromZ,-row*step,t));
      $('progress').value=row;
      if(row===finishRow&&hop===0){mode='board';$('status').textContent='Sube al tren';show('¡Llegaste al andén!','Tu tren está listo. Súbete para llegar a la llave.','Subir al tren',()=>{mode='ride';ride=0;panel.hidden=true;$('status').textContent='En camino a la llave';});}
    }
    if(mode==='ride'){
      ride+=dt;
      for(const [index,door] of doors.entries())door.position.x=(index===0?-1:1)*(.23+.35*Math.sin(Math.PI*T.MathUtils.clamp(ride/.85,0,1)));
      person.position.x=T.MathUtils.lerp(col*step,0,T.MathUtils.smoothstep(ride,0,.82));
      person.position.z=T.MathUtils.lerp(-finishRow*step,train.position.z,T.MathUtils.smoothstep(ride,0,.82));
      person.visible=ride<.82;
      if(ride>=.9){
        journey.scenery.visible=true;
        const t=T.MathUtils.clamp((ride-.9)/(DURATION-.9),0,1);
        const travel=.72*t+.28*T.MathUtils.smoothstep(t,0,1);
        journey.moving.position.z=T.MathUtils.lerp(journey.z0,journey.end,travel);
        journey.moon.position.z=journey.moving.position.z-35;
        const sky=new T.Color(0x9b8391).lerp(new T.Color(0x253750),t);
        scene.background.copy(sky);scene.fog.color.copy(sky);scene.fog.far=73;
        $('status').textContent=t<.29?'Bosque de montaña':t<.68?'Viaducto del lago':t<.9?'Pueblo iluminado':'Llegando a la estación';
        $('progress').value=t*finishRow;
        key.position.set(3.2,1.45,journey.end-2.2);key.visible=t>.92;
      }
      if(ride>=DURATION){mode='arrived';$('status').textContent='Has llegado';show('La llave te espera','El tren te ha dejado en tu destino. Recoge tu llave dorada.','Recoger llave',()=>{
        mode='won';
        let saved=false;try{localStorage.setItem(storageKey,'1');saved=true;}catch{}
        show(saved?'¡LLAVE 2/3 OBTENIDA!':'¡Encontraste la llave!',saved?'Muy bien, bby. Solo queda una llave…':'El navegador no ha permitido guardar la llave.','Volver al calendario',()=>location.assign(calendarUrl));
      });}
    }
    key.rotation.y=now*.0017;
    for(const [i,s] of sparks.entries()){const a=i*2.399+now*.001;const r=.65+(i%5)*.13;s.position.set(Math.cos(a)*r,Math.sin(a*1.4)*r,Math.sin(a)*r);}
    if(journey.scenery.visible){
      const z=journey.moving.position.z;
      const arrive=T.MathUtils.smoothstep(ride,DURATION-4,DURATION);
      const target=new T.Vector3(T.MathUtils.lerp(9.7,6,arrive),T.MathUtils.lerp(5.5,4,arrive),z+7);
      if(ride<1)camera.position.copy(target);
      else camera.position.lerp(target,1-Math.exp(-7*dt));
      camera.lookAt(arrive*2.7,1.05,z-4);
    }else{
      const target=new T.Vector3(person.position.x*.27+5,10,person.position.z+9);
      camera.position.lerp(target,1-Math.exp(-7*dt));
      camera.lookAt(0,0,camera.position.z-10.4);
    }
    renderer.render(scene,camera);frame=requestAnimationFrame(tick);
  }
  function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}
  camera.position.set(5,10,9);resize();
  window.addEventListener('resize',resize);
  window.addEventListener('keydown',event=>{if(arrows[event.key]){event.preventDefault();move(arrows[event.key]);}});
  document.querySelectorAll('[data-move]').forEach(button=>button.onclick=()=>move(button.dataset.move));
  renderer.domElement.addEventListener('pointerdown',event=>{gesture=[event.clientX,event.clientY];renderer.domElement.setPointerCapture(event.pointerId);});
  renderer.domElement.addEventListener('pointercancel',()=>gesture=null);
  renderer.domElement.addEventListener('pointerup',event=>{
    if(!gesture)return;
    const dx=event.clientX-gesture[0],dy=event.clientY-gesture[1];gesture=null;
    move(Math.max(Math.abs(dx),Math.abs(dy))<20?'up':Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy<0?'up':'down');
  });
  window.addEventListener('pagehide',event=>{music.pause();if(event.persisted)return;cancelAnimationFrame(frame);scene.traverse(o=>o.geometry?.dispose());materials.forEach(m=>m.dispose());badgeMap.dispose();badgeMaterial.dispose();renderer.dispose();});
  action.disabled=false;action.textContent='Jugar';action.onclick=reset;
  frame=requestAnimationFrame(tick);
}
