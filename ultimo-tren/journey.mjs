export const DURATION = 25;

export function landscape(T, scene, train) {
  const scenery = new T.Group();
  scene.add(scenery);
  scenery.visible = false;
  const z0 = -160;
  const colors = {navy:0x142137, gold:0xd5ac70, cream:0xf1dfc0, blue:0x465b77, pine:0x2d5157, stone:0x817780};
  const mats = new Map(), shapes=new Map();
  function add(parent, kind, size, color, x,y,z, light=0) {
    const key=[kind,...size].join();
    if(!shapes.has(key))shapes.set(key,new ({box:T.BoxGeometry, cone:T.ConeGeometry, sphere:T.SphereGeometry}[kind])(...size));
    const mk=[color,light].join();
    if(!mats.has(mk))mats.set(mk,new T.MeshStandardMaterial({color,roughness:.82,emissive:color,emissiveIntensity:light}));
    const m=new T.Mesh(shapes.get(key),mats.get(mk));m.position.set(x,y,z);parent.add(m);return m;
  }
  const box=(p,w,h,d,c,x,y,z,light=0)=>add(p,'box',[w,h,d],c,x,y,z,light);
  const cone=(r,h,c,x,y,z,n=7)=>add(scenery,'cone',[r,h,n],c,x,y,z);
  let seed=84613;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const moving=train.clone(true);
  for(const item of [...moving.children]){
    if(item.isMesh){const side=item.clone();side.position.z*=-1;moving.add(side);}
  }
  for(const x of [-3.1,-2.36,2.36,3.1])for(const side of [-1,1]){
    const wheel=add(moving,'sphere',[.27,12,8],colors.navy,x,.26,side*.56);wheel.scale.z=.43;
  }
  const engine = new T.Group();
  engine.position.x = -6.1;
  moving.add(engine);
  const boiler = meshEngineCylinder(.49, 2.25, colors.navy, -.36, 1.02, 0);
  boiler.rotation.z = Math.PI / 2;
  box(engine, 1.03, 1.27, 1.1, colors.navy, .88, 1.03, 0);
  box(engine, 1.18, .13, 1.24, 0x9bd5f7, .88, 1.72, 0);
  box(engine, 3.04, .20, 1.17, colors.navy, .01, .41, 0);
  meshEngineCylinder(.15, .55, 0x22232c, -.88, 1.69, 0);
  box(engine,.15,.25,1.12,0x9bd5f7,-1.56,.43,0);
  const lamp=add(engine,'sphere',[.19,12,8],colors.gold,-1.56,1.18,0,.95);
  lamp.scale.x=.55;
  const lampRim=meshEngineCylinder(.23,.095,0x9bd5f7,-1.51,1.18,0);
  lampRim.rotation.z=Math.PI/2;
  for(const x of [-.99,-.22,.55])for(const side of [-1,1]){
    const wheel=meshEngineCylinder(.32,.13,0x292f3e,x,.35,.55*side);
    wheel.rotation.x=Math.PI/2;
    const hub=add(engine,'sphere',[.085,10,7],colors.gold,x,.35,.62*side);
    hub.scale.z=.35;
  }
  for(const side of [-1,1]){
    box(engine,.34,.36,.065,0xf1c77f,.87,1.25,side*.56,.45);
    box(engine,2.1,.035,.045,0x9bd5f7,-.35,.67,side*.59);
  }
  function meshEngineCylinder(radius,height,color,x,y,z){
    const geometry=new T.CylinderGeometry(radius,radius,height,18);
    const material=new T.MeshStandardMaterial({color,roughness:.48});
    const mesh=new T.Mesh(geometry,material);
    mesh.position.set(x,y,z);
    engine.add(mesh);
    return mesh;
  }
  moving.rotation.y=-Math.PI/2;scenery.add(moving);
  for(let i=0;i<46;i++){
    const z=z0-i*5.2, lake=i>=12&&i<=30;
    box(scenery,3.7,.45,5.22,lake?colors.stone:0x53515f,0,-.29,z);
    box(scenery,32,.65,5.22,lake?0x436681:0x526962,0,lake?-1.42:-.65,z);
    for(const x of [-.61,.61])box(scenery,.095,.105,5.24,0xc0ad9a,x,.018,z);
    for(let n=0;n<6;n++)box(scenery,2.1,.10,.17,0x765957,0,-.03,z+2.25-n*.85);
    for(const side of [-1,1]){
      if(lake){
        box(scenery,.19,.42,5.24,colors.cream,side*1.78,.07,z);
        const reflection=box(scenery,2+random()*5,.015,.045,i%2?0xa9a5a4:0xd5ac70,side*(3+random()*8),-1.08,z+random()*3);reflection.rotation.y=(random()-.5)*.8;
      }else if(i<11||i>31){
        const x=side*(4.4+random()*4);
        box(scenery,.18,1.3,.18,0x695155,x,.3,z);
        for(let crown=0;crown<3;crown++)cone(1.05-crown*.22,1.65,colors.pine,x,.9+crown*.54,z);
      }
    }
  }
  for(let i=0;i<24;i++){
    const z=z0-i*11, x=-16-random()*15,h=6+random()*13,r=4+random()*8;
    const mountain=cone(r,h, i%2?colors.blue:0x5d6883,x,h/2-2,z,5);mountain.rotation.y=random()*6;
    const snow=cone(r*.31,h*.31,colors.cream,x,h*.845-1.98,z,5);snow.rotation.y=mountain.rotation.y;
  }
  for(let i=0;i<8;i++){
    const x=-5-(i%3)*2.1,z=z0-170-i*4;
    box(scenery,1.7,1.25,1.6,0xc6a58f,x,.45,z);
    const roof=cone(1.35,.9,colors.navy,x,1.36,z,4);roof.rotation.y=Math.PI/4;
    box(scenery,.26,.35,.035,colors.gold,x,.58,z+.815,.6);
  }
  const end=z0-221;
  box(scenery,4.4,.42,13,colors.stone,3.25,.04,end);
  box(scenery,3.45,.25,9,colors.navy,3.45,3.3,end);
  for(const z of [end-3.5,end+3.5]){
    box(scenery,.17,3.05,.17,colors.gold,4,1.7,z);
    add(scenery,'sphere',[.15,10,7],colors.gold,4,2.9,z,.8);
  }
  const moon=add(scenery,'sphere',[2.7,24,16],colors.cream,-38,30,z0-65,.85);
  return {scenery,moving,moon,z0,end,colors};
}
