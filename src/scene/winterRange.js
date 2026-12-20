import { BufferAttribute, BufferGeometry } from 'three';
import rangeUrl from 'virtual:winter-range';

// A padded JSON directory followed by aligned position/normal/uv arrays.
// All twenty meshes share one buffer, with no per-vertex reconstruction.
export async function loadWinterRange(signal) {
  const response = await fetch(rangeUrl, { signal });
  if (!response.ok) throw new Error(`Winter range HTTP ${response.status}`);
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const buffer = await new Response(stream).arrayBuffer();
  const size = new DataView(buffer).getUint32(0, true);
  const counts = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size)));
  let offset = 4 + Math.ceil(size / 4) * 4;
  const meshes = new Map();
  for (const [file, count] of Object.entries(counts)) {
    const geometry = new BufferGeometry();
    for (const [attribute, width] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      const values = new Float32Array(buffer, offset, count * width);
      geometry.setAttribute(attribute, new BufferAttribute(values, width));
      offset += values.byteLength;
    }
    meshes.set(file, geometry);
  }
  return meshes;
}
