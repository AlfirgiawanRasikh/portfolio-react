import { starPoints } from '../components/star';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Batch only the fixed fittings of a single moving part. Keep the pivot,
// independently animated children, printed faces and metallic details intact.
export function batchFittings(...parents) {
  if (!window.matchMedia('(pointer: coarse)').matches) return;
  for (const parent of parents) {
    const pieces = parent.children.filter(part =>
      part.isMesh && !part.isInstancedMesh && !part.children.length &&
      part.material.metalness === .04 && !part.material.transparent &&
      part.material.side === THREE.FrontSide && !part.material.map);
    if (pieces.length < 4) continue;
    const geometry = mergeGeometries(pieces.map(part => {
      part.updateMatrix();
      const shape = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
      shape.applyMatrix4(part.matrix);
      shape.deleteAttribute('uv');
      const rgb = new Float32Array(shape.attributes.position.count * 3);
      for (let i = 0; i < rgb.length; i += 3) part.material.color.toArray(rgb, i);
      return shape.setAttribute('color', new THREE.BufferAttribute(rgb, 3));
    }));
    if (!geometry) continue;
    const paint = pieces[0].material.clone();
    paint.color.set(0xffffff);
    paint.vertexColors = true;
    parent.remove(...pieces);
    parent.add(new THREE.Mesh(geometry, paint));
  }
}

// Coordinates are local to each little stage. One unit is roughly a quarter
// of the window. Repeated pieces (keys, ribs, stripes) share their geometry.
export function workshop() {
  const compact = window.matchMedia('(pointer: coarse)').matches;
  const geometries = new Map();
  const materials = new Map();
  function mesh(parent, geometry, color, x, y, z) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({
      color, roughness: .56, metalness: color === gold ? .3 : .04,
    }));
    const part = new THREE.Mesh(geometry, materials.get(color));
    parent.add(part);
    part.position.set(x, y, z);
    return part;
  }
  function box(parent, color, x, y, z, w, h, d, r = .035) {
    const key = [w,h,d,r].join('/');
    if (!geometries.has(key)) geometries.set(key, r
      ? new RoundedBoxGeometry(w, h, d, compact ? 1 : 2, r)
      : new THREE.BoxGeometry(w, h, d));
    return mesh(parent, geometries.get(key), color, x, y, z);
  }
  function disk(parent, color, x, y, z, r, height) {
    const key = [r,height].join('/');
    if (!geometries.has(key)) geometries.set(key, new THREE.CylinderGeometry(r,r,height,compact ? 24 : 48));
    return mesh(parent, geometries.get(key), color, x, y, z);
  }
  function keycaps(parent, x, y, z, pitch, depth) {
    const keys = new THREE.InstancedMesh(
      new THREE.BoxGeometry(pitch * .87, .08, depth * .78),
      new THREE.MeshStandardMaterial({ roughness: .6 }), 33,
    );
    const position = new THREE.Matrix4();
    const color = new THREE.Color();
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 11; col++) {
        const i = row * 11 + col;
        keys.setMatrixAt(i, position.makeTranslation(x+(col-5)*pitch, y, z+(row-1)*depth));
        keys.setColorAt(i, color.set(i === 0 ? gold : (col > 8 || row === 2 ? blue : ink)));
      }
    }
    parent.add(keys);
  }
  return { box, disk, mesh, keycaps, compact };
}
const gold = 0xf5a629, honey = 0xffcc57, cream = 0xffedc2, shade = 0xc99761;
const blue = 0x224db9, ink = 0x101b58, dark = 0x080e31, sky = 0x80bdfb;
const ease = t => 1 - (1 - THREE.MathUtils.clamp(t,0,1)) ** 3;

function star(parent, x, y, z, radius, tools) {
  const shape = new THREE.Shape(starPoints.map(([u, v]) =>
    new THREE.Vector2(u * radius, v * radius)
  ));
  shape.closePath();
  return tools.mesh(parent, new THREE.ExtrudeGeometry(shape, {
    depth: .038, bevelSize: Math.min(.01, radius * .05), bevelThickness: .012, bevelSegments: 2,
  }), honey, x, y, z);
}

// Build a fluted envelope with a painted equatorial stripe. Its gores share
// one vertex-coloured mesh, including the narrow piping around the hull.
function airship(root, tools) {
  const { box, disk, mesh } = tools;
  const positions = [], colours = [], faces = [];
  const gores = 14;
  const ivory = new THREE.Color(cream);
  const belt = new THREE.Color(gold);
  const body = new THREE.Color(blue);
  const panel = new THREE.Color();
  const radius = a => .77 * Math.sin(a) * (1 + .15 * Math.cos(a));
  for (let g = 0; g < gores; g++) {
    const start = positions.length / 3;
    // Each seam sits slightly below its neighbours.
    for (let i = 0; i <= 56; i++) {
      const a = Math.PI * i / 56;
      const x = Math.cos(a) * 1.65;
      for (let j = 0; j <= 6; j++) {
        const theta = (g + j / 6) * 2 * Math.PI / gores;
        const seam = Math.sin(Math.PI * j / 6);
        const r = radius(a) * (.974 + .026 * seam);
        positions.push(x, r * Math.sin(theta), r * Math.cos(theta));
        panel.copy(g === 0 || g === gores - 1 ? body : ivory);
        if (i <= 4 || i >= 50 || i === 15 || i === 41) panel.copy(belt);
        if (i < 3 || i > 52) panel.set(ink);
        panel.multiplyScalar(.73 + .27 * seam);
        colours.push(panel.r,panel.g,panel.b);
        if (i && j) {
          const p = start + 7*i + j;
          faces.push(p-8,p-7,p, p-8,p,p-1);
        }
      }
    }
  }
  const hull = new THREE.BufferGeometry();
  hull.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
  hull.setAttribute('color', new THREE.Float32BufferAttribute(colours,3));
  hull.setIndex(faces);
  hull.computeVertexNormals();
  root.add(new THREE.Mesh(hull, new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.62 })));

  // Brass fittings, fins and the little cabin suspended below.
  for (const i of [15, 41]) {
    const a = Math.PI * i / 56;
    mesh(root, new THREE.TorusGeometry(radius(a),.016,6,48),gold,1.65*Math.cos(a),0,0).rotation.y = Math.PI/2;
  }
  const fin = new THREE.Shape();
  fin.moveTo(-1.66,0);
  fin.lineTo(-1.85,.77);
  fin.lineTo(-1.55,.72);
  fin.lineTo(-.93,.18);
  fin.lineTo(-.93,0);
  const rudder = new THREE.ExtrudeGeometry(fin, { depth:.052, bevelSize:.018, bevelThickness:.016, bevelSegments:2 });
  for (let i=0; i<4; i++) {
    const part = mesh(root,rudder,i % 2 ? gold : blue,0,0,0);
    part.rotation.x = i * Math.PI / 2;
  }
  for (const side of [-1,1]) {
    for (const z of [-.19,.19]) {
      box(root,shade,side*.455,-.82,z,.028,.55,.028,0).rotation.z = -side*.43;
    }
    box(root,gold,side*.32,-.86,.20,.018,.42,.02,0);
  }
  box(root,ink,.03,-1.13,0,.95,.33,.47,.12);
  box(root,gold,.03,-.99,0,1.05,.07,.52,.032);
  box(root,honey,.03,-1.26,0,.74,.056,.38,.022);
  for (let i=-2;i<=2;i++) disk(root,cream,.03+.15*i,-1.11,.239,.048,.025).rotation.x = Math.PI/2;
  star(root,.16,0,.79,.187,tools);
  for (const side of [-1,1]) {
    star(root,.16+side*.48,0,side===1?.758:.733,.068,tools);
  }
  const motor = disk(root,gold,-1.77,0,0,.11,.32);
  motor.rotation.z = Math.PI/2;
  const rotor = box(root,cream,-1.98,0,0,.063,.77,.11);
  disk(root,ink,-2,0,0,.083,.145).rotation.z = Math.PI/2;
  return (arrival, turn, t) => {
    const approach = ease(arrival);
    const depart = -turn;
    root.rotation.set(.12 + .08*Math.sin(t), -.34 + .19*Math.sin(t*.72) + .55 * depart,
      .14 + .048*Math.cos(t) - .45*(1-approach) + .27*depart);
    root.position.x = -.64 * (1-approach) + .76 * depart;
    root.scale.setScalar((.53 + .47*approach) * (1-.34*depart));
    rotor.rotation.x = t*5.2 + arrival*4;
  };
}

function computer(root, tools) {
  const { box, disk } = tools;
  const monitor = new THREE.Group();
  root.add(monitor);
  box(monitor, shade, 0,.4,-.44,2.49,1.93,1.19,.20);
  box(monitor, cream, 0,.4,.18,2.64,2.09,.78,.18);
  box(monitor, shade, 0,.49,.56,2.28,1.61,.14,.16);
  box(monitor, dark, 0,.49,.63,2.18,1.52,.14,.17);
  box(monitor, ink, 0,.49,.68,2.03,1.37,.10,.14);
  star(monitor,0,.48,.75,.37,tools);
  for (const [x,y] of [[-.75,.79],[.69,.27],[.53,.92]]) star(monitor,x,y,.74,.066,tools);
  box(monitor,blue,-.89,-.445,.58,.37,.085,.06);
  box(monitor,gold,.88,-.445,.58,.20,.10,.06);
  for(let i=0;i<7;i++) box(monitor,ink,-1.25,.82,.01-i*.126,.04,.47,.06,.012);
  box(root,ink,0,-.67,-.06,2.35,.16,1.34);
  box(root,cream,0,-.95,-.06,2.85,.5,1.77,.1);
  box(root,dark,.57,-.94,.83,1.21,.09,.055);
  disk(root,blue,-1.05,-.94,.86,.104,.065).rotation.x = Math.PI/2;
  const keyboard = box(root,shade,0,-1.24,1.48,2.68,.14,.89,.06);
  box(keyboard,cream,0,.078,0,2.66,.095,.88);
  tools.keycaps(keyboard,0,.161,0,.226,.236);
  batchFittings(root, monitor);
  return (a, turn, t) => {
    monitor.position.y = (1-ease((a-.24)*1.35))*1.08;
    keyboard.position.z = 1.48 + (1-ease(a*1.3))*.85;
    keyboard.rotation.x = .13;
    root.rotation.set(.29, .34 - turn*.92 + Math.sin(t)*.052, -.045);
  };
}

function storefront(root, tools) {
  const { box, disk } = tools;
  box(root, ink,0,-1.33,0,3.48,.24,2.02,.10);
  box(root, cream,0,-1.17,0,3.32,.14,1.91);
  box(root, blue,0,-.1,-.2,2.94,2.16,1.24,.10);
  box(root, dark,0,-.22,.44,2.65,1.73,.12);
  for (let i=0;i<3;i++) {
    box(root, i===0?blue:sky,(i-1)*.86,-.22,.51,.78,1.61,.045);
    box(root,cream,(i-1)*.86,.31,.56,.78,.044,.052);
  }
  for (const x of [-1.38,-.44,1.38]) box(root,cream,x,-.23,.53,.13,1.84,.19);
  box(root, gold,-.71,-.36,.62,.075,.26,.11);
  box(root, cream,.44,-.85,.57,1.74,.51,.16);
  box(root, gold,.46,-.57,.62,1.78,.089,.32);
  for (const [x,h] of [[.02,.42],[.47,.63],[.91,.34]]) {
    box(root, blue,x,-.52+h/2,.64,.387,h,.29);
    box(root,honey,x,-.52+h/2,.792,.066,h,.02);
  }
  const tent = new THREE.Group();
  root.add(tent);
  box(tent,ink,0,1.04,-.12,3.28,.24,1.74,.08);
  for(let i=-4;i<=4;i++){
    const color = i%2 ? cream : gold;
    box(tent,color,i*.36,.91,.42,.363,.12,1.49,.025).rotation.x = .39;
    box(tent,color,i*.36,.495,1.095,.365,.39,.19,.092);
  }
  const sign = box(tent,ink,0,1.39,-.02,1.87,.61,.19,.15);
  box(sign,cream,0,0,.10,1.75,.49,.05,.09);
  star(sign,0,0,.14,.142,tools);
  for (const side of [-1,1]) box(sign,blue,side*.48,0,.14,.41,.045,.04);
  const parcel = box(root,gold,-1.38,-.80,.95,.65,.60,.64,.06);
  box(parcel,cream,0,0,0,.121,.617,.66);
  box(parcel,ink,0,.046,0,.66,.061,.65);
  disk(parcel, cream,0,.317,0,.11,.04);
  batchFittings(root, tent, sign);
  return (a, turn, t) => {
    root.rotation.set(.22, -.35 - turn*.89 + .065*Math.sin(t), .015);
    tent.position.y = (1-ease((a-.18)*1.3)) * .95;
    tent.rotation.x = (1-ease(a*1.1)) * -.53;
    parcel.position.y = -.8 + (1-ease((a-.35)*1.72)) * 1.1;
    parcel.rotation.y = .32 + turn*1.6;
    sign.rotation.z = .042*Math.sin(t*1.7) + turn*.35;
  };
}

function laptop(root, tools) {
  const { box, disk } = tools;
  box(root,ink,-.15,-.93,0,3.42,.2,1.99,.10);
  box(root,cream,-.15,-.82,0,3.39,.105,1.99);
  tools.keycaps(root,-.15,-.75,-.243,.265,.257);
  box(root,shade,-.15,-.76,.56,1.01,.023,.52);
  const lid = new THREE.Group();
  lid.position.set(-.15,-.8,-.82);
  root.add(lid);
  box(lid,cream,0,1.14,0,3.4,2.3,.2,.10);
  box(lid,ink,0,1.14,.11,3.18,2.05,.10,.066);
  box(lid,blue,0,1.91,.17,3.06,.27,.027);
  [gold,cream,sky].forEach((color,i)=>disk(lid,color,-1.32+i*.16,1.92,.21,.045,.028).rotation.x=Math.PI/2);
  for(const side of [-1,1]) for(const arm of [-1,1])
    box(lid,cream,side*.62,1.04+arm*.16,.21,.5,.11,.091).rotation.z = -side*arm*.77;
  box(lid,honey,0,1.04,.21,.104,1.11,.08).rotation.z = -.32;
  const layers = [0,1,2].map(i=>{
    const layer = disk(root,blue,1.26,0,1.04,.526,.354);
    disk(layer, i===2?honey:cream,0,.178,0,.53,.063);
    box(layer,cream,0,0,.52,.17,.041,.036);
    return layer;
  });
  batchFittings(root, lid);
  return (a, turn, t) => {
    root.rotation.set(.30,.35-turn*.86+Math.sin(t)*.05,-.024);
    lid.rotation.x = -.13 + 1.46*(1-ease((a-.16)*1.37));
    layers.forEach((layer,i)=>{layer.position.y=-.98+i*.43+i*.37*(1-ease((a-.33)*1.7));});
  };
}

export function workModel(index) {
  const group = new THREE.Group();
  const model = new THREE.Group();
  group.add(model);
  const pose = [airship, computer, storefront, laptop][index](model, workshop());
  group.userData.arrange = (frame, time) => {
    const { turn, arrival } = frame;
    const t = time*.85 + index;
    pose(arrival,turn,t);
    model.position.y = .045 * Math.sin(t*1.3) - .36*(1-ease(arrival));
    if (index) model.scale.setScalar(.62 + .38*ease(arrival));
  };
  return group;
}
