import fs from 'node:fs';
import path from 'node:path';

export function findPackageRoot(startDir: string = import.meta.dirname): string {
  let currentDir = path.resolve(startDir);

  while (true) {
    if (fs.existsSync(path.join(currentDir, 'package.json'))) {
      return currentDir;
    }

    const parentDir = path.dirname(currentDir);
    if (parentDir === currentDir) {
      throw new Error(`Could not locate package.json starting from "${startDir}".`);
    }
    currentDir = parentDir;
  }
}
