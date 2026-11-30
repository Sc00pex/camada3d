import { existsSync, readdirSync } from 'node:fs';
import { cp, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const windows = process.platform === 'win32';
const env = { ...process.env };
const tools = path.join(root, '.tools');
const portableJava =
  existsSync(tools) && readdirSync(tools).find((name) => name.startsWith('jdk-25'));
if (portableJava) env.JAVA_HOME = path.join(tools, portableJava);
async function run(command, args, directory) {
  await new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: path.join(root, directory), env, stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`Falha na compilação de ${directory}: código ${code}.`)),
    );
  });
}
await run(
  windows ? 'cmd.exe' : 'npm',
  windows ? ['/d', '/c', 'npm.cmd run build'] : ['run', 'build'],
  'frontend',
);
const staticDirectory = path.resolve(root, 'backend', 'src', 'main', 'resources', 'static');
const relative = path.relative(root, staticDirectory);
if (relative.startsWith('..') || path.isAbsolute(relative))
  throw new Error('Destino de compilação fora do projeto.');
await rm(staticDirectory, { recursive: true, force: true });
await cp(path.join(root, 'frontend', 'dist'), staticDirectory, { recursive: true });
await run(
  windows ? 'cmd.exe' : 'sh',
  windows ? ['/d', '/c', 'mvnw.cmd -B package'] : ['./mvnw', '-B', 'package'],
  'backend',
);
console.log('\nAplicação completa: backend/target/camada3d-1.0.0.jar');
