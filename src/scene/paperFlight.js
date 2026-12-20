import * as THREE from 'three';

// The wings, folded spine and printed bands form one double-sided mesh.
// Colours are baked into the vertices to keep the paper crisp in the night sky.
export function createPaperPlane() {
  const vertices = [];
  const colours = [];
  const triangle = (a, b, c, tint, shade) => {
    vertices.push(...a, ...b, ...c);
    const bright = new THREE.Color(tint);
    const shadow = new THREE.Color(shade);
    colours.push(...bright.toArray(), ...shadow.toArray(), ...bright.toArray());
  };
  const nose = [1.14, 0, 0];
  const keel = [-1.04, 0, -.64];
  for (const side of [-1, 1]) {
    const tail = [-.97, side * .98, .24];
    const fold = [-.51, side * .09, 0];
    const point = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const seam = point(fold, tail, .025);
    const band = (from, to, tint, shade) => {
      const a = point(tail, nose, from);
      const b = point(seam, nose, from);
      const c = point(seam, nose, to);
      const d = point(tail, nose, to);
      triangle(a, b, c, tint, shade);
      triangle(a, c, d, tint, tint);
    };
    const paper = side > 0 ? '#ffdf99' : '#fff8dd';
    band(0, .055, paper, '#eabd7c');
    band(.055, .074, '#3158ac', '#142467');
    band(.074, .105, paper, paper);
    band(.105, .115, '#b47231', '#ffcd70');
    band(.115, .32, paper, side > 0 ? '#dd9441' : '#bfd6f7');
    triangle(nose, point(seam, nose, .32), point(tail, nose, .32), paper, side > 0 ? '#dd9441' : '#bfd6f7');
    triangle(nose, keel, fold, side > 0 ? '#ebae59' : '#90b7f0', '#203578');
    triangle(nose, fold, seam, '#3b4881', '#152969');
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  const plane = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.DoubleSide, toneMapped: false,
  }));
  plane.visible = false;
  plane.rotation.order = 'ZYX';
  return plane;
}

export function flyOverMountains(plane, elapsed, scroll, width, height) {
  plane.visible = elapsed >= 0 && scroll < .53;
  if (!plane.visible) return;
  const t = Math.min(1, elapsed / 3.05);
  const approach = 1 - Math.pow(1 - t, 2.5);
  const lift = Math.sin(t * Math.PI);
  const aspect = width / height;
  const drift = Math.max(0, elapsed - 3.05);
  const x = -.22 + .91 * approach + scroll * 1.07 + .014 * Math.sin(drift * .92);
  const restingY = Math.max(.48, Math.min(.67, 362 / height));
  const y = .76 - (.76 - restingY) * approach - .14 * Math.sin(approach * Math.PI * 1.9) * lift - scroll * scroll * .5;
  plane.position.set((x - .5) * 10 * aspect, (.5 - y) * 10, 7);
  plane.position.y += .075 * Math.sin(drift * 1.6);
  plane.rotation.set(-.79 + 1.24 * Math.sin(t * Math.PI * 2) * lift + .11 * Math.sin(drift * 1.22), -.12 + lift * .6,
    .32 + .42 * Math.cos(approach * Math.PI * 2) * (1 - t) + scroll * .62);
  plane.scale.setScalar(Math.min(1, aspect * 1.25) * (.64 + 1.15 * (1 - approach)) * (1 - scroll));
}

export function flyToLetter(plane, box, time) {
  const h = window.innerHeight;
  const unit = 10 / h;
  const t = box.arrival;
  const approach = 1 - Math.pow(1 - t, 3);
  const bank = Math.sin(t * Math.PI);
  const x = box.left + box.width * (.223 * approach - .046 * bank);
  const y = box.top + box.height * (.58 - .41 * approach - .11 * bank + .012*Math.sin(time*1.6));
  plane.position.set((x - window.innerWidth / 2) * unit, (h / 2 - y) * unit, 7);
  plane.rotation.set(-.81 + 1.35 * bank, -.12 - .85 * bank, .58 + .83 * bank);
  plane.scale.setScalar(box.width * unit * .071 * (.12 + .88 * approach + .36 * bank));
  plane.visible = t > 0 && box.bottom > 0;
}
