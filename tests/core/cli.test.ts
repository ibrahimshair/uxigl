import { describe, it, expect, afterEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CLI_PATH = path.resolve(process.cwd(), 'bin/cli.mjs');

describe('uxiGL CLI (bin/cli.mjs)', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop()!;
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('should display help banner and supported commands on "help"', () => {
    const output = execFileSync(process.execPath, [CLI_PATH, 'help'], {
      encoding: 'utf8',
    });

    expect(output).toContain('uxiGL');
    expect(output).toContain('init');
    expect(output).toContain('create');
    expect(output).toContain('doctor');
  });

  it('should run "doctor" health check cleanly', () => {
    const output = execFileSync(process.execPath, [CLI_PATH, 'doctor'], {
      encoding: 'utf8',
    });

    expect(output).toMatch(/Node|uxiGL|dist|ready|Doctor/i);
  });

  it('should scaffold UXIWorkspace.tsx on "init <target-file>"', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uxigl-cli-test-'));
    tempDirs.push(tmpDir);
    const targetFile = path.join(tmpDir, 'UXIWorkspace.tsx');

    execFileSync(process.execPath, [CLI_PATH, 'init', targetFile], {
      cwd: tmpDir,
      encoding: 'utf8',
    });

    expect(fs.existsSync(targetFile)).toBe(true);
    const content = fs.readFileSync(targetFile, 'utf8');
    expect(content).toContain('export function UXIWorkspace()');
    expect(content).toContain("from 'truncgil-uxigl'");
  });
});
