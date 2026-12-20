import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { Matrix4 } from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

// The original FBXs are build inputs outside public. Only the static
// triangle data reaches the browser. Keep every Float32 bit and triangle order.
export function packWinterRange(directory) {
  const loader = new FBXLoader();
  const counts = {};
  const buffers = [];
  for (const name of readdirSync(directory).filter(name => name.endsWith('.fbx')).sort()) {
    const bytes = readFileSync(join(directory, name));
    const model = loader.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
    model.updateMatrixWorld(true);
    const [mesh] = model.children;
    if (model.children.length !== 1 || !mesh?.isMesh || mesh.children.length ||
        !mesh.matrixWorld.equals(new Matrix4()) || mesh.geometry.index || mesh.geometry.groups.length) {
      throw new Error(`Expected one untransformed triangle mesh in ${name}`);
    }
    const { position, normal, uv } = mesh.geometry.attributes;
    counts[name] = position.count;
    for (const attribute of [position, normal, uv]) {
      if (attribute.count !== position.count || !(attribute.array instanceof Float32Array)) {
        throw new Error(`Unsupported vertex data in ${name}`);
      }
      buffers.push(Buffer.from(attribute.array.buffer, attribute.array.byteOffset, attribute.array.byteLength));
    }
  }
  const json = Buffer.from(JSON.stringify(counts));
  const header = Buffer.alloc(4 + Math.ceil(json.length / 4) * 4);
  header.writeUInt32LE(json.length);
  json.copy(header, 4);
  return gzipSync(Buffer.concat([header, ...buffers]));
}

export default function winterRange() {
  const id = 'virtual:winter-range';
  const devPath = '/@winter-range.bin';
  let directory;
  let dev;
  return {
    name: 'winter-range',
    configResolved(config) {
      directory = join(config.root, 'src/assets/models/winter-mountains');
      dev = config.command === 'serve';
    },
    resolveId(source) {
      if (source === id) return '\0' + id;
    },
    load(source) {
      if (source !== '\0' + id) return;
      if (dev) return `export default "${devPath}"`;
      const ref = this.emitFile({ type: 'asset', name: 'winter-range.bin', source: packWinterRange(directory) });
      return `export default import.meta.ROLLUP_FILE_URL_${ref}`;
    },
    configureServer(server) {
      let pack;
      server.watcher.on('all', (_, file) => {
        if (file.endsWith('.fbx')) pack = undefined;
      });
      server.middlewares.use(devPath, (_, res) => {
        pack ??= packWinterRange(directory);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.end(pack);
      });
    },
  };
}
