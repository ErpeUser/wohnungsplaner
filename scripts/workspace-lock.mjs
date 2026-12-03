// Serialize workspace mutations; every participating process retains its own lease.
import { closeSync, existsSync, lstatSync, mkdirSync, openSync, readFileSync, readdirSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const generatedRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'Wohnungsplaner_Generated');
const lockDirectory = path.join(generatedRoot, 'locks');
const lockPath = path.join(lockDirectory, 'workspace.lock');
const guardPath = path.join(lockDirectory, 'workspace.guard');
const tokenKey = 'WOHNPLANER_WORKSPACE_LOCK';
const localLeases = new Map();
const waitBuffer = new Int32Array(new SharedArrayBuffer(4));
function readOwner() {
  try { return JSON.parse(readFileSync(lockPath, 'utf8')); }
  catch { return null; }
}
function guarded(callback) {
  const deadline = Date.now() + 2000;
  let fd;
  while (fd === undefined) {
    try { fd = openSync(guardPath, 'wx', 0o600); }
    catch (error) {
      if (error.code !== 'EEXIST') throw error;
      if (Date.now() >= deadline) throw new Error('Workspace lease metadata is busy. Inspect ' + guardPath);
      Atomics.wait(waitBuffer, 0, 0, 10);
    }
  }
  try { writeFileSync(fd, String(process.pid)); return callback(); }
  finally { closeSync(fd); unlinkSync(guardPath); }
}

export function acquireWorkspaceLock(operation) {
  for (const directory of [generatedRoot, lockDirectory]) {
    if (existsSync(directory) && (!lstatSync(directory).isDirectory() || lstatSync(directory).isSymbolicLink())) {
      throw new Error('Unsafe workspace lock directory: ' + directory);
    }
  }
  mkdirSync(lockDirectory, { recursive: true });
  const inherited = process.env[tokenKey];
  const token = guarded(() => {
    let owner = readOwner();
    if (existsSync(lockPath) && (!inherited || owner?.token !== inherited)) {
      throw new Error('Workspace busy: ' + (owner?.operation ?? 'unidentified operation') +
        ' (PID ' + (owner?.pid ?? 'unknown') + '). Wait for the coordinator. ' +
        'After a crash, inspect all holder processes and their children before removing ' + lockPath);
    }
    if (!existsSync(lockPath)) {
      owner = { token: randomUUID(), pid: process.pid, operation, startedAt: new Date().toISOString() };
      writeFileSync(lockPath, JSON.stringify(owner) + '\n', { flag: 'wx', mode: 0o600 });
    }
    const holders = path.join(lockDirectory, 'workspace-' + owner.token);
    mkdirSync(holders, { recursive: true });
    const current = localLeases.get(owner.token);
    if (current) current.count += 1;
    else {
      const marker = path.join(holders, process.pid + '.json');
      writeFileSync(marker, JSON.stringify({ pid: process.pid, operation }) + '\n', { flag: 'wx', mode: 0o600 });
      localLeases.set(owner.token, { count: 1, marker, holders });
    }
    return owner.token;
  });
  process.env[tokenKey] = token;
  let released = false;
  return function release() {
    if (released) return;
    guarded(() => {
      const held = localLeases.get(token);
      if (!held) return;
      if (--held.count > 0) return;
      unlinkSync(held.marker);
      localLeases.delete(token);
      // A crashed parent leaves its marker. Never infer that its children stopped.
      if (readdirSync(held.holders).length === 0 && readOwner()?.token === token) {
        unlinkSync(lockPath);
        rmdirSync(held.holders);
      }
      if (process.env[tokenKey] === token) {
        if (inherited && inherited !== token) process.env[tokenKey] = inherited;
        else delete process.env[tokenKey];
      }
    });
    released = true;
  };
}
