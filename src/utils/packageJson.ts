enum PackageType {
  ESM = 'module',
  CommonJS = 'commonjs',
}

export class PackageJson {
  private _name: string = '';

  private _version: string = '0.0.0';

  private _private: boolean = true;

  private _type: PackageType = PackageType.ESM;

  private _scripts: Record<string, string> = {};

  private _dependencies: Record<string, string> = {};

  private _devDependencies: Record<string, string> = {};

  addScript(name: string, command: string): this {
    this._scripts[name] = command;
    return this;
  }

  addDependency(pkg: string, version: string): this {
    this._dependencies[pkg] = version;
    return this;
  }

  addDevDependency(pkg: string, version: string): this {
    this._devDependencies[pkg] = version;
    return this;
  }

  private sortRecord(record: Record<string, string>): Record<string, string> {
    return Object.fromEntries(Object.entries(record).sort(([a], [b]) => a.localeCompare(b)));
  }

  private toJSON(): Record<string, unknown> {
    const result: Record<string, unknown> = {
      name: this._name,
      version: this._version,
      private: this._private,
      type: this._type,
    };

    if (Object.keys(this._scripts).length > 0) {
      result['scripts'] = this._scripts;
    }
    if (Object.keys(this._dependencies).length > 0) {
      result['dependencies'] = this.sortRecord(this._dependencies);
    }
    if (Object.keys(this._devDependencies).length > 0) {
      result['devDependencies'] = this.sortRecord(this._devDependencies);
    }

    return result;
  }

  stringify(space: number = 2): string {
    return `${JSON.stringify(this.toJSON(), null, space)}\n`;
  }

  get name(): string {
    return this._name;
  }
  set name(value: string) {
    this._name = value;
  }

  get version(): string {
    return this._version;
  }
  set version(value: string) {
    this._version = value;
  }

  get private(): boolean {
    return this._private;
  }
  set private(value: boolean) {
    this._private = value;
  }

  get type(): PackageType {
    return this._type;
  }
  set type(value: PackageType) {
    this._type = value;
  }

  get scripts(): Record<string, string> {
    return this._scripts;
  }

  get dependencies(): Record<string, string> {
    return this._dependencies;
  }

  get devDependencies(): Record<string, string> {
    return this._devDependencies;
  }
}
