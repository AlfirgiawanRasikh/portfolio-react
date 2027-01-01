import * as THREE from 'three';
import { batchFittings, workshop } from './workModels';
import { starPoints } from '../components/star';

const blue = 0x275add, navy = 0x102563, dark = 0x070e38;
const brass = 0xf5a629, gold = 0xffd368, red = 0xf3372d, ivory = 0xffefc9;
const half = Math.PI / 2;

function arch(radius, bottom) {
  const shape = new THREE.Shape();
  shape.moveTo(-radius, bottom);
  shape.lineTo(radius, bottom);
  shape.lineTo(radius, 0);
  shape.absarc(0, 0, radius, 0, Math.PI);
  shape.closePath();
  return shape;
}

export function buildMailbox() {
  const stage = new THREE.Group();
  const { box, disk, mesh, compact } = workshop();
  const joint = (parent, x, y, z) => {
    const part = new THREE.Group();
    part.position.set(x,y,z);
    parent.add(part);
    return part;
  };
  function cast(parent, shape, color, z, depth, bevel = .016) {
    return mesh(parent, new THREE.ExtrudeGeometry(shape, {
      depth, curveSegments: compact ? 16 : 28, bevelSegments: compact ? 2 : 3, bevelSize: bevel, bevelThickness: bevel,
    }), color, 0, 0, z);
  }
  const star = new THREE.Shape(starPoints.map(([x,y]) => new THREE.Vector2(x,y)));
  const body = joint(stage,0,0,0);
  // A hollow barrel with a recessed lining and two rolled brass edges.
  function rim(radius, bottom, inset, z, depth, color) {
    const shape = arch(radius,bottom);
    shape.holes.push(arch(radius-inset,bottom+inset));
    cast(body,shape,color,z,depth);
  }
  cast(body,arch(.89,-1.02),navy,-1.29,.12,.05);
  rim(.9,-1.03,.105,-1.22,2.38,blue);
  rim(.77,-.90,.046,-1.16,2.32,dark);
  rim(.933,-1.064,.163,1.115,.094,gold);
  rim(.925,-1.058,.05,-1.20,.06,brass);
  box(body,navy,0,-1.09,0,1.96,.16,2.53,.065);
  box(body,brass,0,-1.184,0,1.8,.055,2.34);
  disk(body,navy,0,-1.295,0,.5,.18);
  disk(body,brass,0,-1.42,0,.39,.1);
  disk(body,blue,0,-1.59,0,.29,.25);
  disk(body,navy,0,-1.73,0,.4,.12);
  disk(body,brass,0,-1.81,0,.46,.09);

  const badge = joint(body,.918,-.448,-.27);
  badge.rotation.y = half;
  disk(badge,navy,0,0,.02,.329,.045).rotation.x = half;
  mesh(badge,new THREE.TorusGeometry(.312,.018,8,48),gold,0,0,.05);
  cast(badge,star,gold,.056,.055).scale.set(.242,.242,.24);
  for (const side of [-1,1]) {
    for(let row=0; row<3; row++) {
      const width = .44-.087*row;
      box(badge,gold,side*(.373+width/2),.082-.091*row,.017,width,.045,.03);
    }
  }

  const flag = joint(body,.994,-.415,.777);
  box(flag,red,0,.89,0,.094,1.8,.134);
  box(flag,red,0,1.594,-.327,.126,.48,.758,.06);
  for(const [x,r,color] of [[0,.19,navy],[.078,.147,gold],[.132,.079,brass]]) {
    disk(flag,color,x,0,0,r,.087).rotation.z=half;
  }

  const door = joint(body,0,-1,1.23);
  disk(door,brass,0,0,0,.085,2.065).rotation.z=half;
  const lid = joint(door,0,.933,0);
  cast(lid,arch(.877,-.91),navy,-.072,.117,.035);
  cast(lid,arch(.833,-.87),gold,-.096,.02);
  cast(lid,arch(.764,-.79),blue,-.119,.02);
  box(lid,brass,0,.9,0,.44,.101,.21);

  // The envelope is a separate rigid object. The flap sits over the folded seams.
  const letter = joint(body,0,0,0);
  box(letter,ivory,0,0,0,1.63,1.013,.098,.046);
  for(const sign of [-1,1]) {
    box(letter,0xe7b263,sign*.465,-.235,.05,.83,.02,.013).rotation.z = -sign*.552;
    for(let i=0;i<6;i++) {
      box(letter,i%2 ? red : blue,sign*.758,.393-i*.157,.055,.066,.085,.012,.004).rotation.z = -.45;
    }
  }
  const flap = new THREE.Shape();
  flap.moveTo(-.774,.473);
  flap.lineTo(.774,.473);
  flap.lineTo(0,-.13);
  flap.closePath();
  cast(letter,flap,0xe2aa56,.065,.017);
  cast(letter,flap,0xfff8df,.086,.016).position.y=.025;
  disk(letter,0xbe221d,0,-.087,.135,.188,.07).rotation.x=half;
  mesh(letter,new THREE.TorusGeometry(.154,.023,10,36),red,0,-.087,.173);
  const seal = cast(letter,star,gold,.183,.05);
  seal.scale.set(.116,.116,.2);
  seal.position.y=-.087;
  batchFittings(body, badge, flag, lid, letter);

  stage.userData.arrange = ({arrival,turn},time,pointer) => {
    const enter = THREE.MathUtils.smoothstep(arrival,0,1);
    const open = THREE.MathUtils.smoothstep(arrival,.25,.8);
    const send = THREE.MathUtils.smoothstep(arrival,.6,1);
    const drift = Math.sin(time*1.28);
    body.rotation.set(.23 + turn*.11 + pointer.y*.055, -.78 + (1-enter)*.77 + pointer.x*.12 + .035*drift, -.048);
    body.scale.setScalar(.74+.26*enter);
    body.position.set(.41,.22 + .047*drift - (1-enter)*.42,0);
    door.rotation.x = 1.68*open;
    flag.rotation.x = -1.36*(1-enter)-.13;
    letter.position.set(-.26*send,-.41+send*(.52+.086*Math.sin(time*1.67)),.56+1.475*send);
    letter.scale.setScalar(.71+.34*send);
    letter.rotation.set(-.14*send,.58*send,.32*send);
  };
  return stage;
}
