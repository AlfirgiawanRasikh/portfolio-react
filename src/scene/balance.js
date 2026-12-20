import * as THREE from 'three';

// Shared sphere mesh with a different printed surface on each bob.
function glaze(index) {
  const print = document.createElement('canvas');
  print.width = 512;
  print.height = 256;
  const ctx = print.getContext('2d');
  ctx.fillStyle = ['#163da6', '#ffcb67', '#fff1cf'][index];
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = ['#fff2ce', '#8f4d17', '#132d8b'][index];
  if (index === 1) {
    for (const y of [109, 118, 135, 144]) ctx.fillRect(0, y, 512, 3);
  } else {
    for (let row = 0; row < 9; row++) {
      for (let x = (row % 2) * 16; x <= 512; x += 32) {
        ctx.beginPath();
        ctx.ellipse(x, 16 + row * 28, index ? 11 : 4, index ? 7 : 4, -.36, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
  }
  const map = new THREE.CanvasTexture(print);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  return new THREE.MeshStandardMaterial({ map, roughness: .38 });
}

export function buildBalance() {
  const group = new THREE.Group();
  const ball = new THREE.SphereGeometry(.5, 36, 24);
  const wire = new THREE.CylinderGeometry(.008, .008, 2.3, 6);
  const metal = new THREE.MeshBasicMaterial({ color: 0x19459a });
  const pin = new THREE.SphereGeometry(.045, 12, 8);
  const pivots = [-1, 0, 1].map((x, i) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.35, 0);
    const thread = new THREE.Mesh(wire, metal);
    thread.position.y = -1.15;
    const bob = new THREE.Mesh(ball, glaze(i));
    bob.position.y = -2.3;
    pivot.add(thread, bob, new THREE.Mesh(pin, metal));
    group.add(pivot);
    return { pivot, bob };
  });
  group.userData.animate = (time, progress) => {
    // One end lifts at a time. Their shared contact point is the rest position.
    const beat = time * 2.25 + progress * 4;
    const swing = .59 * Math.sin(beat);
    pivots[0].pivot.rotation.z = Math.min(0, swing);
    pivots[2].pivot.rotation.z = Math.max(0, swing);
    pivots.forEach(({ bob }, i) => { bob.rotation.y = beat * .16 + i; });
  };
  return group;
}
