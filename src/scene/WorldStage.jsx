import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createPaperPlane, flyOverMountains, flyToLetter } from './paperFlight';
import { portalMotion } from '../motion/portalMotion';
import { buildBalance } from './balance';
import { buildKeys, travel } from './portalKeys';
import { buildCelestialObjects } from './celestialObjects';
import { workModel } from './workModels';
import { buildToolbox } from './toolbox';
import { buildMailbox } from './mailbox';
import { archiveFrames } from '../motion/archiveMotion';
import { buildExhibit, exhibits } from './projectModels';
import { buildLaunch } from './projectLaunch';
import { workFrames } from '../motion/workMotion';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { loadWinterRange } from './winterRange';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function emitPortfolioLoadingProgress(loaded, total) {
  window.dispatchEvent(new CustomEvent('portfolio:loading-progress', {
    detail: { loaded, total },
  }));
}

function emitPortfolioAssetsReady(detail = {}) {
  document.documentElement.dataset.portfolioAssetsReady = 'true';
  window.dispatchEvent(new CustomEvent('portfolio:assets-ready', { detail }));
}

const PALETTE = {
  navy: 0x08114f,
  blue: 0x2451b5,
  blueLight: 0x4589f7,
  cream: 0xfef1d0,
  paper: 0xe7d9b7,
  ink: 0x17151b,
  sage: 0x87927c,
  sageLight: 0xa8b18e,
  ochre: 0xb88f57,
  terracotta: 0xa66a4d,
  muted: 0x667a73,
};

const clamp = THREE.MathUtils.clamp;
const smooth = (current, target, amount) => current + (target - current) * amount;

function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.88,
    metalness: 0,
    flatShading: false,
    ...options,
  });
}

function addMesh(parent, geometry, mat, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addGroundShadow(parent, width, depth, opacity = 0.13) {
  const shadow = addMesh(
    parent,
    new THREE.CircleGeometry(1, 48),
    new THREE.MeshBasicMaterial({ color: PALETTE.ink, transparent: true, opacity, depthWrite: false }),
    [0, 0.015, -0.12],
    [-Math.PI / 2, 0, 0],
    [width, depth, 1],
  );
  shadow.renderOrder = 1;
  return shadow;
}

function makeLeafCluster(parent, position, scale = 1, color = PALETTE.sage) {
  const group = new THREE.Group();
  group.position.set(...position);
  group.scale.setScalar(scale);
  parent.add(group);
  const leafMaterial = material(color);
  const lightMaterial = material(PALETTE.sageLight);
  const blobs = [
    [-0.34, 0.04, 0, 0.48], [0.28, 0.12, 0.04, 0.52],
    [0.02, 0.42, 0, 0.55], [-0.52, 0.44, 0.02, 0.38],
    [0.5, 0.5, 0.02, 0.39], [-0.2, 0.78, 0, 0.34],
    [0.26, 0.82, 0.02, 0.35],
  ];
  blobs.forEach(([x, y, z, radius], index) => {
    const blob = addMesh(
      group,
      new THREE.IcosahedronGeometry(radius, 2),
      index % 3 === 0 ? lightMaterial : leafMaterial,
      [x, y, z],
      [0.12 * index, 0.2 * index, 0],
    );
    blob.userData.float = { baseY: y, amount: 0.018 + (index % 3) * 0.006, speed: 0.65 + index * 0.08, phase: index * 0.7 };
  });
  return group;
}

function makeTree(parent, position, scale = 1, style = 'round') {
  const tree = new THREE.Group();
  tree.position.set(...position);
  tree.scale.setScalar(scale);
  parent.add(tree);

  const trunk = material(PALETTE.terracotta);
  const branch = material(0x8b6248);
  addMesh(tree, new THREE.CylinderGeometry(0.12, 0.19, 1.9, 9), trunk, [0, 0.95, 0]);
  addMesh(tree, new THREE.CylinderGeometry(0.055, 0.085, 0.92, 7), branch, [-0.36, 1.65, 0], [0, 0, -0.52]);
  addMesh(tree, new THREE.CylinderGeometry(0.055, 0.075, 0.85, 7), branch, [0.36, 1.75, 0], [0, 0, 0.55]);

  if (style === 'birch') {
    const birch = material(0xe8e1ca);
    tree.children[0].material = birch;
    tree.children[0].scale.x = 0.74;
    tree.children[0].scale.z = 0.74;
    makeLeafCluster(tree, [-0.32, 2.25, 0], 0.72, 0x91a17a);
    makeLeafCluster(tree, [0.36, 2.45, 0.02], 0.68, 0xa7b48a);
    makeLeafCluster(tree, [0, 2.95, 0], 0.8, 0x9cad7e);
    makeLeafCluster(tree, [-0.55, 3.05, -0.02], 0.48, 0x82956f);
  } else {
    makeLeafCluster(tree, [0, 2.15, 0], 1.15, 0x879c70);
    makeLeafCluster(tree, [-0.62, 2.65, 0.04], 0.75, 0x9aaa79);
    makeLeafCluster(tree, [0.62, 2.62, -0.02], 0.76, 0x9aaa79);
    makeLeafCluster(tree, [0, 3.1, 0], 0.78, 0xaab88a);
  }

  addGroundShadow(tree, 1.1, 0.48, 0.1);
  return tree;
}

function makeFlower(parent, position, color = 0xc9898b, scale = 1) {
  const group = new THREE.Group();
  group.position.set(...position);
  group.scale.setScalar(scale);
  parent.add(group);
  const stemMat = material(0x637c5d);
  const petalMat = material(color);
  const centerMat = material(0xe4c78e);
  addMesh(group, new THREE.CylinderGeometry(0.018, 0.025, 0.44, 6), stemMat, [0, 0.22, 0]);
  for (let i = 0; i < 5; i += 1) {
    const angle = (i / 5) * Math.PI * 2;
    addMesh(group, new THREE.SphereGeometry(0.095, 10, 8), petalMat, [Math.cos(angle) * 0.09, 0.47, Math.sin(angle) * 0.09], [0, 0, 0], [1, 0.55, 0.8]);
  }
  addMesh(group, new THREE.SphereGeometry(0.055, 10, 8), centerMat, [0, 0.49, 0]);
  return group;
}

function makePath(parent, points, radius, color) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  const geometry = new THREE.TubeGeometry(curve, 72, radius, 8, false);
  const path = addMesh(parent, geometry, material(color), [0, 0, 0]);
  return path;
}

function buildAboutGarden() {
  const group = new THREE.Group();
  const hill = addMesh(group, new THREE.SphereGeometry(1, 42, 24), material(0x9ba581), [0, -0.12, -0.2], [0, 0, 0], [2.45, 0.42, 0.86]);
  hill.receiveShadow = true;
  const house = new THREE.Group();
  house.position.set(-0.2, 0.05, 0.1);
  group.add(house);
  const wall = material(PALETTE.cream);
  const roof = material(PALETTE.navy);
  const dark = material(PALETTE.ink);
  const wood = material(0x9b704c);
  addMesh(house, new THREE.BoxGeometry(1.65, 1.12, 1.28), wall, [0, 0.62, 0]);
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-1.02, 0);
  roofShape.lineTo(0, 0.88);
  roofShape.lineTo(1.02, 0);
  roofShape.lineTo(1.02, -0.12);
  roofShape.lineTo(-1.02, -0.12);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 1.48, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.045, bevelThickness: 0.045 });
  roofGeo.translate(0, 1.13, -0.74);
  addMesh(house, roofGeo, roof, [0, 0, 0]);
  addMesh(house, new THREE.BoxGeometry(0.34, 0.72, 0.055), dark, [-0.34, 0.39, 0.67]);
  addMesh(house, new THREE.BoxGeometry(0.31, 0.3, 0.06), material(PALETTE.blueLight), [0.42, 0.78, 0.67]);
  addMesh(house, new THREE.BoxGeometry(0.34, 0.33, 0.06), material(PALETTE.blueLight), [-0.77, 0.8, 0.67]);
  addMesh(house, new THREE.BoxGeometry(0.08, 0.43, 0.08), wood, [0.42, 0.78, 0.7]);
  addMesh(house, new THREE.BoxGeometry(0.4, 0.06, 0.08), wood, [0.42, 0.78, 0.7]);
  addMesh(house, new THREE.BoxGeometry(0.23, 0.76, 0.24), material(0xa95742), [0.58, 1.72, -0.42]);
  addMesh(house, new THREE.CylinderGeometry(0.06, 0.06, 0.2, 8), wood, [0.58, 2.16, -0.42]);
  addMesh(house, new THREE.BoxGeometry(0.62, 0.09, 0.18), wood, [-0.31, 0.03, 0.8]);
  makeTree(group, [1.75, -0.12, -0.15], 0.8, 'round');
  makeTree(group, [-1.8, -0.1, -0.35], 0.52, 'birch');
  makePath(group, [[-0.32, 0.015, 0.88], [-0.15, 0.01, 1.3], [0.45, 0.015, 1.72], [1.0, 0.015, 1.92]], 0.18, 0xc5b38f);
  makeFlower(group, [-1.15, 0.05, 0.85], 0xb97980, 0.74);
  makeFlower(group, [1.15, 0.04, 0.72], 0xe2c17e, 0.7);
  addGroundShadow(group, 2.3, 0.72, 0.12);
  group.userData.animate = (time) => {
    house.rotation.y = Math.sin(time * 0.18) * 0.025;
    group.children.forEach((child) => child.traverse?.((object) => {
      if (object.userData.float) {
        const data = object.userData.float;
        object.position.y = data.baseY + Math.sin(time * data.speed + data.phase) * data.amount;
      }
    }));
  };
  return group;
}

function buildExperienceArch() {
  const group = new THREE.Group();
  const archMat = material(PALETTE.cream, { roughness: 0.72 });
  const darkMat = material(PALETTE.blueLight, { emissive: PALETTE.blueLight, emissiveIntensity: 0.12 });
  const archPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.45, -0.75, 0), new THREE.Vector3(-1.45, 0.25, 0),
    new THREE.Vector3(-1.1, 1.18, 0), new THREE.Vector3(-0.15, 1.48, 0),
    new THREE.Vector3(0.8, 1.18, 0), new THREE.Vector3(1.25, 0.25, 0),
    new THREE.Vector3(1.25, -0.75, 0),
  ]);
  addMesh(group, new THREE.TubeGeometry(archPath, 72, 0.055, 10, false), archMat, [0, 0, 0]);
  const innerPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.08, -0.7, -0.12), new THREE.Vector3(-1.08, 0.24, -0.12),
    new THREE.Vector3(-0.76, 0.94, -0.12), new THREE.Vector3(0.02, 1.18, -0.12),
    new THREE.Vector3(0.76, 0.91, -0.12), new THREE.Vector3(0.91, 0.23, -0.12),
    new THREE.Vector3(0.91, -0.7, -0.12),
  ]);
  addMesh(group, new THREE.TubeGeometry(innerPath, 64, 0.018, 6, false), darkMat);
  for (let i = 0; i < 5; i += 1) {
    const t = 0.16 + i * 0.16;
    const point = archPath.getPoint(t);
    addMesh(group, new THREE.SphereGeometry(0.09, 18, 14), i % 2 ? darkMat : material(PALETTE.ochre), [point.x, point.y, 0.08]);
  }
  addMesh(group, new THREE.CylinderGeometry(0.025, 0.025, 0.48, 8), archMat, [-1.45, -0.95, 0]);
  addMesh(group, new THREE.CylinderGeometry(0.025, 0.025, 0.48, 8), archMat, [1.25, -0.95, 0]);
  addGroundShadow(group, 1.9, 0.36, 0.12);
  group.userData.animate = (time) => {
    group.rotation.y = Math.sin(time * 0.2) * 0.07;
    group.children.slice(3, 8).forEach((orb, index) => {
      orb.position.y += Math.sin(time * 0.8 + index) * 0.0009;
    });
  };
  return group;
}

function buildDeskOps() {
  const group = new THREE.Group();
  const frame = material(PALETTE.navy);
  const paper = material(PALETTE.cream);
  const muted = material(0xd6c9ad);
  const accent = material(PALETTE.blueLight, { emissive: PALETTE.blueLight, emissiveIntensity: 0.18 });
  addGroundShadow(group, 1.7, 0.6, 0.12);
  addMesh(group, new THREE.BoxGeometry(2.35, 1.55, 0.13), frame, [0, 0.82, 0]);
  addMesh(group, new THREE.BoxGeometry(2.17, 1.37, 0.04), paper, [0, 0.84, 0.09]);
  addMesh(group, new THREE.BoxGeometry(2.17, 0.19, 0.05), frame, [0, 1.42, 0.12]);
  for (let i = 0; i < 3; i += 1) {
    const x = -0.75 + i * 0.75;
    addMesh(group, new THREE.BoxGeometry(0.55, 0.37, 0.035), muted, [x, 1.08, 0.13]);
    addMesh(group, new THREE.BoxGeometry(0.32, 0.035, 0.025), frame, [x - 0.03, 1.12, 0.16]);
    addMesh(group, new THREE.SphereGeometry(0.045, 12, 10), i === 1 ? accent : material(PALETTE.sage), [x - 0.16, 0.96, 0.17]);
  }
  for (let i = 0; i < 4; i += 1) {
    addMesh(group, new THREE.BoxGeometry(1.72 - i * 0.13, 0.065, 0.025), muted, [-0.1, 0.73 - i * 0.16, 0.15]);
  }
  addMesh(group, new THREE.BoxGeometry(0.28, 0.52, 0.3), frame, [0.92, -0.16, -0.04]);
  addMesh(group, new THREE.BoxGeometry(1.25, 0.055, 0.62), muted, [0, -0.03, 0]);
  group.userData.animate = (time) => { group.rotation.y = Math.sin(time * 0.26) * 0.055; };
  return group;
}

function buildServerRack() {
  const group = new THREE.Group();
  const cabinet = new THREE.Group();
  group.add(cabinet);
  cabinet.rotation.set(.28, -.52, -.06);
  const navy = material(0x142575);
  const cream = material(0xffedc5);
  const gold = material(0xffb947);
  const dark = material(0x020833);
  const led = material(0x6dcfff, { emissive: 0x3fcfff, emissiveIntensity: .55 });
  const caseShape = new RoundedBoxGeometry(1.69, .46, 1.32, 2, .055);
  const slot = new RoundedBoxGeometry(1.46, .27, .035, 2, .035);
  const lamp = new THREE.SphereGeometry(.034, 10, 8);
  const vent = new THREE.BoxGeometry(.04, .13, .02);
  const drawers = [];
  for (let i = 0; i < 4; i++) {
    const tray = new THREE.Group();
    tray.position.y = (i - 1.5) * .55;
    cabinet.add(tray);
    drawers.push(tray);
    addMesh(tray, caseShape, i === 3 ? gold : cream);
    addMesh(tray, slot, dark, [0, 0, .66]);
    for (let j = 0; j < 3; j++) {
      addMesh(tray, lamp, j === 0 ? led : gold, [.36 + j * .105, 0, .683]);
    }
    for (let j = 0; j < 6; j++) addMesh(tray, vent, navy, [-.59 + j * .08, 0, .684]);
    addMesh(tray, new THREE.BoxGeometry(.018, .19, .82), navy, [.845, 0, .01]);
    addMesh(tray, new THREE.BoxGeometry(.026, .04, .54), gold, [.85, 0, .02]);
  }
  let start;
  group.userData.animate = (time, progress) => {
    start ??= time;
    const age = time - start;
    const spread = clamp((progress - .55) * 2, 0, 1);
    cabinet.rotation.y = -.55 + .18 * Math.sin(age * .76) + spread * .84 - 1.15 * Math.exp(-age * 3);
    cabinet.rotation.x = .32 + .055 * Math.sin(age) + spread * .22;
    cabinet.position.y = Math.sin(age * 1.46) * .075;
    drawers.forEach((drawer, i) => {
      const arrival = 1 - (1 - clamp((age - i * .115) / .8, 0, 1)) ** 3;
      drawer.scale.setScalar(arrival);
      drawer.position.y = (i - 1.5) * (.55 + .21 * spread) + (1 - arrival) * .83;
      drawer.position.z = .37 * spread * (i % 2 ? -1 : 1);
    });
    led.emissiveIntensity = .5 + .4 * Math.sin(time * 3);
  };
  return group;
}

function buildSignalObservatory() {
  const group = new THREE.Group();
  const cream = material(PALETTE.cream);
  const ink = material(PALETTE.navy);
  const signal = material(PALETTE.blueLight, { emissive: PALETTE.blueLight, emissiveIntensity: 0.42 });
  addGroundShadow(group, 1.8, 0.62, 0.12);
  addMesh(group, new THREE.CylinderGeometry(0.82, 0.98, 0.22, 48), cream, [0, -0.12, 0]);
  const rings = [];
  [0.62, 0.9, 1.18].forEach((radius, index) => {
    const ring = addMesh(group, new THREE.TorusGeometry(radius, 0.026, 8, 72), index === 1 ? signal : ink, [0, 0.42 + index * 0.11, 0], [Math.PI / 2.65, 0.12 * index, 0]);
    rings.push(ring);
  });
  addMesh(group, new THREE.CylinderGeometry(0.12, 0.19, 1.15, 10), cream, [0, 0.55, 0]);
  addMesh(group, new THREE.SphereGeometry(0.16, 16, 12), signal, [0, 1.17, 0]);
  for (let i = 0; i < 5; i += 1) {
    const h = 0.45 + (i % 3) * 0.2;
    addMesh(group, new THREE.BoxGeometry(0.12, h, 0.12), i % 2 ? cream : ink, [-0.9 + i * 0.42, h / 2 - 0.08, -0.2]);
  }
  group.userData.animate = (time) => {
    rings.forEach((ring, index) => { ring.rotation.z = time * (index % 2 ? -0.08 : 0.08) + index * 0.5; });
  };
  return group;
}

function buildCapabilitiesNetwork() {
  const group = new THREE.Group();
  const nodeMat = material(PALETTE.cream, { emissive: PALETTE.cream, emissiveIntensity: 0.08 });
  const activeMat = material(PALETTE.blueLight, { emissive: PALETTE.blueLight, emissiveIntensity: 0.4 });
  const lineMat = material(PALETTE.cream, { transparent: true, opacity: 0.34 });
  const positions = [
    [0, 0.85, 0], [-1.2, 0.3, 0.12], [1.15, 0.38, -0.12],
    [-0.7, -0.65, 0.1], [0.75, -0.7, 0.12], [0, -0.05, 0.55],
    [-1.65, -0.68, -0.1], [1.65, -0.5, -0.1], [0, 1.45, -0.14],
  ];
  const nodes = positions.map((position, index) => addMesh(group, new THREE.IcosahedronGeometry(index === 5 ? 0.2 : 0.12, 2), index % 3 === 0 ? activeMat : nodeMat, position));
  const links = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5], [1, 6], [2, 7], [0, 8], [5, 8], [3, 4]];
  links.forEach(([a, b]) => {
    const curve = new THREE.LineCurve3(new THREE.Vector3(...positions[a]), new THREE.Vector3(...positions[b]));
    const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(2));
    const line = new THREE.Line(geometry, lineMat);
    group.add(line);
  });
  group.userData.animate = (time) => {
    nodes.forEach((node, index) => {
      const baseY = positions[index][1];
      node.position.y = baseY + Math.sin(time * 0.7 + index * 0.8) * 0.045;
      const pulse = 1 + Math.max(0, Math.sin(time * 1.2 + index)) * 0.13;
      node.scale.setScalar(pulse);
    });
    group.rotation.y = Math.sin(time * 0.18) * 0.07;
  };
  return group;
}

function buildOpenBook() {
  const group = new THREE.Group();
  const cover = material(PALETTE.navy);
  const page = material(PALETTE.cream);
  const ink = material(PALETTE.ink);
  const gold = material(PALETTE.ochre);
  addGroundShadow(group, 2.6, 0.76, 0.2);
  addMesh(group, new THREE.BoxGeometry(2.6, 0.12, 1.72), cover, [0, -0.06, 0]);
  const leftPage = new THREE.Group();
  const rightPage = new THREE.Group();
  leftPage.position.set(0, 0.025, 0);
  rightPage.position.set(0, 0.025, 0);
  group.add(leftPage, rightPage);
  const pageShape = new THREE.Shape();
  pageShape.moveTo(0, 0);
  pageShape.quadraticCurveTo(0.7, 0.2, 1.22, 0.08);
  pageShape.lineTo(1.22, 1.42);
  pageShape.quadraticCurveTo(0.58, 1.26, 0, 1.34);
  pageShape.closePath();
  const pageGeo = new THREE.ShapeGeometry(pageShape, 24);
  const left = addMesh(leftPage, pageGeo, page, [0, 0, 0], [0, 0, 0]);
  left.rotation.x = -Math.PI / 2;
  left.rotation.y = Math.PI;
  left.position.set(-0.02, 0.08, -0.83);
  const right = addMesh(rightPage, pageGeo, page, [0, 0, 0], [0, 0, 0]);
  right.rotation.x = -Math.PI / 2;
  right.position.set(0.02, 0.08, -0.83);
  for (let i = 0; i < 4; i += 1) {
    addMesh(group, new THREE.BoxGeometry(0.45, 0.009, 0.018), gold, [-0.65 + i * 0.02, 0.11, -0.35 + i * 0.2], [0, 0, -0.04]);
    addMesh(group, new THREE.BoxGeometry(0.45, 0.009, 0.018), ink, [0.65 - i * 0.02, 0.11, -0.35 + i * 0.2], [0, 0, 0.04]);
  }
  addMesh(group, new THREE.BoxGeometry(0.07, 0.18, 1.68), cover, [0, 0.02, 0]);
  group.userData.animate = (time, progress = 0.5) => {
    const open = 0.15 + progress * 0.48 + Math.sin(time * 0.22) * 0.025;
    leftPage.rotation.y = open;
    rightPage.rotation.y = -open;
    group.rotation.y = Math.sin(time * 0.16) * 0.04;
  };
  return group;
}

function createAnchorScene({ selector, build, nominal = [4.8, 3.1], offset = [0, 0, 0], order = 0, fit = 0.86 }) {
  return { selector, build, nominal, offset, order, fit, group: null, element: null, current: new THREE.Vector3(), target: new THREE.Vector3(), currentScale: 0, targetScale: 0, fade: 0 };
}

export default function WorldStage() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    // Strict Mode may unmount this effect immediately. Only the surviving
    // mount should allocate a WebGL context and request the landscape.
    let cancelled = false;
    let dispose;
    queueMicrotask(() => {
      if (!cancelled) dispose = mountWorld(host);
    });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return <div ref={hostRef} className="world-stage" aria-hidden="true" />;
}

function mountWorld(host) {
    const touch = window.matchMedia('(pointer: coarse)').matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true, antialias: true, powerPreference: touch ? 'default' : 'high-performance',
      });
    } catch (error) {
      // Only reveal the legacy SVG landscape when WebGL truly cannot start.
      // The default state keeps it hidden, preventing a visible flash during FBX loading.
      document.documentElement.classList.add('world-stage-unavailable');
      emitPortfolioAssetsReady({ fallback: true, reason: 'webgl-unavailable' });
      console.warn('WebGL scene stage unavailable; enabling the static SVG fallback artwork.', error);
      const workshop = document.querySelector('.work-portal');
      const fallback = workshop && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? portalMotion(workshop) : null;
      return () => {
        fallback?.kill();
        document.documentElement.classList.remove('world-stage-unavailable');
      };
    }

    // Renderer is available: keep the legacy dune SVG hidden from the first frame.
    delete document.documentElement.dataset.portfolioAssetsReady;
    document.documentElement.classList.remove('world-stage-unavailable');
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-8.8, 8.8, 5, -5, 0.1, 80);
    camera.position.set(0, 0, 22);
    camera.lookAt(0, 0, 0);

    // Use a world-space clipping plane for the FBX mountains only. The plane
    // tracks the top edge of the About cover, so the DOM section physically
    // occludes the mountain range instead of fading it out or drawing it above.
    renderer.localClippingEnabled = true;
    const mountainCoverPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 100);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setClearColor(0x000000, 0);
    // Keep the painted atlas and directional lighting on phones without
    // drawing the mountain range a second time into a 1024px shadow map.
    renderer.shadowMap.enabled = !touch;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xfef1d0, 0x18224e, 2.1));
    const key = new THREE.DirectionalLight(0xfff0d2, 2.35);
    key.position.set(-5, 8, 10);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -12;
    key.shadow.camera.right = 12;
    key.shadow.camera.top = 12;
    key.shadow.camera.bottom = -12;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x8da9ff, 0.8);
    fill.position.set(6, 2, 6);
    scene.add(fill);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const anchors = [
      ...['.work-airship', '.experience-slide--1 .work-miniature', '.experience-slide--2 .work-miniature', '.experience-slide--3 .work-miniature']
        .map((selector, i) => createAnchorScene({
          selector, build: () => workModel(i), nominal: i ? [4.3, 3.9] : [4, 2.7], fit: 1,
        })),
      createAnchorScene({ selector: '.chapter-balance', build: buildBalance, nominal: [5.85, 3.05], fit: 1 }),
      createAnchorScene({ selector: '.hero-mountain-anchor', build: () => new THREE.Group(), nominal: [18, 7.5], offset: [0, 0, 0], order: 0, fit: 1 }),
      createAnchorScene({ selector: '.about-illustration', build: buildAboutGarden, nominal: [5.2, 3.2], offset: [0, 0, 0], order: 1, fit: 0.92 }),
      createAnchorScene({ selector: '.experience-world-anchor', build: buildExperienceArch, nominal: [2.8, 2.4], offset: [0, 0, 0], order: 2, fit: 1.15 }),
      createAnchorScene({ selector: '.featured-project-1 .featured-art-wrap', build: buildDeskOps, nominal: [3.0, 2.4], offset: [0, 0, 0], order: 3, fit: 1.15 }),
      createAnchorScene({ selector: '.featured-project-2 .featured-art-wrap', build: buildServerRack, nominal: [2.2, 2.8], offset: [0, 0, 0], order: 4, fit: 1.1 }),
      createAnchorScene({ selector: '.featured-project-3 .featured-art-wrap', build: buildSignalObservatory, nominal: [3.2, 2.6], offset: [0, 0, 0], order: 5, fit: 1.12 }),
      createAnchorScene({ selector: '.capabilities-world-anchor', build: buildCapabilitiesNetwork, nominal: [3.4, 2.3], offset: [0, 0, 0], order: 6, fit: 1.1 }),
      createAnchorScene({ selector: '.toolkit-model', build: buildToolbox, nominal: [5.4, 5.2], order: 6, fit: 1 }),
      createAnchorScene({ selector: '.projects-orbit', build: buildLaunch, nominal: [7, 6], fit: 1 }),
      createAnchorScene({ selector: '.letter-flight', build: buildMailbox, nominal: [6.4, 5], fit: 1 }),
      createAnchorScene({ selector: '.book-world', build: buildOpenBook, nominal: [3.0, 1.7], offset: [0, -0.05, 0], order: 7, fit: 1.15 }),
      ...Object.keys(exhibits).map(type => createAnchorScene({
        selector: `[data-project-model="${type}"]`, build: () => buildExhibit(type),
        nominal: [5.6, 4.13], order: 8, fit: 1,
      })),
    ];

    function mountAnchor(anchor) {
      try {
        anchor.group = anchor.build();
        anchor.group.visible = false;
        anchor.group.position.z = -0.25 - anchor.order * 0.025;
      } catch (error) {
        console.warn(`Could not create WebGL chapter scene for ${anchor.selector}.`, error);
        anchor.group = null;
      }
    }

    anchors.forEach((anchor) => {
      const element = document.querySelector(anchor.selector);
      if (!element) return;
      // The inline postbox scrolls with the page even on instant anchor jumps.
      if (reducedMotion && anchor.build === buildMailbox) return;
      anchor.element = element;
      // The opening needs only the range. Other chapters are built on approach.
      if (anchor.build === buildLaunch) return;
      if (element.dataset.projectModel || anchor.build === buildMailbox) {
        anchor.projectFrame = {};
        if (element.classList.contains('case-hero-art')) anchor.nominal = [4.45, 4.45];
      } else if (anchor.selector === '.hero-mountain-anchor') mountAnchor(anchor);
    });


    // Winter low-poly mountain range for the hero. The original SVG dunes remain
    // as a fallback until enough FBX models have loaded successfully.
    let winterLoadCancelled = false;
    const winterRequest = new AbortController();
    let winterTexture = null;
    let introEntered = false;
    let flightStart = Infinity;
    let onPortfolioIntroEnter = null;
    const heroMountains = anchors.find((anchor) => anchor.selector === '.hero-mountain-anchor');
    const mountainPlacements = [];
    let rangeSettled = false;
    let mergeTask;
    if (heroMountains?.group) {
      // On a return trip the user has already entered. This event can arrive
      // before the atlas loads, so subscribe before starting any requests.
      let startMountainReveal;
      onPortfolioIntroEnter = () => {
        introEntered = true;
        flightStart = gsap.ticker.time + .74;
        startMountainReveal?.();
      };
      window.addEventListener('portfolio:intro-enter', onPortfolioIntroEnter);
      const range = new THREE.Group();
      range.name = 'Winter mountain range';
      range.position.set(0, -3.72, -1.35);
      // Keep the entire range absent on the first paint. It becomes visible
      // only when the ordered left-to-right reveal is ready to begin.
      range.visible = false;
      heroMountains.group.userData.mountainRange = range;
      heroMountains.group.add(range);

      const mountainTextureUrl = '/models/winter-mountains/Textures/T_Mountains_winter_32.png';
      const textureLoader = new THREE.TextureLoader();
      const beginModelLoads = (meshes, atlasTexture) => {
        if (winterLoadCancelled) return;
        const atlas = atlasTexture || null;
        if (atlas) {
          atlas.colorSpace = THREE.SRGBColorSpace;
          atlas.magFilter = THREE.NearestFilter;
          atlas.minFilter = THREE.NearestFilter;
          atlas.generateMipmaps = false;
          atlas.wrapS = THREE.ClampToEdgeWrapping;
          atlas.wrapT = THREE.ClampToEdgeWrapping;
          atlas.needsUpdate = true;
        }

        const modelSpecs = [
          // Ten overlapping peaks create one continuous mountain skyline.
          // Heights are restrained so the mountain tops stay below the name.
          { file: 'Mountain_winter_001.fbx', x: -9.35, height: 5.15, z: -3.00, rotation: 0.10, peak: true, widthScale: 1.12 },
          { file: 'Mountain_winter_002.fbx', x: -7.25, height: 4.90, z: -3.05, rotation: -0.09, peak: true, widthScale: 1.14 },
          { file: 'Mountain_winter_003.fbx', x: -5.15, height: 5.35, z: -3.10, rotation: -0.13, peak: true, widthScale: 1.12 },
          { file: 'Mountain_winter_004.fbx', x: -3.05, height: 5.00, z: -3.12, rotation: 0.12, peak: true, widthScale: 1.14 },
          { file: 'Mountain_winter_005.fbx', x: -0.95, height: 5.25, z: -3.15, rotation: -0.07, peak: true, widthScale: 1.12 },
          { file: 'Mountain_winter_006.fbx', x: 1.15, height: 5.00, z: -3.15, rotation: 0.08, peak: true, widthScale: 1.14 },
          { file: 'Mountain_winter_007.fbx', x: 3.25, height: 5.30, z: -3.10, rotation: -0.10, peak: true, widthScale: 1.12 },
          { file: 'Mountain_winter_008.fbx', x: 5.35, height: 5.05, z: -3.05, rotation: -0.11, peak: true, widthScale: 1.14 },
          { file: 'Mountain_winter_009.fbx', x: 7.45, height: 4.90, z: -3.00, rotation: 0.08, peak: true, widthScale: 1.12 },
          { file: 'Mountain_winter_010.fbx', x: 9.55, height: 5.20, z: -2.95, rotation: 0.09, peak: true, widthScale: 1.14 },
          // Mid-distance snow shoulders overlap each mountain foot to close visible gaps.
          { file: 'Hill_winter_001.fbx', x: -8.4, height: 2.35, z: 0.22, rotation: 0.12, widthScale: 1.24 },
          { file: 'Hill_winter_002.fbx', x: -4.2, height: 2.45, z: 0.40, rotation: -0.08, widthScale: 1.24 },
          { file: 'Hill_winter_003.fbx', x: 0.0, height: 2.30, z: 0.52, rotation: 0.10, widthScale: 1.24 },
          { file: 'Hill_winter_004.fbx', x: 4.2, height: 2.40, z: 0.40, rotation: -0.09, widthScale: 1.24 },
          { file: 'Hill_winter_005.fbx', x: 8.4, height: 2.35, z: 0.22, rotation: 0.09, widthScale: 1.24 },
          // Foreground plateaus overlap the shoulders into a continuous snowy base.
          { file: 'Plateau_winter_001.fbx', x: -8.0, height: 1.60, z: 1.40, rotation: 0.05, widthScale: 1.28 },
          { file: 'Plateau_winter_002.fbx', x: -4.0, height: 1.68, z: 1.52, rotation: -0.04, widthScale: 1.28 },
          { file: 'Plateau_winter_003.fbx', x: 0.0, height: 1.72, z: 1.62, rotation: -0.04, widthScale: 1.28 },
          { file: 'Plateau_winter_004.fbx', x: 4.0, height: 1.66, z: 1.52, rotation: 0.04, widthScale: 1.28 },
          { file: 'Plateau_winter_005.fbx', x: 8.0, height: 1.58, z: 1.40, rotation: 0.05, widthScale: 1.28 },
        ];

        let loadedPeakCount = 0;
        let completedCount = 0;
        let revealStarted = false;
        emitPortfolioLoadingProgress(0, modelSpecs.length);

        const finishModelLoad = () => {
          completedCount += 1;
          emitPortfolioLoadingProgress(completedCount, modelSpecs.length);
          if (completedCount === modelSpecs.length) {
            heroMountains.element?.setAttribute('data-winter-models-ready', 'true');
            emitPortfolioAssetsReady({ fallback: loadedPeakCount < 5, loadedPeaks: loadedPeakCount });
          }
          startMountainReveal();
        };

        startMountainReveal = () => {
          if (revealStarted || !introEntered || completedCount !== modelSpecs.length) return;
          revealStarted = true;
          if (winterLoadCancelled) return;

          // If the FBX range failed to load, use the old illustration as a
          // deliberate fallback. It is never shown during a successful load.
          if (loadedPeakCount < 5) {
            document.documentElement.classList.add('world-stage-unavailable');
            return;
          }

          const world = heroMountains.element?.closest('.hero-world');
          world?.classList.add('has-winter-mountains');
          const ordered = [...mountainPlacements].sort((a, b) => a.userData.reveal.targetX - b.userData.reveal.targetX);
          const firstStart = gsap.ticker.time + (reducedMotion ? 0 : 0.42);

          // Only now reveal the 3D range. Every model remains display:none
          // until its own stagger slot, then grows and slides into place.
          range.visible = true;
          workScroll = undefined;
          ordered.forEach((placement, index) => {
            const reveal = placement.userData.reveal;
            reveal.startTime = firstStart + (reducedMotion ? 0 : index * 0.105);
            placement.visible = false;
            placement.position.set(reveal.startX, reveal.startY, reveal.targetZ);
            placement.scale.set(reveal.startScaleX, reveal.startScaleY, reveal.startScaleZ);
          });
        };

        const snow = new THREE.MeshStandardMaterial({
          map: atlas, color: atlas ? 0xffffff : 0xcbd4df,
          roughness: .96, metalness: 0, flatShading: true, side: THREE.DoubleSide,
          clippingPlanes: [mountainCoverPlane], clipShadows: false,
        });
        for (const spec of modelSpecs) {
          const geometry = meshes.get(spec.file);
          if (!geometry) {
            console.warn('Missing winter model:', spec.file);
            finishModelLoad();
            continue;
          }
          const model = new THREE.Mesh(geometry, snow);
          model.name = spec.file.replace('.fbx', '');
          model.castShadow = model.receiveShadow = true;

          // Normalize every FBX by its own bounds so models with different
          // authoring scales sit on the same virtual snow line.
          model.updateMatrixWorld(true);
          const bounds = new THREE.Box3().setFromObject(model);
          const size = bounds.getSize(new THREE.Vector3());
          const center = bounds.getCenter(new THREE.Vector3());
          if (!Number.isFinite(size.y) || size.y < 0.001) {
            console.warn(`Winter model has no usable vertical bounds: ${spec.file}`);
            finishModelLoad();
            continue;
          }
  
          const scale = spec.height / size.y;
          const normalized = new THREE.Group();
          normalized.name = `${model.name} normalized`;
          normalized.add(model);
          normalized.position.set(-center.x, -bounds.min.y, -center.z);
          normalized.rotation.y = spec.rotation || 0;
  
          const placement = new THREE.Group();
          placement.name = `${model.name} placement`;
          const widthScale = spec.widthScale || 1;
          const targetScaleX = scale * widthScale;
          // Leave a valley behind the traveller and the name.
          const targetScaleY = scale * (spec.peak ? .44 + Math.min(1, Math.abs(spec.x) / 8) * .37 : .68);
          const targetScaleZ = scale;
  
          // A loaded FBX must not flash at full size while the remaining
          // models load. Each placement starts truly invisible and is
          // enabled only when its left-to-right reveal time arrives.
          placement.visible = false;
          placement.position.set(spec.x - 1.55, -0.48, spec.z);
          placement.scale.set(targetScaleX * 0.018, targetScaleY * 0.018, targetScaleZ * 0.018);
          placement.userData.reveal = {
            targetX: spec.x,
            targetZ: spec.z,
            startX: spec.x - 1.55,
            startY: -0.48,
            startTime: null,
            duration: reducedMotion ? 0.001 : 0.82,
            startScaleX: targetScaleX * 0.018,
            startScaleY: targetScaleY * 0.018,
            startScaleZ: targetScaleZ * 0.018,
            targetScaleX,
            targetScaleY,
            targetScaleZ,
          };
          placement.add(normalized);
          range.add(placement);
          heroMountains.edgeFade = undefined;
          mountainPlacements.push(placement);
  
          if (spec.peak) loadedPeakCount += 1;
          finishModelLoad();
        }
      };

      const texture = textureLoader.loadAsync(mountainTextureUrl).then(atlas => {
        if (winterLoadCancelled) atlas.dispose();
        else winterTexture = atlas;
        return atlas;
      }).catch(error => {
        if (!winterLoadCancelled) console.warn('Winter mountain atlas unavailable.', error);
        return null;
      });
      Promise.all([loadWinterRange(winterRequest.signal), texture])
        .then(([meshes, atlas]) => beginModelLoads(meshes, atlas))
        .catch(error => {
          if (winterLoadCancelled) return;
          console.warn('Using the illustrated mountain fallback.', error);
          document.documentElement.classList.add('world-stage-unavailable');
          emitPortfolioAssetsReady({ fallback: true, loadedPeaks: 0 });
        });
    }

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const aboutChapter = document.querySelector('.about-chapter');
    const letter = document.querySelector('.letter-flight');
    const plane = !reducedMotion && letter && heroMountains?.group ? createPaperPlane() : null;
    if (plane) scene.add(plane);

    const heroExtent = document.querySelector('.hero-extent');
    // Retain one frame of the actual 3D range after the entrance. Native
    // compositing moves it behind the traveller while the plane stays live.
    const skyline = touch && !reducedMotion && heroExtent ? document.createElement('canvas') : null;
    const skylineContext = skyline?.getContext('2d');
    let skylineBox;
    let aboutTop;
    let workScroll;
    let mountainBox;
    let coverProgress = 1;
    const invalidateBounds = () => {
      mountainBox = null;
      workScroll = undefined;
      anchors.forEach(anchor => { anchor.box = null; });
    };
    const onRefresh = () => {
      invalidateBounds();
      alignStage(window.innerWidth, window.innerHeight);
    };
    ScrollTrigger.addEventListener('refresh', onRefresh);

    const onPointerMove = (event) => {
      if (reducedMotion) return;
      pointer.tx = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    let bufferWidth = 0, bufferHeight = 0, bufferRatio = 0;
    let followPage = false;
    const active = new Set();
    const launch = anchors.find(anchor => anchor.build === buildLaunch);
    // A fixed canvas has to catch up with every native swipe. Let the browser
    // move the miniatures with the document between poses. Extra space above
    // and below the viewport keeps the edges filled during a quick flick.
    function alignStage(width, height, resize = false) {
      const follow = touch && active.size > 0 && !active.has(heroMountains) &&
        !active.has(launch) && ![...active].some(a => workFrames.get(a.element)?.horizontal);
      if (!resize && followPage === follow) return;
      followPage = follow;
      host.classList.toggle('is-flowing', follow);
      host.style.height = follow ? height * 1.3 + 'px' : '';
      if (!follow) host.style.transform = '';
      camera.top = follow ? 6.5 : 5;
      camera.bottom = -camera.top;
      camera.left = -5 * width / Math.max(height, 1);
      camera.right = -camera.left;
      camera.updateProjectionMatrix();
    }
    const onResize = () => {
      invalidateBounds();
      const width = window.innerWidth;
      const height = window.innerHeight;
      const aspect = width / Math.max(height, 1);
      alignStage(width, height, true);
      // Mobile browser bars change height during a swipe. CSS already fills
      // the viewport, so update projection without reallocating every frame.
      const ratio = Math.min(window.devicePixelRatio || 1, touch || width < 760 ? 1.2 : 1.65);
      const heightChange = Math.abs(height - bufferHeight);
      if (width !== bufferWidth || ratio !== bufferRatio || heightChange > (touch ? bufferHeight * .2 : 0)) {
        renderer.setDrawingBufferSize(width, height, ratio);
        bufferWidth = width;
        bufferHeight = height;
        bufferRatio = ratio;
      }
      if (heroMountains) {
        const isCompact = width < 760 && width < height;
        heroMountains.nominal = isCompact ? [7.2, 7.5] : [18, 7.5];
        const mountainRange = heroMountains.group?.userData.mountainRange;
        if (mountainRange) mountainRange.scale.x = isCompact ? .48 : Math.max(1, aspect / 1.86);
      }
    };

    function updateAnchor(anchor, time, unitPerPixel) {
      if (!anchor.element?.isConnected || !anchor.group) return;
      if (anchor === heroMountains && coverProgress === 0) {
        anchor.group.visible = false;
        return;
      }
      const frame = anchor.projectFrame ?? workFrames.get(anchor.element);
      if (anchor.projectFrame) {
        // The orbit and copy animate independently of this normal-flow box.
        // Re-measure only on entry or refresh (including archive toggles).
        if (!anchor.box) {
          anchor.box = anchor.element.getBoundingClientRect();
          frame.origin = anchor.box.top + window.scrollY;
          frame.left = anchor.box.left;
          frame.width = anchor.box.width;
          frame.height = anchor.box.height;
        }
        frame.top = frame.origin - window.scrollY;
        frame.bottom = frame.top + frame.height;
        const progress = (window.innerHeight - frame.top) / (window.innerHeight + frame.height);
        frame.turn = reducedMotion ? 0 : progress - .5;
        // On narrow screens the mailbox sits below the headline. Let the
        // envelope clear its door while the whole chapter is still in view.
        const arrivalEnd = anchor.build === buildMailbox && window.innerWidth <= 760 ? .29 : .4;
        frame.arrival = reducedMotion ? 1 : clamp(progress / arrivalEnd, 0, 1);
      }
      if (!frame && anchor !== heroMountains) {
        if (!anchor.box) {
          const { top, left, width, height } = anchor.element.getBoundingClientRect();
          anchor.box = { origin: top + window.scrollY, left, width, height };
        }
        anchor.box.top = anchor.box.origin - window.scrollY;
        anchor.box.bottom = anchor.box.top + anchor.box.height;
      }
      const archive = archiveFrames.get(anchor.element);
      if (frame && archive?.origin != null) {
        // The toolkit follows the bottom edge of the paper until the final refresh.
        frame.top = archive.origin + archive.page.height - window.scrollY;
        frame.bottom = frame.top + frame.height;
      }
      const rect = frame ?? (anchor === heroMountains ? mountainBox : anchor.box);
      const width = window.innerWidth;
      const height = window.innerHeight;
      const margin = height * (touch ? .045 : .18);
      const intersects = rect.bottom > -margin && rect.top < height + margin &&
        (!frame || (rect.left < width && rect.left + rect.width > 0));
      if (!intersects) {
        anchor.group.visible = false;
        return;
      }

      const centerX = rect.left + rect.width * 0.5;
      const centerY = rect.top + rect.height * 0.5;
      const visibleWidth = Math.min(rect.width, width * 0.9);
      const visibleHeight = Math.min(rect.height, height * 0.9);
      const x = (centerX - width * 0.5) * unitPerPixel + anchor.offset[0];
      const y = (height * 0.5 - centerY) * unitPerPixel + anchor.offset[1];
      const scaleX = (visibleWidth * unitPerPixel) / anchor.nominal[0];
      const scaleY = (visibleHeight * unitPerPixel) / anchor.nominal[1];
      const scale = Math.min(scaleX, scaleY) * anchor.fit;

      if (frame) {
        anchor.group.visible = true;
        anchor.group.position.set(x, y, 0);
        const reveal = archive && anchor.projectFrame ? archive.page.reveal : 1;
        anchor.group.scale.setScalar(scale * reveal);
        if (reveal < 1) frame.arrival *= reveal;
        anchor.group.userData.arrange(frame, reducedMotion ? 0 : time, pointer);
        if (plane && anchor.element === letter) flyToLetter(plane, frame, time);
        return;
      }

      anchor.target.set(x, y, anchor.offset[2] - anchor.order * 0.025);
      if (anchor !== heroMountains || reducedMotion) anchor.current.copy(anchor.target);
      anchor.current.x = smooth(anchor.current.x, anchor.target.x, 0.095);
      anchor.current.y = smooth(anchor.current.y, anchor.target.y, 0.095);
      anchor.current.z = smooth(anchor.current.z, anchor.target.z, 0.095);
      anchor.currentScale = smooth(anchor.currentScale || scale, scale, 0.085);
      anchor.group.position.copy(anchor.current);
      anchor.group.scale.setScalar(anchor.currentScale);
      // Keep the mountain feet below the ridge even on tall, narrow screens.
      if (anchor === heroMountains && (touch || width < height)) {
        anchor.group.scale.y = scaleY * anchor.fit;
      }
      anchor.group.visible = true;

      const localProgress = clamp((height - rect.top) / (height + rect.height), 0, 1);
      const pointerAmount = reducedMotion ? 0 : 0.04;
      const idleAmount = reducedMotion ? 0 : 1;
      anchor.group.rotation.x = Math.sin(time * 0.17 + anchor.order) * 0.018 * idleAmount + pointer.y * pointerAmount;
      anchor.group.rotation.y = Math.sin(time * 0.14 + anchor.order * 0.7) * 0.035 * idleAmount + pointer.x * pointerAmount;
      if (!reducedMotion && anchor.group.userData.animate) anchor.group.userData.animate(time, localProgress);

      // Fade only when the hero anchor itself leaves the viewport. The About
      // cover does not change mountain opacity: its moving top edge occludes
      // mountain fragments through mountainCoverPlane in the render loop.
      const edgeFade = Math.min(
        clamp((rect.bottom + height * 0.12) / (height * 0.34), 0, 1),
        clamp((height * 1.12 - rect.top) / (height * 0.34), 0, 1),
      );
      if (edgeFade === anchor.edgeFade) return;
      anchor.edgeFade = edgeFade;
      anchor.group.traverse((object) => {
        if (!object.isMesh && !object.isLine) return;
        const mats = Array.isArray(object.material) ? object.material : [object.material];
        mats.forEach((mat) => {
          if (!mat) return;
          if (mat.userData.baseOpacity === undefined) mat.userData.baseOpacity = mat.opacity ?? 1;
          if (mat.userData.baseDepthWrite === undefined) mat.userData.baseDepthWrite = mat.depthWrite;
          if (mat.transparent || edgeFade < 0.99) {
            mat.transparent = true;
            mat.opacity = mat.userData.baseOpacity * edgeFade;
            mat.depthWrite = edgeFade > 0.995 ? mat.userData.baseDepthWrite : false;
          }
        });
      });
    }

    // Once the individual peaks stop moving, only their common parent moves.
    // Bake the final local transforms once and keep the shared atlas and shadows.
    function batchRange() {
      const range = heroMountains.group.userData.mountainRange;
      const meshes = [];
      const transform = new THREE.Matrix4();
      for (const placement of mountainPlacements) {
        const [normalized] = placement.children;
        const [model] = normalized.children;
        placement.updateMatrix();
        normalized.updateMatrix();
        transform.multiplyMatrices(placement.matrix, normalized.matrix);
        model.geometry.applyMatrix4(transform);
        meshes.push(model);
      }
      const combined = new THREE.Mesh(mergeGeometries(meshes.map(mesh => mesh.geometry)), meshes[0].material);
      combined.castShadow = combined.receiveShadow = true;
      range.clear().add(combined);
      meshes.forEach(mesh => mesh.geometry.dispose());
      mountainPlacements.length = 0;
    }

    const updateMountainReveal = (time) => {
      if (rangeSettled || !heroMountains.group.userData.mountainRange.visible) return;
      mountainPlacements.forEach((placement) => {
        const reveal = placement.userData.reveal;
        if (!reveal || reveal.startTime === null) return;

        const elapsed = time - reveal.startTime;
        if (elapsed < 0) {
          placement.visible = false;
          return;
        }

        placement.visible = true;
        const progress = clamp(elapsed / reveal.duration, 0, 1);
        if (progress === 1) reveal.startTime = null;
        const eased = 1 - Math.pow(1 - progress, 3);
        placement.position.x = reveal.startX + (reveal.targetX - reveal.startX) * eased;
        placement.position.y = reveal.startY * (1 - eased);
        placement.scale.set(
          reveal.startScaleX + (reveal.targetScaleX - reveal.startScaleX) * eased,
          reveal.startScaleY + (reveal.targetScaleY - reveal.startScaleY) * eased,
          reveal.startScaleZ + (reveal.targetScaleZ - reveal.startScaleZ) * eased,
        );
      });
      if (mountainPlacements.length && mountainPlacements.every(p => p.userData.reveal.startTime === null)) {
        rangeSettled = true;
        if (skylineContext) return;
        mergeTask = window.requestIdleCallback
          ? window.requestIdleCallback(batchRange, { timeout: 1500 })
          : window.setTimeout(batchRange, 100);
      }
    };

    function retainSkyline() {
      const source = renderer.domElement;
      const cropHeight = Math.round(source.height * mountainBox.height / window.innerHeight);
      skyline.width = source.width;
      skyline.height = cropHeight;
      skylineContext.drawImage(source, 0, source.height - cropHeight, source.width, cropHeight,
        0, 0, source.width, cropHeight);
      skylineBox = mountainBox;
      heroMountains.element.appendChild(skyline);
    }

    let workOnly = false;
    let clearedSky = false;
    let lastPose = 0;
    const render = (time) => {
      // In document space, only the miniature's pose needs a redraw.
      // Recenter immediately for large jumps, including index navigation.
      if (followPage && workScroll !== undefined &&
          Math.abs(window.scrollY - workScroll) < window.innerHeight * .12 &&
          time - lastPose < .032) return;
      if (workOnly || reducedMotion || (rangeSettled && active.has(heroMountains)) || (touch && !active.has(heroMountains))) {
        const still = workScroll === window.scrollY;
        const waitingForRange = active.has(heroMountains) && !rangeSettled && mountainPlacements.length;
        if (still && reducedMotion && !waitingForRange) return;
        const idleRate = workOnly || touch ? 30 : 60;
        if (still && time - lastPose < 1 / idleRate - .001) return;
        workScroll = window.scrollY;
        lastPose = time;
      }
      if (followPage) {
        host.style.transform = 'translate3d(0,' + (window.scrollY - .15 * window.innerHeight) + 'px,0)';
      }
      if (active.has(heroMountains)) {
        // The range is sticky until the paper has fully covered it. Cache
        // the geometry so SVG animation never forces layout on every tick.
        if (!mountainBox) {
          const { width, height, left } = heroMountains.element.getBoundingClientRect();
          aboutTop = aboutChapter.getBoundingClientRect().top + window.scrollY;
          if (skylineBox && (skylineBox.width !== width || skylineBox.height !== height)) skyline.remove();
          mountainBox = { width, height, left };
        }
        mountainBox.bottom = aboutTop - (reducedMotion ? window.scrollY : 0);
        mountainBox.top = mountainBox.bottom - mountainBox.height;
        coverProgress = clamp(1 - window.scrollY / aboutTop, 0, 1);
        updateMountainReveal(time);
      }
      pointer.x = smooth(pointer.x, pointer.tx, 0.035);
      pointer.y = smooth(pointer.y, pointer.ty, 0.035);
      const unitPerPixel = 10 / Math.max(window.innerHeight, 1);
      camera.position.x = pointer.x * 0.035;
      camera.position.y = -pointer.y * 0.025;
      camera.lookAt(camera.position.x, camera.position.y, 0);

      // The About panel enters from the bottom. Clip mountain geometry below
      // the panel's top edge, making the moving cover pass in front of the
      // mountains. This is an actual geometric occlusion, not an opacity fade.
      if (aboutChapter && active.has(heroMountains)) {
        if (plane) flyOverMountains(plane, time - flightStart, 1 - coverProgress, window.innerWidth, window.innerHeight);
        if (heroMountains.group && !reducedMotion) heroMountains.offset[1] = (1 - coverProgress) * 2.9;
        const frustumHeight = 10;
        const coverPlaneY = camera.position.y + (.5 - (aboutTop - window.scrollY) / window.innerHeight) * frustumHeight;
        mountainCoverPlane.constant = -coverPlaneY;
      } else {
        if (plane) plane.visible = false;
        // If the About section is unavailable (e.g. a standalone case-study
        // route), keep the hero range fully visible.
        mountainCoverPlane.constant = 100;
      }

      if (active.size === 1 && active.has(heroMountains)) {
        if (!coverProgress || (skyline?.isConnected && !plane?.visible)) {
          if (!clearedSky) renderer.clear();
          clearedSky = true;
          heroMountains.group.visible = false;
          return;
        }
        if (skylineContext && !skyline.isConnected && rangeSettled && window.scrollY <= 0 && aboutTop <= window.innerHeight + 1) {
          updateAnchor(heroMountains, time, unitPerPixel);
          const flying = plane?.visible;
          if (plane) plane.visible = false;
          renderer.render(scene, camera);
          retainSkyline();
          if (plane) plane.visible = flying;
        }
      }
      clearedSky = false;
      active.forEach((anchor) => {
        if (anchor === heroMountains && skyline?.isConnected) anchor.group.visible = false;
        else updateAnchor(anchor, time, unitPerPixel);
      });
      renderer.shadowMap.enabled = !touch && !workOnly;
      renderer.render(scene, camera);
    };

    // On touch screens, build the next illustration in idle time. Preparing
    // it must not hide the SVG fallback or add it to the running scene.
    const ordered = touch
      ? anchors.filter(a => a.element).sort((a, b) =>
        a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
      : [];
    const pending = new Map();
    function prepareNext(anchor) {
      if (!ordered.length) return;
      const next = ordered.slice(ordered.indexOf(anchor) + 1).find(item => !item.element.closest('details:not([open])'));
      if (!next || next.group || pending.has(next)) return;
      const prepare = () => {
        pending.delete(next);
        if (next.group || document.hidden || !next.element.isConnected) return;
        mountAnchor(next);
        if (!next.group) return;
        renderer.compile(next.group, camera, scene);
        next.group.traverse(part => {
          if (part.material?.map?.isCanvasTexture) renderer.initTexture(part.material.map);
        });
        // The balance and airship enter in quick succession. Warm their
        // different shaders in separate idle slots during the opening.
        if (anchor === heroMountains && next.build === buildBalance) prepareNext(next);
      };
      // Some mobile browsers don't expose requestIdleCallback. Spread model
      // creation over the preceding chapter instead of the first visible frame.
      const task = window.requestIdleCallback ? window.requestIdleCallback(prepare) : window.setTimeout(prepare, 350);
      pending.set(next, task);
    }

    // Invisible children still cost matrix updates in Three. Cache each
    // miniature on its anchor and attach only the ones near the viewport.
    function activate(anchor) {
      if (!anchor.group) mountAnchor(anchor);
      if (!anchor.group || active.has(anchor)) return;
      anchor.element.dataset.worldReady = 'true';
      scene.add(anchor.group);
      active.add(anchor);
      prepareNext(anchor);
    }
    function deactivate(anchor) {
      if (!active.delete(anchor)) return;
      anchor.group.visible = false;
      scene.remove(anchor.group);
    }
    let passage;
    const portal = document.querySelector('.work-portal');
    let keys;
    let celestial;
    let flyers;
    const hideFlyers = () => {
      if (flyers) flyers.visible = false;
      flyers = null;
    };
    if (portal && !reducedMotion) {
      passage = portalMotion(portal, (phase, offset, strength, plunge, returning) => {
        if (active.size) return;
        if (strength <= 0) {
          if (flyers) renderer.clear();
          hideFlyers();
          return;
        }
        if (returning && !celestial) {
          celestial = buildCelestialObjects();
          scene.add(celestial);
        }
        if (!returning && !keys) {
          keys = buildKeys();
          scene.add(keys);
        }
        const group = returning ? celestial : keys;
        if (group !== flyers) {
          hideFlyers();
          flyers = group;
        }
        if (plane) plane.visible = false;
        camera.position.set(0, 0, 22);
        travel(group, window.innerWidth, window.innerHeight, phase, offset, strength, plunge, returning);
        // Portal objects float in empty space. No shadow pass is needed.
        renderer.shadowMap.enabled = false;
        renderer.render(scene, camera);
      }, () => {
        hideFlyers();
        if (!active.size) renderer.clear();
      });
    }
    const syncStage = () => {
      alignStage(window.innerWidth, window.innerHeight);
      workOnly = active.size > 0 && [...active].every(anchor => anchor.group.userData.arrange);
      workScroll = undefined;
      host.classList.toggle('is-showing-work', [...active].some(anchor => anchor.group.userData.arrange));
      if (document.hidden || document.body.matches('.index-open, .portfolio-intro-open')) {
        gsap.ticker.remove(render);
        return;
      }
      if (active.size) {
        if (active.size === 1 && active.has(heroMountains) && !coverProgress) renderer.clear();
        hideFlyers();
        gsap.ticker.add(render);
      } else {
        gsap.ticker.remove(render);
        if (plane) plane.visible = false;
        if (passage?.isActive) passage.resume();
        else renderer.clear();
      }
    };
    const visibility = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const anchor = entry.target === heroExtent ? heroMountains : anchors.find(item => item.element === entry.target);
        if (entry.isIntersecting) {
          anchor.box = null;
          activate(anchor);
        } else deactivate(anchor);
      }
      syncStage();
    }, { rootMargin: '180px 0px' });
    for (const anchor of anchors) {
      // The sticky sky remains in the viewport behind the whole About chapter.
      if (anchor.element && anchor.build !== buildLaunch) {
        visibility.observe(anchor === heroMountains ? heroExtent : anchor.element);
      }
    }
    // The cover is sticky during the hand-off from the portal. An ordinary
    // intersection observer would take the canvas away from the incoming keys.
    let launchTrigger;
    if (launch.element && portal) {
      const orbit = launch.element;
      const cover = orbit.closest('.projects-cover');
      const frame = {};
      workFrames.set(orbit, frame);
      const positionLaunch = self => {
        const travel = window.scrollY - frame.landing;
        const progress = reducedMotion ? 1 : clamp(self.progress * frame.range, 0, 1);
        const position = THREE.MathUtils.smoothstep(progress, 0, 1);
        const scale = reducedMotion ? 1 : .025 + .975 * (1 - (1-progress)**2);
        frame.width = frame.w * scale;
        frame.height = frame.h * scale;
        frame.left = window.innerWidth/2 + frame.dx * position - frame.width/2;
        frame.top = window.innerHeight/2 + frame.dy * position - frame.height/2
          - (reducedMotion ? travel : Math.max(0,travel));
        frame.bottom = frame.top + frame.height;
        frame.turn = reducedMotion ? 0 : Math.max(0,travel/window.innerHeight);
        frame.arrival = progress;
        if (Boolean(self.isActive) === active.has(launch)) return;
        if (self.isActive) activate(launch);
        else deactivate(launch);
        syncStage();
      };
      launchTrigger = ScrollTrigger.create({
        trigger: '#projects',
        start: () => reducedMotion ? 'top bottom' : 'top ' + .295*(portal.offsetHeight - portal.querySelector('.portal-window').offsetHeight),
        end: () => 'top -' + cover.offsetHeight,
        onRefresh(self) {
          frame.w = orbit.offsetWidth;
          frame.h = orbit.offsetHeight;
          frame.dx = orbit.offsetLeft + frame.w/2 - window.innerWidth/2;
          frame.dy = orbit.offsetTop + frame.h/2 - window.innerHeight/2;
          frame.landing = self.end - cover.offsetHeight;
          frame.range = (self.end-self.start) / Math.max(1, .87 * (frame.landing-self.start));
          positionLaunch(self);
        },
        onUpdate: positionLaunch,
        onToggle: positionLaunch,
      });
    }
    if (!touch && !reducedMotion) window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', syncStage);
    const covers = new MutationObserver(syncStage);
    covers.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    onResize();
    document.documentElement.classList.add('world-stage-ready');

    return () => {
      winterLoadCancelled = true;
      skyline?.remove();
      winterRequest.abort();
      covers.disconnect();
      if (mergeTask !== undefined) {
        if (window.requestIdleCallback) window.cancelIdleCallback(mergeTask);
        else window.clearTimeout(mergeTask);
      }
      if (onPortfolioIntroEnter) window.removeEventListener('portfolio:intro-enter', onPortfolioIntroEnter);
      heroMountains?.element?.closest('.hero-world')?.classList.remove('has-winter-mountains');
      document.documentElement.classList.remove('world-stage-unavailable');
      visibility.disconnect();
      pending.forEach(task => {
        if (window.requestIdleCallback) window.cancelIdleCallback(task);
        else window.clearTimeout(task);
      });
      launchTrigger?.kill();
      if (launch.element) workFrames.delete(launch.element);
      ScrollTrigger.removeEventListener('refresh', onRefresh);
      passage?.kill();
      gsap.ticker.remove(render);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', syncStage);
      anchors.forEach(anchor => {
        if (anchor.element) delete anchor.element.dataset.worldReady;
        if (anchor.group && !anchor.group.parent) scene.add(anchor.group);
      });
      scene.traverse((object) => {
        if (object.isInstancedMesh) object.dispose();
        object.geometry?.dispose();
        if (object.material) {
          const mats = Array.isArray(object.material) ? object.material : [object.material];
          mats.forEach((mat) => {
            if (mat.map?.isCanvasTexture) mat.map.dispose();
            mat.dispose();
          });
        }
      });
      winterTexture?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      document.documentElement.classList.remove('world-stage-ready');
      document.documentElement.classList.remove('world-stage-unavailable');
    };
}
