import * as THREE from 'three';
import { starPoints } from '../components/star';

// A second set of small objects for the workshop's flight paths. Build once
// on first approach. Each pair shares geometry and its metallic finishes.
export function buildCelestialObjects() {
  const objects = new THREE.Group();
  const paint = (color, metalness = .13) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness: .36 });
  const gold = paint(0xffb733, .36);
  const brass = paint(0xbc641d, .32);
  const ivory = paint(0xffedbf);
  const blue = paint(0x234dde, .26);
  const ice = paint(0x51d5f1, .24);
  const sphere = new THREE.SphereGeometry(1, 28, 18);

  function piece(parent, geometry, material, size = 1) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.setScalar(size);
    parent.add(mesh);
    return mesh;
  }

  function coin(outline) {
    return new THREE.ExtrudeGeometry(outline, {
      depth: .13, bevelSize: .028, bevelThickness: .04, bevelSegments: 3, curveSegments: 20,
    }).translate(0, 0, -.065);
  }
  const star = coin(new THREE.Shape(starPoints.map(([x,y]) => new THREE.Vector2(.52*x,.52*y))));
  const crescent = new THREE.Shape();
  crescent.moveTo(.24,.45);
  crescent.bezierCurveTo(-.61,.71, -.73,-.53, .06,-.49);
  crescent.quadraticCurveTo(.36,-.47, .48,-.16);
  crescent.bezierCurveTo(-.01,-.39, -.25,.25, .24,.45);
  const moon = coin(crescent);

  const charm = new THREE.Group();
  piece(charm, star, [gold, brass]);
  piece(charm, star, [ivory, gold], .73).position.z = .058;
  piece(charm, sphere, blue, .088).position.z = .134;

  const lunar = new THREE.Group();
  piece(lunar, moon, [ivory, gold]);
  piece(lunar, star, [gold, brass], .31).position.set(.28,.12,.03);

  const planet = new THREE.Group();
  piece(planet, sphere, blue, .345);
  const rings = new THREE.Group();
  rings.rotation.set(1.23,.06,-.32);
  planet.add(rings);
  piece(rings, new THREE.TorusGeometry(.54,.042,8,56), gold);
  piece(rings, new THREE.TorusGeometry(.635,.012,6,56), ivory);
  piece(planet, sphere, ice, .074).position.set(-.32,.35,.05);

  const crystal = new THREE.Group();
  const gem = piece(crystal, new THREE.OctahedronGeometry(.39), ice);
  gem.scale.y = 1.47;
  gem.rotation.y = .55;
  piece(crystal, new THREE.TorusGeometry(.398,.031,8,4), gold).rotation.set(Math.PI/2,0,-.55);
  for (const y of [-.53,.53]) piece(crystal, sphere, gold, .069).position.y = y;

  // Stagger each repeat on the opposite side of the dial.
  objects.add(charm, planet, lunar, crystal, planet.clone(), charm.clone(), crystal.clone(), lunar.clone());
  objects.visible = false;
  return objects;
}
