import {bundle} from '@remotion/bundler';
import {join} from 'node:path';
const R = process.cwd();
console.log(await bundle({entryPoint: join(R, 'src/index.ts'), rootDir: R, publicDir: join(R, 'public'), symlinkPublicDir: true, enableCaching: true, outDir: join(R, 'out/paquete-c'), onProgress: () => {}}));
