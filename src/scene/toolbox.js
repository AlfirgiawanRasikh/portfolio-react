import * as THREE from 'three';
import { batchFittings, workshop } from './workModels';

const navy = 0x0c1955, ink = 0x060e36, blue = 0x285ad3, cornflower = 0x87bbff;
const amber = 0xf5a629, yellow = 0xffc843, brass = 0xbc6721, ivory = 0xffedc2;
const steel = 0xcadcf4, shadow = 0x607cbd;
const ease = value => 1 - (1 - THREE.MathUtils.clamp(value, 0, 1)) ** 3;

function pivot(parent, x = 0, y = 0, z = 0) {
  const part = new THREE.Group();
  parent.add(part);
  part.position.set(x, y, z);
  return part;
}

function caseBody(body, { box, disk }) {
  // Enamel shell with a recessed mouth and a separate hinged lid.
  box(body, yellow, 0, -1.16, 0, 3.35, 1.26, 1.61, .14);
  box(body, brass, 0, -1.73, 0, 3.33, .12, 1.6, .055);
  box(body, navy, 0, -.54, 0, 3.46, .17, 1.7, .07);
  box(body, ink, 0, -.45, 0, 3.12, .035, 1.39, .016);
  const lid = pivot(body, 0, -.48, -.76);
  box(lid, amber, 0, .81, 0, 3.43, 1.67, .29, .11);
  box(lid, brass, 0, .81, .145, 3.18, 1.39, .05);
  box(lid, navy, 0, .81, .17, 3.04, 1.25, .05);
  box(lid, navy, 0, .8, -.34, 1.32, .16, .15, .07);

  for (const s of [-1, 1]) {
    box(lid, steel, .59*s, .8, -.23, .13, .14, .26);
    box(body, navy, 1.18*s, -1.83, 0, .47, .14, 1.24, .06);
    box(body, brass, 1.17*s, -.87, .813, .39, .55, .07);
    box(body, steel, 1.17*s, -.78, .873, .32, .54, .1);
    box(body, shadow, 1.17*s, -.74, .939, .21, .19, .04);
    box(body, ivory, 1.17*s, -.63, .94, .35, .075, .08);
    disk(body, navy, 1.17*s, -.948, .938, .04, .04).rotation.x = Math.PI/2;
    box(body, navy, 1.67*s, -.97, 0, .08, .14, .84);
    for (const end of [-1, 1]) {
      box(body, brass, 1.67*s, -.98, end*.39, .1, .34, .15);
      box(body, amber, 1.13*s, -1.39 + end*.09, .8, .66, .063, .06);
    }
  }
  // Raised code insignia on the front.
  box(body, brass, 0, -1.15, .805, 1.4, .79, .08, .04);
  box(body, navy, 0, -1.12, .86, 1.34, .73, .1, .05);
  for (const s of [-1, 1]) for (const arm of [-1, 1]) {
    box(body, ivory, s*.357, -1.12 + arm*.092, .94, .306, .073, .055).rotation.z = -s*arm*.696;
  }
  box(body, yellow, 0, -1.12, .94, .078, .51, .058).rotation.z = -.32;
  return lid;
}

function spanner(part, { box, mesh }) {
  box(part, steel, 0, .83, 0, .32, 1.9, .2, .09);
  box(part, shadow, 0, .81, .1, .13, 1.36, .02);
  const jaw = new THREE.Shape();
  jaw.moveTo(-.24, .48);
  jaw.bezierCurveTo(-.8, .13, -.45, -.44, -.14, -.49);
  jaw.lineTo(.14, -.49);
  jaw.bezierCurveTo(.45, -.44, .8, .13, .24, .48);
  jaw.lineTo(.24, .015);
  jaw.lineTo(0, -.13);
  jaw.lineTo(-.24, .015);
  jaw.closePath();
  mesh(part, new THREE.ExtrudeGeometry(jaw, {
    depth: .19, bevelThickness: .04, bevelSize: .035, bevelSegments: 3, curveSegments: 12,
  }), steel, 0, 2.02, -.095);
}

function screwdriver(part, { disk, box }) {
  disk(part, steel, 0, .47, 0, .084, 1.32);
  disk(part, amber, 0, 1.02, 0, .276, .14);
  disk(part, navy, 0, 1.18, 0, .22, .26);
  disk(part, blue, 0, 1.86, 0, .318, 1.15);
  disk(part, yellow, 0, 2.43, 0, .326, .14);
  disk(part, navy, 0, 2.525, 0, .255, .06);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    box(part, navy, Math.sin(a)*.307, 1.85, Math.cos(a)*.307, .098, .88, .065).rotation.y = a;
  }
}

function terminal(part, { box, disk }) {
  box(part, blue, 0, 0, -.074, 1.79, 1.39, .29, .11);
  box(part, ivory, 0, 0, .06, 1.77, 1.37, .19, .09);
  box(part, navy, 0, -.108, .16, 1.6, .966, .06);
  [amber, blue, cornflower].forEach((color, i) => {
    disk(part, color, -.69 + i*.18, .483, .158, .059, .03).rotation.x = Math.PI/2;
  });
  for (const s of [-1, 1]) {
    box(part, ivory, -.308, -.094 + s*.12, .209, .41, .096, .061).rotation.z = -s*.72;
  }
  box(part, yellow, .242, -.333, .21, .466, .096, .061);
}

export function buildToolbox() {
  const tools = workshop();
  const group = new THREE.Group();
  const body = pivot(group);
  const lid = caseBody(body, tools);
  const left = pivot(body, -.83, -.45, .04);
  const right = pivot(body, .86, -.45, .04);
  const screen = pivot(body);
  spanner(left, tools);
  screwdriver(right, tools);
  terminal(screen, tools);
  batchFittings(body, lid, right, screen);

  // All parts ride the existing WorldStage ticker. Keep the hinge ahead of
  // the tools so they only emerge once the lid has cleared the opening.
  group.userData.arrange = ({ arrival, turn }, time) => {
    const lift = ease(arrival * 1.48);
    const open = THREE.MathUtils.smoothstep(arrival, .4, .81);
    const spread = ease((arrival - .63) / .37);
    const pop = ease((arrival - .7) / .3);
    const sway = .055 * Math.sin(time * 1.38);
    body.rotation.set(.27 + turn*.14, -.33 + .48*(1-lift) + turn*.26, -.06 + sway*.26);
    body.position.y = sway + .89*(1-open);
    body.scale.setScalar(.58 + .42*lift);
    lid.rotation.x = Math.PI/2 - 2.52*open;
    left.scale.setScalar(spread);
    right.scale.setScalar(spread);
    left.rotation.set(-.11, .21, .48*spread + sway*.42);
    right.rotation.z = -.46*spread + sway*.46;
    screen.scale.setScalar(pop);
    screen.position.set(.03, -.48 + pop*(1.62 + sway*1.5), .14);
    screen.rotation.set(-.13, .4 + .38*(1-pop), .17 + sway*.46);
  };
  return group;
}
