import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const linuxDir = path.dirname(fileURLToPath(import.meta.url));
const repository = path.resolve(linuxDir, '..');
const outputParent = process.env.SHARKGPT_PACKAGE_OUTPUT
  ? path.resolve(process.env.SHARKGPT_PACKAGE_OUTPUT)
  : path.resolve(repository, '..', '..', 'outputs');
const packageName = 'SharkGPT-Linux-v1.0-x86_64';
const packageRoot = path.join(outputParent, packageName);
const siteRoot = path.join(packageRoot, 'site');

const entries = [
  'assistant.html', 'index.html', 'editions.html', 'errors.html',
  'app.js', 'answer-quality.js', 'error-catalog.js', 'error-codes.json', 'styles.css',
];

function octal(value, length) {
  return value.toString(8).padStart(length - 1, '0') + '\0';
}

function writeText(header, offset, length, value) {
  header.write(value, offset, Math.min(Buffer.byteLength(value), length), 'utf8');
}

function makeHeader(name, size, mode, type) {
  const header = Buffer.alloc(512);
  let base = name;
  let prefix = '';
  if (Buffer.byteLength(base) > 100) {
    let split = base.lastIndexOf('/');
    while (split > 0 && (Buffer.byteLength(base.slice(0, split)) > 155 || Buffer.byteLength(base.slice(split + 1)) > 100)) {
      split = base.lastIndexOf('/', split - 1);
    }
    if (split <= 0) throw new Error(`TAR USTAR path too long: ${name}`);
    prefix = base.slice(0, split);
    base = base.slice(split + 1);
  }
  writeText(header, 0, 100, base);
  header.write(octal(mode, 8), 100, 8, 'ascii');
  header.write(octal(0, 8), 108, 8, 'ascii');
  header.write(octal(0, 8), 116, 8, 'ascii');
  header.write(octal(size, 12), 124, 12, 'ascii');
  header.write(octal(0, 12), 136, 12, 'ascii');
  header.fill(0x20, 148, 156);
  header[156] = type === 'directory' ? 0x35 : 0x30;
  writeText(header, 257, 6, 'ustar\0');
  writeText(header, 263, 2, '00');
  writeText(header, 265, 32, 'root');
  writeText(header, 297, 32, 'root');
  writeText(header, 345, 155, prefix);
  const checksum = header.reduce((sum, byte) => sum + byte, 0);
  header.write(checksum.toString(8).padStart(6, '0'), 148, 6, 'ascii');
  header[154] = 0;
  header[155] = 0x20;
  return header;
}

async function walk(directory, relative = '') {
  const items = await readdir(directory, { withFileTypes: true });
  items.sort((a, b) => a.name.localeCompare(b.name));
  const result = [];
  for (const item of items) {
    const absolute = path.join(directory, item.name);
    const name = relative ? `${relative}/${item.name}` : item.name;
    if (item.isDirectory()) {
      result.push({ type: 'directory', absolute, name });
      result.push(...await walk(absolute, name));
    } else if (item.isFile()) {
      result.push({ type: 'file', absolute, name });
    }
  }
  return result;
}

function padBlock(buffer) {
  const padding = (512 - (buffer.length % 512)) % 512;
  return padding ? Buffer.concat([buffer, Buffer.alloc(padding)]) : buffer;
}

async function build() {
  await mkdir(outputParent, { recursive: true });
  await mkdir(packageRoot, { recursive: false });
  await mkdir(siteRoot, { recursive: true });
  for (const name of entries) {
    await cp(path.join(repository, name), path.join(siteRoot, name), { recursive: true });
  }
  await cp(path.join(repository, 'assets'), path.join(siteRoot, 'assets'), { recursive: true });
  await cp(path.join(repository, 'docs', 'codes-erreur.md'), path.join(siteRoot, 'docs-codes-erreur.md'));
  await cp(path.join(linuxDir, 'launcher.py'), path.join(packageRoot, 'launcher.py'));
  await cp(path.join(linuxDir, 'Lancer-SharkGPT.sh'), path.join(packageRoot, 'Lancer-SharkGPT.sh'));
  await cp(path.join(linuxDir, 'Installer-Linux.sh'), path.join(packageRoot, 'Installer-Linux.sh'));
  await cp(path.join(linuxDir, 'README.md'), path.join(packageRoot, 'LISEZ-MOI.md'));
  await writeFile(path.join(packageRoot, 'LINUX-VERSION.json'), JSON.stringify({
    version: '1.0',
    edition: 'portable-light',
    architecture: 'x86_64',
    minimumPython: '3.8',
    webEdition: 'v1.2.11 N',
    modelRevision: 'b8a5c0f183b78c55955a5364f610c36668b5e681',
  }, null, 2) + '\n');

  const files = await walk(packageRoot);
  const chunks = [];
  chunks.push(makeHeader(packageName + '/', 0, 0o755, 'directory'));
  for (const entry of files) {
    const tarName = `${packageName}/${entry.name}${entry.type === 'directory' ? '/' : ''}`;
    if (entry.type === 'directory') {
      chunks.push(makeHeader(tarName, 0, 0o755, 'directory'));
    } else {
      const data = await readFile(entry.absolute);
      const executable = ['Lancer-SharkGPT.sh', 'Installer-Linux.sh'].includes(entry.name);
      chunks.push(makeHeader(tarName, data.length, executable ? 0o755 : 0o644, 'file'));
      chunks.push(padBlock(data));
    }
  }
  chunks.push(Buffer.alloc(1024));
  const archive = gzipSync(Buffer.concat(chunks), { level: 9 });
  const archivePath = path.join(outputParent, `${packageName}.tar.gz`);
  await writeFile(archivePath, archive);
  const digest = createHash('sha256').update(archive).digest('hex');
  await writeFile(path.join(outputParent, `${packageName}.json`), JSON.stringify({
    version: '1.0',
    asset: path.basename(archivePath),
    size: archive.length,
    sha256: digest,
    platform: 'linux-x86_64',
    requires: ['Python 3.8+', 'navigateur Chromium ou navigateur par défaut'],
    edition: 'Mode léger local, sans fonctionnalités Windows spécifiques',
  }, null, 2) + '\n');
  console.log(JSON.stringify({ archive: archivePath, bytes: archive.length, sha256: digest, packagedFiles: files.length }, null, 2));
}

await build();
