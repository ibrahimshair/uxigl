import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const PKG_ROOT = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, 'package.json'), 'utf8'));

describe('NPM Package Manifest & Distribution Contract (package.json)', () => {
  it('should declare valid library metadata, ESM/CJS entrypoints, and TypeScript declarations', () => {
    expect(pkg.name).toBe('truncgil-uxigl');
    expect(pkg.version).toMatch(/^\d+\.\d+\.\d+/);
    expect(pkg.type).toBe('module');
    expect(pkg.main).toBe('./dist/lib/uxigl.cjs');
    expect(pkg.module).toBe('./dist/lib/uxigl.js');
    expect(pkg.types).toBe('./dist/lib/types/index.d.ts');
  });

  it('should expose root and stylesheet subpath exports plus CLI binaries', () => {
    expect(pkg.exports['.']).toEqual({
      types: './dist/lib/types/index.d.ts',
      import: './dist/lib/uxigl.js',
      require: './dist/lib/uxigl.cjs',
    });
    expect(pkg.exports['./styles']).toBe('./dist/lib/style.css');
    expect(pkg.exports['./style.css']).toBe('./dist/lib/style.css');
    expect(pkg.exports['./uxu-tokens.css']).toBe('./dist/lib/style.css');

    expect(pkg.bin['truncgil-uxigl']).toBe('bin/cli.mjs');
    expect(pkg.bin['uxigl']).toBe('bin/cli.mjs');
    expect(fs.existsSync(path.join(PKG_ROOT, pkg.bin['uxigl']))).toBe(true);
  });

  it('should declare React 18+ peerDependencies and include dist/lib in published files', () => {
    expect(pkg.peerDependencies.react).toBeDefined();
    expect(pkg.peerDependencies['react-dom']).toBeDefined();
    expect(pkg.files).toContain('dist/lib');
    expect(pkg.files).toContain('bin');
  });

  it('should have non-empty built library artifacts in dist/lib', () => {
    const artifacts = [
      'dist/lib/uxigl.js',
      'dist/lib/uxigl.cjs',
      'dist/lib/style.css',
      'dist/lib/types/index.d.ts',
    ];

    artifacts.forEach((relPath) => {
      const fullPath = path.join(PKG_ROOT, relPath);
      expect(fs.existsSync(fullPath)).toBe(true);
      const stat = fs.statSync(fullPath);
      expect(stat.size).toBeGreaterThan(0);
    });
  });
});
