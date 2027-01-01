import * as THREE from 'three';
import { batchFittings, workshop } from './workModels';

const cream = 0xffedc9, gold = 0xffb328, honey = 0xffd16b, copper = 0xb96726;
const blue = 0x2855bd, navy = 0x102159, ink = 0x080f2c, sky = 0x66b5ff;
const mint = 0x59e1b2, red = 0xff6446, alloy = 0xc0d0e6, slate = 0x607ca7;
const half = Math.PI / 2;

function pivot(parent, x = 0, y = 0, z = 0) {
  const node = new THREE.Group();
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}

// A shared set of primitives, with materials and repeated geometry local to
// each exhibit so the stage can dispose of them when leaving this route.
function parts() {
  const kit = workshop();
  const globe = kit.compact ? new THREE.SphereGeometry(1, 20, 12) : new THREE.SphereGeometry(1, 28, 18);
  function oval(parent, color, x, y, z, w, h = w, d = w) {
    const part = kit.mesh(parent, globe, color, x, y, z);
    part.scale.set(w, h, d);
    return part;
  }
  function face(parent, color, x, y, z, r, depth) {
    const part = kit.disk(parent, color, x, y, z, r, depth);
    part.rotation.x = half;
    return part;
  }
  function hoop(parent, color, x, y, z, r, thickness, arc = 2*Math.PI) {
    return kit.mesh(parent, new THREE.TorusGeometry(r, thickness, kit.compact ? 6 : 10, kit.compact ? 36 : 56, arc), color, x, y, z);
  }
  function wire(parent, color, radius, points) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    return kit.mesh(parent, new THREE.TubeGeometry(curve, 32, radius, 8), color, 0, 0, 0);
  }
  return { ...kit, face, hoop, oval, wire };
}

// Batch repeated screws, pins, ribs and switches once, in the moving part's
// local space. Only rigid siblings sharing the exact geometry and paint qualify.
function batchDetails(parent) {
  const batches = new Map();
  for (const part of parent.children) {
    if (!part.isMesh || part.isInstancedMesh || part.children.length) continue;
    const key = part.geometry.id + '/' + part.material.id;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(part);
  }
  for (const parts of batches.values()) {
    if (parts.length < 3) continue;
    const instances = new THREE.InstancedMesh(parts[0].geometry, parts[0].material, parts.length);
    parts.forEach((part, i) => {
      part.updateMatrix();
      instances.setMatrixAt(i, part.matrix);
    });
    parent.remove(...parts);
    parent.add(instances);
  }
}

function desk(root, { box, face, hoop, oval, wire, keycaps }) {
  const monitor = pivot(root, 0, .32, -.11);
  box(root, navy, 0, -1.04, 0, 1.95, .14, 1.1, .068);
  box(root, cream, 0, -.96, 0, 1.91, .13, 1.06, .06);
  box(root, alloy, 0, -.69, -.14, .55, .58, .42);
  box(monitor, blue, 0, 0, -.25, 3.35, 2.12, .91, .22);
  box(monitor, cream, 0, 0, .12, 3.52, 2.31, .48, .18);
  box(monitor, ink, 0, .065, .36, 3.26, 1.88, .11, .055);
  box(monitor, navy, 0, .065, .42, 3.1, 1.74, .035);
  box(monitor, blue, -1.22, .065, .45, .56, 1.65, .03);
  for (let i=0; i<5; i++) box(monitor, i ? sky : honey, -1.22, .68-i*.245, .48, .33, .063, .043);
  const bars = [.24,.43,.34,.59,.45,.66,.79].map((h,i) => {
    const bar = pivot(monitor, -.66+i*.322, -.615, .47);
    box(bar, i===6 ? gold : i%2 ? sky : blue, 0, h/2, 0, .194, h, .08);
    return bar;
  });
  for (let i=0; i<3; i++) {
    const x = -.49 + i*.76;
    box(monitor, cream, x, .553, .48, .67, .466, .086);
    face(monitor, [blue, gold, mint][i], x-.16, .56, .533, .1, .05);
    box(monitor, slate, x+.115, .56, .533, .205, .045, .035);
    face(monitor, [mint, gold, red][i], 1.16+i*.14, -.976, .36, .039, .04);
  }
  const keyboard = pivot(root, -.25, -1.025, 1.13);
  batchDetails(monitor);
  box(keyboard, navy, 0, -.05, 0, 2.78, .13, .87, .06);
  box(keyboard, cream, 0, .023, 0, 2.78, .121, .86, .055);
  keycaps(keyboard, 0, .119, 0, .235, .232);
  oval(root, cream, 1.52, -.96, 1.05, .207, .155, .33);
  box(root, navy, 1.52, -.826, .967, .046, .045, .128);
  // Over-ear support headset, with padded ear cups and a curved boom mic.
  const headset = pivot(root, -1.59, .64, .48);
  headset.rotation.set(-.13, -.57, .13);
  hoop(headset, gold, 0, .2, 0, .692, .097, Math.PI);
  hoop(headset, navy, 0, .2, 0, .597, .054, Math.PI);
  for (const side of [-1,1]) {
    box(headset, alloy, side*.686, .055, 0, .113, .45, .125);
    oval(headset, ink, side*.557, -.196, 0, .146, .355, .28);
    oval(headset, gold, side*.716, -.196, 0, .145, .34, .269);
  }
  wire(headset, navy, .033, [[-.726,-.23,.18],[-.66,-.61,.34],[-.38,-.76,.48],[.038,-.739,.48]]);
  batchFittings(root, monitor, headset);
  oval(headset, gold, .02, -.735, .48, .167, .074, .083);
  return (a,t) => {
    monitor.position.y = .425 + (1-a)*.58;
    keyboard.position.z = 1.13 + (1-a)*.7;
    headset.position.y = .826 + .045*Math.sin(t) + (1-a)*.5;
    bars.forEach((bar,i) => { bar.scale.y = a*(.84+.16*Math.sin(1.7*t+i)); });
  };
}

function server(root, { box, face, hoop, wire }) {
  const trays = [];
  for (const side of [-1,1]) {
    box(root, ink, 1.18*side, -1.45, 0, .38, .17, 1.76);
    box(root, blue, 1.485*side, 0, 0, .19, 2.66, 2.02, .07);
    box(root, navy, 1.485*side, 0, 1, .15, 2.67, .12);
    for (const y of [-1.16,1.16]) face(root, alloy, 1.484*side, y, 1.07, .046, .03);
  }
  for (const y of [-1.31, 1.31]) box(root, navy, 0, y, 0, 3.28, .19, 2.14, .08);
  box(root, ink, 0, 0, -.09, 2.82, 2.46, 1.96);
  for(let i=0; i<3; i++){
    const tray = pivot(root, 0, .785-i*.787, .933);
    trays.push(tray);
    box(tray, slate, 0, 0, -.16, 2.69, .66, .47);
    box(tray, cream, 0, 0, .04, 2.716, .687, .16, .064);
    box(tray, ink, 0, 0, .134, 2.47, .458, .074);
    for(let j=0; j<9; j++) box(tray, slate, -.35 + j*.105, 0, .178, .052, .275, .025, .01);
    for(let j=0; j<2; j++) face(tray, j ? honey : mint, .73+j*.215, 0, .175, .067, .035);
    box(tray, blue, -.87, 0, .182, .477, .288, .053);
    box(tray, ink, -.87, 0, .217, .31, .19, .036);
    batchDetails(tray);
  }
  wire(root, gold, .069, [[-.87,.78,1.16],[-.87,.78,1.56],[-1.43,.57,1.68],[-1.55,-.45,1.62],[-.88,-.78,1.55],[-.87,-.78,1.16]]);
  for (const y of [-.785,.785]) box(root, honey, -.87,y,1.24,.267,.15,.214);
  const fan = pivot(root, -1.605, 0, 0);
  fan.rotation.y = -half;
  face(fan, ink, 0,0,0,.81,.08);
  hoop(fan, alloy, 0,0,.048,.775,.037);
  const blades = pivot(fan, 0,0,.095);
  for (let i=0; i<8; i++) {
    const angle = i*Math.PI/4;
    box(blades, sky, -.432*Math.sin(angle),.432*Math.cos(angle),0,.213,.498,.069).rotation.z = angle-.32;
  }
  batchDetails(blades);
  hoop(fan, navy, 0,0,.19,.527,.024);
  hoop(fan, navy, 0,0,.19,.358,.024);
  face(fan, gold, 0,0,.15,.171,.087);
  for (let i=0;i<3;i++) box(root, blue, 0,1.407,-.4+i*.25,2.16,.026,.112);
  batchDetails(root);
  batchFittings(root, ...trays, fan);
  return (a,t) => {
    trays[1].position.z = .983 + .47*(1-a);
    blades.rotation.z = t*.81;
  };
}

function receiver(scene, { disk, box, mesh, oval, hoop, wire }) {
  const root = pivot(scene, -.57, 0, 0);
  disk(root, navy, -.18,-1.427,0,1.28,.2);
  disk(root, cream, -.18,-1.301,0,1.235,.13);
  disk(root, blue, -.18,-1.169,0,1.01,.19);
  disk(root, gold, -.18,-1.04,0,.74,.11);
  for(const s of [-1,1]){
    box(root, alloy, -.18+s*.36,-.692,0,.182,.782,.49,.065);
    disk(root, navy, -.18+s*.474,-.403,0,.239,.12).rotation.z=half;
  }
  oval(root, blue, -.18,-.403,0,.467,.371,.338);
  const dish = pivot(root, -.18,-.411,0);
  disk(dish, blue, 0,.202,0,.522,.389);
  const profile = [];
  for (let i=0; i<=16; i++) {
    const r = 1.46*i/16;
    profile.push(new THREE.Vector2(r,.36+r*r*.325));
  }
  // Two faces of a parabolic reflector, with the feed on its optical axis.
  for (const back of [false,true]) {
    const surface = new THREE.LatheGeometry(profile, 64);
    const bowl = mesh(dish, surface, back ? blue : cream, 0,back ? -.07 : 0,0);
    bowl.material = bowl.material.clone();
    bowl.material.side = back ? THREE.FrontSide : THREE.BackSide;
  }
  hoop(dish, gold, 0,1.025,0,1.46,.063).rotation.x = half;
  for(let i=0;i<3;i++){
    const support = pivot(dish);
    support.rotation.y = i*2*Math.PI/3;
    wire(support, navy, .038, [[1.42,1,0],[.83,1.385,0],[.1,1.83,0]]);
  }
  disk(dish, navy, 0,1.81,0,.24,.34);
  disk(dish, gold, 0,1.999,0,.26,.109);
  oval(dish, honey, 0,2.075,0,.137);
  const satellite = pivot(scene, 1.594,1.124,.27);
  satellite.scale.setScalar(.87);
  box(satellite, gold, 0,0,0,.551,.48,.49,.055);
  disk(satellite, alloy, 0,.305,0,.128,.151);
  for(const side of [-1,1]){
    box(satellite, cream, side*.635,0,0,.648,.427,.09);
    for(let i=0;i<3;i++) box(satellite, blue, side*(.446+.19*i),0,.05,.167,.357,.03,.009);
  }
  batchDetails(satellite);
  batchFittings(root, dish, satellite);
  const signal = pivot(satellite, 0, -.37, 0);
  for (const r of [.258,.449,.641]) {
    hoop(signal, honey, 0,0,0,r,.023,1.61).rotation.z = -2.375;
  }
  return (a,t) => {
    dish.rotation.set(.34+.08*Math.sin(t), -.08, -.618-.086*Math.sin(.72*t)+.43*(1-a));
    signal.scale.setScalar(.87+.13*Math.sin(2*t));
    satellite.rotation.set(.21, .14*Math.cos(t), -.54+.073*Math.sin(t));
    satellite.position.y = 1.147 + .09*Math.sin(t) + .46*(1-a);
  };
}

function camera(root, { box, disk, face, oval, hoop, wire }) {
  const body = pivot(root, -.26, -.027, 0);
  box(body, ink, 0,0,0,3.72,2.16,1.17,.157);
  box(body, cream, 0,.815,0,3.77,.612,1.21,.121);
  box(body, alloy, 0,-1.018,0,3.742,.204,1.191,.084);
  box(body, copper, 0,.49,.573,3.566,.034,.072);
  box(body, navy, -1.449,-.176,.556,.78,1.393,.48,.175);
  for(let i=0;i<8;i++) box(body, slate, -1.728+i*.077,-.18,.793,.026,1.112,.033,.01);
  box(body, ink, -.077,1.22,0,1.1,.335,1.12,.072);
  box(body, cream, -.077,1.391,0,.791,.063,.73);
  box(body, ink, 1.32,.82,.611,.593,.382,.077);
  box(body, blue, 1.32,.82,.653,.427,.206,.048);
  box(body, sky, 1.39,.866,.683,.186,.052,.02);
  face(body, red, -.943,.831,.615,.105,.07);
  disk(body, navy,-1.291,1.19,0,.364,.189);
  disk(body, red,-1.291,1.321,0,.237,.109);
  disk(body, navy,1.15,1.204,0,.417,.178);
  disk(body, alloy,1.15,1.307,0,.389,.044);
  for (let i=0; i<12; i++) {
    const a = i*Math.PI/6;
    box(body, ink,1.15+.286*Math.cos(a),1.33,.286*Math.sin(a),.087,.019,.029,0).rotation.y=-a;
  }

  const stamp = document.createElement('canvas');
  stamp.width=384;
  stamp.height=96;
  const ctx = stamp.getContext('2d');
  ctx.fillStyle='#0c142e';
  ctx.font='bold 81px Georgia, serif';
  ctx.textAlign='center';
  ctx.fillText('FORME',192,77);
  const type = new THREE.CanvasTexture(stamp);
  type.colorSpace=THREE.SRGBColorSpace;
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.216,.304),
    new THREE.MeshBasicMaterial({map:type, transparent:true, depthWrite:false}));
  body.add(logo);
  logo.position.set(.04,.927,.615);

  const lens = pivot(body,.143,-.198,.641);
  lens.scale.setScalar(.904);
  batchDetails(body);
  face(lens, alloy,0,0,0,1.043,.21);
  face(lens, navy,0,0,.24,.962,.416);
  for (let i=0;i<24;i++){
    const a = i*Math.PI/12;
    box(lens, ink,Math.cos(a)*.948,Math.sin(a)*.948,.235,.071,.099,.377,.022).rotation.z=a;
  }
  const focus = pivot(lens);
  batchDetails(lens);
  face(focus, ink,0,0,.55,.899,.446);
  hoop(focus, gold,0,0,.499,.907,.03);
  hoop(focus, alloy,0,0,.759,.842,.037);
  hoop(focus, navy,0,0,.79,.698,.058);
  face(focus, blue,0,0,.796,.607,.063);
  face(focus, ink,0,0,.834,.503,.034);
  oval(focus, 0x16438d,0,0,.862,.427,.427,.086);
  oval(focus, ink,0,0,.908,.31,.31,.063);
  oval(focus, 0xc2e8ff,-.163,.185,.979,.132,.072,.02).rotation.z=.58;
  oval(focus, sky,.123,-.198,.969,.059);
  wire(body, copper,.061,[[1.79,.463,-.15],[2.243,.407,-.198],[2.398,-.676,-.412],[1.904,-1.265,-.573],[1.264,-.83,-.65]]);
  return (a,t) => {
    focus.position.z = a*(.216+.068*Math.sin(t*1.43));
    focus.rotation.z = (1-a)*.72;
  };
}

function garden(root, { oval, disk, wire, mesh, hoop }) {
  // The upper and lower curves form one glazed ceramic planter.
  const profile = [[0,-1.48],[1.03,-1.48],[1.18,-1.423],[1.57,-1.212],[1.93,-.902],[1.95,-.79],[1.94,-.72],[0,-.72]];
  mesh(root,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),64),navy,0,0,0);
  disk(root,gold,0,-.744,0,1.962,.091);
  disk(root,0x4bada6,0,-.688,0,1.889,.067);
  for (const r of [.455,.593]) {
    hoop(root,0x99e0bd,-.371,-.647,1.12,r,.013).rotation.x=half;
  }
  const pine = pivot(root,-.676,-.45,-.31);
  oval(root,0x517b49,-.618,-.618,-.382,1.133,.277,.991);
  const bark = 0x673924;
  wire(pine,bark,.154,[[0,0,0],[-.2,.49,.062],[.218,1.005,0],[.109,1.398,.117],[.398,1.82,.115]]);
  wire(pine,bark,.093,[[.01,.813,0],[-.469,.897,0],[-.736,1.229,0]]);
  wire(pine,bark,.085,[[.138,1.29,0],[.576,1.36,0],[.98,1.621,0]]);
  for (const [x,y,z,r] of [[-.74,1.234,0,.611],[.946,1.57,-.167,.567],[.151,1.92,.075,.756],[-.25,1.183,.4,.442]]){
    oval(pine,0x136352,x,y,z,r,.26,r*.829);
    oval(pine,0x498b56,x-.09,y+.124,z,r*.871,.26,r*.74);
    oval(pine,0x8eb75f,x+.074,y+.256,z+.047,r*.597,.181,r*.558);
  }
  for (const [x,y,z,k] of [[-.95,-.44,.13,.227],[-.56,-.412,.287,.149],[-1.4,-.55,.26,.138],[.135,-.546,.18,.102]]) {
    oval(root,0x375961,x,y,z,k,k*.73,k*.81);
  }
  for (const [x,z] of [[-1.365,-.11],[-.398,.125],[.084,-.49]]) {
    for (const i of [-1,0,1]) {
      oval(root,i ? 0x89ba4b : 0xc0d66f, x+.101*i,-.311,z,.068,i ? .216 : .268,.09).rotation.z=-i*.57;
    }
  }
  oval(root,0x298179,.947,-.653,.384,.704,.012,.49);
  const stones = [0x385479,0x819faa,0xffebbc].map((color,i)=>{
    const rock=oval(root,color,.968-i*.054,0,.383,.787-i*.155,.318-i*.032,.577-i*.106);
    rock.rotation.z = [-.014,-.118,.097][i];
    return rock;
  });
  const sun = oval(root,0xff9931,1.245,.942,-.953,.522);
  for(const [x,z] of [[-.86,.823],[-.241,1.307],[.267,.88]]){
    oval(root,0x206856,x,-.624,z,.283,.039,.243);
  }
  const blossom = pivot(root,-.369,-.605,1.121);
  for(let i=0;i<8;i++){
    const petal = pivot(blossom);
    petal.rotation.y = i*Math.PI/4;
    oval(petal,i%2 ? 0xff927d : 0xffc7ad, .188,.101,0,.218,.088,.111).rotation.z=.496;
  }
  oval(blossom,honey,0,.151,0,.117);
  return (a,t)=>{
    sun.position.y=.26+a*.798+.064*Math.sin(t);
    stones.forEach((stone,i)=>{stone.position.y=[-.444,.076,.532][i]+(1-a)*.32*(i+1);});
    blossom.rotation.y=t*.17;
    blossom.position.y=-.597+.026*Math.sin(t*1.7);
  };
}

function diagnostics(root, { box, disk, hoop, face, wire }) {
  const board = pivot(root,-.22,0,0);
  box(board, navy,0,0,-.107,3.569,2.874,.21,.098);
  box(board, 0x087e7a,0,0,.011,3.552,2.841,.077);
  for (const s of [-1,1]) {
    for(const v of [-1,1]) {
      face(board,honey,s*1.576,v*1.207,.063,.084,.04);
      face(board,ink,s*1.576,v*1.207,.096,.048,.036);
    }
    for(let i=0;i<4;i++){
      const x = -.414+i*.174;
      wire(board, 0x72cfa3,.019,[[x,.613*s,.063],[x,.908*s,.063],[x+.239,1.119*s,.063],[x+.442,1.245*s,.063]]);
      face(board,gold,x+.442,1.245*s,.069,.046,.028);
    }
  }
  for(let i=0;i<13;i++)box(board,gold,-.941+i*.147,-1.375,.053,.101,.181,.031,.006);
  for(let i=0;i<3;i++) {
    const y = -.829+i*.765;
    box(board, ink, -1.177,y,.161,.52,.585,.202);
    for(const s of [-1,1]) for(let j=0;j<4;j++)
      box(board, alloy, -1.177+s*.272,y-.18+j*.12,.125,.108,.07,.093,.012);
    face(board,cream,-1.285,y+.17,.263,.037,.018);
    face(board,navy,1.289,y,.209,.192,.337);
    face(board,alloy,1.289,y,.38,.174,.054);
    box(board,slate,1.289,y,.41,.225,.036,.02);
  }
  const chip = pivot(board,.046,0,.22);
  batchDetails(board);
  for(let i=0;i<4;i++){
    const edge = pivot(chip);
    edge.rotation.z = i*half;
    for(let j=0;j<8;j++)box(edge,honey,-.553+j*.158,.677,0,.083,.257,.113,.016);
    batchDetails(edge);
  }
  box(chip, ink,0,0,0,1.31,1.31,.275,.08);
  box(chip, alloy,0,0,.155,1.089,1.089,.111);
  box(chip, navy,0,0,.218,.924,.924,.061);
  const pulse = [[-.41,0],[-.209,0],[-.107,.248],[.048,-.235],[.18,.047],[.25,0],[.414,0]];
  pulse.slice(1).forEach(([x,y],i)=>{
    const [u,v]=pulse[i];
    box(chip,mint,(x+u)/2,(y+v)/2,.271,Math.hypot(x-u,y-v)+.032,.061,.036).rotation.z=Math.atan2(y-v,x-u);
  });
  const lens = pivot(board,0,0,.696);
  const glass = face(lens, sky,0,0,.058,.961,.023);
  glass.material = glass.material.clone();
  glass.material.transparent = true;
  glass.material.opacity = .135;
  glass.material.depthWrite = false;
  hoop(lens,navy,0,0,0,1.022,.113);
  hoop(lens,gold,0,0,.085,1.018,.085);
  hoop(lens,cream,0,0,.164,1.018,.026,1.32).rotation.z=1.12;
  const handle = pivot(lens);
  handle.rotation.z=.926;
  disk(handle,honey,0,-1.219,0,.124,.469);
  disk(handle,ink,0,-1.87,0,.214,1.081);
  for(const y of [-1.394,-2.343]) disk(handle,gold,0,y,0,.224,.108);
  return (a,t) => {
    lens.position.x = .076+.203*Math.sin(t*.74)+.53*(1-a);
    lens.position.y = .084+.106*Math.cos(t*.74)+.291*(1-a);
    chip.position.z = .22+.277*(1-a);
  };
}

// Pitch, yaw, roll and size are composed for a common 5.6 by 4.13 stage.
export const exhibits = {
  deskops: [desk,.272,-.367,-.032,.976],
  server: [server,.247,.557,-.044,.96],
  monitoring: [receiver,.221,-.04,-.035,1.025],
  forme: [camera,.201,-.387,-.079,1.035],
  mori: [garden,.304,-.171,.012,1.07],
  hardware: [diagnostics,.414,-.517,.296,1.035],
};

export function buildExhibit(type) {
  const [build, pitch, yaw, roll, size] = exhibits[type];
  const group = new THREE.Group();
  const root = pivot(group);
  const animate = build(root, parts());
  group.userData.arrange = ({arrival,turn}, time, pointer) => {
    const a = THREE.MathUtils.smoothstep(arrival,0,1);
    root.scale.setScalar(size*(.68+.32*a));
    root.position.y = .046*Math.sin(time*1.23) - .28*(1-a);
    root.rotation.set(pitch + turn*.087 + pointer.y*.079,
      yaw + .42*(1-a) + turn*.24 + pointer.x*.135 + .043*Math.sin(time*.83), roll);
    animate(a,time);
  };
  return group;
}
