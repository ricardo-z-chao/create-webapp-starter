import path from 'node:path';
import { defineConfig } from 'rollup';
import alias from '@rollup/plugin-alias';
import json from '@rollup/plugin-json';
import terser from '@rollup/plugin-terser';
import resolve from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';

export default defineConfig({
  input: 'src/index.ts',
  output: [
    {
      file: 'dist/bundle.js',
      format: 'esm',
      sourcemap: true,
    },
    {
      file: 'dist/bundle.min.js',
      format: 'esm',
      plugins: [terser()],
    },
  ],
  plugins: [
    alias({
      entries: [{ find: '@asset', replacement: path.resolve('asset') }],
    }),
    json(),
    resolve(),
    typescript({ sourceMap: true }),
  ],
});
