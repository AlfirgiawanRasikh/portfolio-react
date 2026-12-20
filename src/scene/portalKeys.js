import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Bevelled keys share their geometry. The lettering is printed once on setup.
export function buildKeys() {
  const keys = new THREE.Group();
  const shell = new RoundedBoxGeometry(1, 1, .42, 2, .09);
  const face = new THREE.PlaneGeometry(.85, .85);
  const inks = ['#ffd178', '#fceac4', '#356ee6', '#ffc14c', '#132875', '#fff1cb'];
  ['</>', '{ }', '↵', '*', '⌘', '#'].forEach((symbol, i) => {
    const key = new THREE.Mesh(shell, new THREE.MeshStandardMaterial({ color: inks[i], roughness: .65 }));
    const print = document.createElement('canvas');
    print.width = print.height = 128;
    const ctx = print.getContext('2d');
    ctx.fillStyle = inks[i];
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = i % 2 || i === 0 ? '#102273' : '#fff3cd';
    ctx.font = '600 ' + (i < 2 ? 50 : 78) + 'px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, 64, 60);
    const map = new THREE.CanvasTexture(print);
    map.colorSpace = THREE.SRGBColorSpace;
    const label = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map, toneMapped: false }));
    label.position.z = .213;
    key.add(label);
    keys.add(key);
  });
  keys.visible = false;
  return keys;
}

// One trip per object. The clear middle lane protects the text and link.
// Positions are in camera units, with the visible height equal to ten.
export function travel(group, width, height, phase, offset, strength, plunge, returning = false) {
  const ratio = width / height;
  const portrait = ratio <= 1;
  // The dial is wider than the workshop key on near-square displays.
  const lane = returning
    ? Math.min(.39, portrait ? ratio * .49 : .41 / ratio)
    : portrait ? .29 : Math.min(.35, .32 / ratio) + .045;
  group.visible = strength > 0;
  group.children.forEach((object, i) => {
    const t = (i / group.children.length + phase) % 1;
    const depth = t * t;
    const angle = t * 2.7 + i * 1.73;
    const side = i % 2 ? -1 : 1;
    const outward = lane + depth * (returning ? .64 - lane : .38);
    const lateral = .31 * Math.sin(t * 3.9 + i * 1.55 + .8);
    // Split the upper stream around the header crest on narrow screens.
    const across = returning && portrait && side > 0
      ? (i % 4 ? -.27 : .27) + .32 * lateral
      : lateral;
    const x = portrait ? across : side * outward;
    const y = portrait ? side * outward : lateral;
    const size = (.34 + 2.05 * depth) * Math.min(1, ratio * 1.55);
    // Taper the upward stream before it crosses the top of the night sky
    // into the book, which shares the same fixed canvas during entry.
    const edge = returning && portrait && y > 0 ? Math.max(0, (.47 - y) * 11) : 1;
    const scale = size * Math.min(edge, t * 9, (1 - t) * 7) * strength;
    const zoom = 1 + plunge * plunge * (2.4 + depth * 2);
    object.position.set(x * ratio * 10 * zoom, y * 10 * zoom + offset, 3 + t);
    object.rotation.set(.54 * Math.sin(angle * 3), .91 * Math.cos(angle * 2), .7 * Math.sin(angle * 2));
    object.scale.setScalar(scale * zoom);
  });
}
