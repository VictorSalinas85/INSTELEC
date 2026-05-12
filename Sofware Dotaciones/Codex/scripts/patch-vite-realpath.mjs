import fs from 'node:fs';
import path from 'node:path';

const file = path.resolve('node_modules/vite/dist/node/chunks/dep-Dq2t6Dq0.js');
const needle = 'function optimizeSafeRealPathSync() {\n';
const insert = 'function optimizeSafeRealPathSync() {\n  if (process.env.VITE_SKIP_WINDOWS_NET_USE === "1") {\n    safeRealpathSync = fs__default.realpathSync.native;\n    return;\n  }\n';

if (fs.existsSync(file)) {
  const source = fs.readFileSync(file, 'utf8');
  if (!source.includes('VITE_SKIP_WINDOWS_NET_USE')) {
    fs.writeFileSync(file, source.replace(needle, insert));
  }
}
