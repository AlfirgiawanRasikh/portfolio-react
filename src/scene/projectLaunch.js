import * as THREE from 'three';
import { workshop } from './workModels';
import { starPoints } from '../components/star';

const ivory = 0xfff1d2, gold = 0xffb12d, amber = 0xe87a19, pale = 0xffdc82;
const navy = 0x0c1b58, cobalt = 0x265ace, glass = 0x15378c, ice = 0x92cdff;
const tau = 2 * Math.PI;

function group(parent, x = 0, y = 0, z = 0) {
  const node = new THREE.Group();
  parent.add(node);
  node.position.set(x, y, z);
  return node;
}

// Tangent contours give the enamel panels a continuous silhouette even
// where their colours change. All axial dimensions are local to the rocket.
function buildShip(parent, { mesh, disk, ball, torus }) {
  const hull = group(parent);
  function panel(colour, profile) {
    const points = profile.map(([r,y]) => new THREE.Vector2(r,y));
    mesh(hull, new THREE.LatheGeometry(points,64), colour, 0,0,0);
  }
  panel(navy, [[.382,-1.63],[.487,-1.62],[.445,-1.46],[.309,-1.29],[.28,-1.1]]);
  panel(gold, [[.504,-1.66],[.511,-1.62],[.49,-1.55]]);
  panel(cobalt, [[.367,-1.34],[.46,-1.31],[.565,-1.11],[.624,-.98]]);
  panel(gold, [[.624,-.98],[.655,-.9],[.68,-.82]]);
  panel(ivory, [[.68,-.82],[.737,-.59],[.77,-.31],[.777,-.065],[.763,.22],[.731,.47],[.676,.727],[.6,.98],[.556,1.09]]);
  panel(navy, [[.556,1.09],[.531,1.16]]);
  panel(gold, [[.531,1.16],[.467,1.304],[.359,1.52],[.225,1.738],[.089,1.924],[.042,1.969],[0,1.98]]);
  for (const [y,r] of [[-.82,.68],[1.155,.53],[-1.3,.46]]) {
    torus(hull, pale, 0,y,0,r,.021).rotation.x = Math.PI/2;
  }
  // Swept stabilizers with a curved leading edge and a clipped heel.
  const fin = new THREE.Shape();
  fin.moveTo(.493,-1.107);
  fin.lineTo(.716,-.277);
  fin.bezierCurveTo(1.187,-.516,1.427,-.942,1.416,-1.641);
  fin.quadraticCurveTo(1.391,-1.744,1.296,-1.636);
  fin.bezierCurveTo(1.096,-1.282,.905,-1.122,.493,-1.107);
  const finShape = new THREE.ExtrudeGeometry(fin, {
    depth:.136, bevelThickness:.064, bevelSize:.049, bevelSegments:4, curveSegments:12,
  });
  for (const angle of [0, Math.PI, -Math.PI/2, Math.PI/2]) {
    const mount = group(hull);
    mount.rotation.y = angle;
    if (angle === -Math.PI/2) {
      mount.scale.set(.8,.78,1);
      mount.position.y = -.36;
    }
    mesh(mount, finShape, cobalt, 0,0,-.068);
  }

  // Brass bezel, eight screws and a domed two-tone porthole.
  const port = group(hull,0,.22,.689);
  port.rotation.x = -.095;
  for (const [colour,r,z,d] of [[navy,.54,0,.144],[gold,.505,.088,.104],[navy,.381,.14,.061]]) {
    disk(port,colour,0,0,z,r,d).rotation.x=Math.PI/2;
  }
  torus(port,pale,0,0,.133,.481,.023);
  torus(port,amber,0,0,.153,.393,.021);
  for (let i=0;i<8;i++) {
    const a = i*tau/8;
    ball(port,navy,.438*Math.cos(a),.438*Math.sin(a),.15,.023);
  }
  ball(port,glass,0,0,.166,.352,.352,.137);
  ball(port,ice,-.116,.153,.278,.105,.044,.016).rotation.z=.635;
  ball(port,ivory,-.198,.057,.282,.032);
  for(let i=0;i<16;i++) {
    const a = i*tau/16;
    ball(hull,navy,.721*Math.sin(a),-.673,.721*Math.cos(a),.024);
  }
  const jet = group(hull,0,-1.64,0);
  disk(jet,amber,0,0,0,.482,.059);
  const flame = new THREE.LatheGeometry([[0,-1.31],[.163,-1.019],[.31,-.68],[.398,-.32],[.369,0]].map(v=>new THREE.Vector2(...v)),36);
  mesh(jet,flame,gold,0,0,0);
  ball(jet,pale,0,-.315,.219,.233,.536,.193);
  ball(jet,ivory,0,-.219,.332,.112,.301,.097);
  return { hull, jet };
}

function buildPlanet(parent, { mesh, torus }) {
  const planet = group(parent,-1.864,1.324,-1.1);
  // Latitude bands on the sphere keep the rings properly occluded at the back.
  const bands = [0,.715,.89,1,1.27,1.35,1.93,2.202,2.287,Math.PI];
  const palette = [pale, gold, ivory, gold, amber, gold, amber, pale, gold];
  palette.forEach((color,i) => {
    mesh(planet, new THREE.SphereGeometry(.617,48,7,0,tau,bands[i],bands[i+1]-bands[i]),color,0,0,0);
  });
  for(const [r,w,paint] of [[.788,.038,amber],[.866,.051,ivory],[.966,.016,pale]]) {
    torus(planet,paint,0,0,0,r,w).rotation.x=Math.PI/2;
  }
  return planet;
}

export function buildLaunch() {
  const tools = workshop();
  const { mesh } = tools;
  const globe = tools.compact ? new THREE.SphereGeometry(1,20,12) : new THREE.SphereGeometry(1,32,22);
  function ball(parent,color,x,y,z,w,h=w,d=w) {
    const part = mesh(parent,globe,color,x,y,z);
    part.scale.set(w,h,d);
    return part;
  }
  function torus(parent,color,x,y,z,radius,width) {
    return mesh(parent,new THREE.TorusGeometry(radius,width,tools.compact ? 6 : 10,tools.compact ? 44 : 80),color,x,y,z);
  }
  const scene = new THREE.Group();
  const ship = group(scene);
  const { hull, jet } = buildShip(ship, { ...tools, ball, torus });
  const sky = group(scene);
  const planet = buildPlanet(sky,{ mesh, torus });
  const moon = group(sky,2.172,-1.316,-.28);
  ball(moon,ice,0,0,0,.346);
  for (const [x,y,r] of [[-.123,.108,.083],[.106,-.138,.067],[.172,.039,.036]]) {
    ball(moon,0x5188dc,x,y,Math.sqrt(.346**2-x*x-y*y)-.018,r,r,.026);
  }

  const star = new THREE.ExtrudeGeometry(
    new THREE.Shape(starPoints.map(p=>new THREE.Vector2(...p))),
    {depth:.144,bevelSize:.038,bevelThickness:.044,bevelSegments:2},
  );
  const stars = [[-2.674,-.108,.152],[.164,2.255,.116],[2.638,.356,.18],[.87,-2.03,.11]].map(([x,y,k],i)=>{
    const part = mesh(sky,star,i%2 ? ivory : gold,x,y,-.4);
    part.scale.setScalar(k);
    return part;
  });
  // The plume shares the ship's local axes, even mid-turn at the portal.
  const vapour = group(ship,0,-2.66,-.184);
  vapour.rotation.z = .737;
  const clouds = [
    [0,0,.115],[-.128,-.142,.158],[-.309,-.247,.222],
    [-.534,-.24,.283],[-.737,-.133,.228],[-.868,.065,.158],[-.965,.259,.084],
  ].map(([x,y,r],i) => {
    const puff = ball(vapour,i%3 ? ivory : 0xbad7ff,x,y,.078*(i%2),r);
    return { puff, r };
  });

  scene.userData.arrange = ({ arrival, turn }, time, pointer) => {
    const lift = THREE.MathUtils.smoothstep(arrival,0,1);
    const sway = Math.sin(time*1.36);
    const thrust = Math.sin(time*6.1);
    const leave = Math.max(0,turn);
    ship.scale.setScalar(.94+.145*lift);
    ship.position.set(.315*lift + leave*.54, .276*lift+.05*sway+leave*.58, 0);
    ship.rotation.z = -.737 + .435*(1-lift) + .023*sway + .054*pointer.x;
    hull.rotation.set(-.075 + pointer.y*.083, -.148 + .133*pointer.x + .53*(1-lift) + .058*Math.sin(time*.82), 0);
    jet.scale.y = .807+.053*thrust+.024*Math.cos(time*9.3);
    sky.scale.setScalar(.86+.14*lift);
    planet.rotation.set(.312+.042*sway,.16,-.308+.041*Math.cos(time*.77));
    planet.position.y=1.324-.064*sway;
    moon.position.y=-1.316+.071*Math.sin(time*1.21+.58);
    stars.forEach((part,i)=>part.rotation.set(.07,.291*Math.sin(time*.89+i),i*.4+.12*sway));
    vapour.scale.setScalar(THREE.MathUtils.smoothstep(arrival,.23,.79));
    clouds.forEach(({puff,r},i)=>{
      puff.scale.setScalar(r*(1+.077*Math.sin(time*2.74-i)));
    });
  };
  return scene;
}
