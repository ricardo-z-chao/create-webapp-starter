import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { findPackageRoot } from '../src/utils/paths';

describe('findPackageRoot', () => {
  const expectedRoot = path.resolve(import.meta.dirname, '..');

  it('resolves the package root by default', () => {
    const root = findPackageRoot();
    expect(root).toBe(expectedRoot);
    expect(fs.existsSync(path.join(root, 'package.json'))).toBe(true);
  });

  it('resolves the package root from nested subdirectories (e.g. src/utils or dist)', () => {
    expect(findPackageRoot(path.join(expectedRoot, 'src', 'utils'))).toBe(expectedRoot);
    expect(findPackageRoot(path.join(expectedRoot, 'dist'))).toBe(expectedRoot);
  });

  it('throws when no package.json exists up to the filesystem root', () => {
    const fsRoot = path.parse(expectedRoot).root;
    expect(() => findPackageRoot(fsRoot)).toThrow('Could not locate package.json');
  });
});
