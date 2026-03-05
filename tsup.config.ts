import { defineConfig } from 'tsup'

export default defineConfig([
  {
    entry: ['src/widget.ts'],
    format: ['iife'],
    globalName: 'CanonikaWidget',
    outDir: 'dist',
    minify: true,
    sourcemap: true,
    clean: true,
    outExtension: () => ({ js: '.min.js' }),
  },
  {
    entry: ['src/widget.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    outDir: 'dist',
    sourcemap: true,
    clean: false,
  },
])
