import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import net from 'node:net';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const windows = process.platform === 'win32';
const env = { ...process.env };
const tools = path.join(root, '.tools');
const portableJava =
  existsSync(tools) && readdirSync(tools).find((name) => name.startsWith('jdk-25'));
if (portableJava) env.JAVA_HOME = path.join(tools, portableJava);
const java = env.JAVA_HOME
  ? path.join(env.JAVA_HOME, 'bin', windows ? 'java.exe' : 'java')
  : 'java';
const version = spawnSync(java, ['-version'], { encoding: 'utf8', env });
const major = Number((version.stderr || '').match(/version "(\d+)/)?.[1]);
if (version.error || major < 25 || !major) {
  console.error('Instale o JDK 25 ou superior e configure JAVA_HOME antes de iniciar.');
  process.exit(1);
}
if (!existsSync(path.join(root, 'frontend', 'node_modules'))) {
  console.error('Primeiro instale o frontend: entre na pasta frontend e execute npm install.');
  process.exit(1);
}
for (const port of [8080, 5173]) {
  await new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => {
      console.error(
        `A porta ${port} já está em uso. Encerre a instância anterior antes de iniciar.`,
      );
      process.exit(1);
    });
    server.listen(port, '127.0.0.1', () => server.close(resolve));
  });
}
console.log('Iniciando Camada 3D. Aguarde a API e o frontend ficarem prontos.');
console.log('Aplicação: http://127.0.0.1:5173');
console.log('Swagger: http://127.0.0.1:8080/swagger-ui.html');
console.log('Pressione Ctrl+C para encerrar os dois serviços.\n');
const backend = windows
  ? spawn('cmd.exe', ['/d', '/c', 'mvnw.cmd spring-boot:run'], {
      cwd: path.join(root, 'backend'),
      env,
      stdio: 'inherit',
    })
  : spawn('sh', ['./mvnw', 'spring-boot:run'], {
      cwd: path.join(root, 'backend'),
      env,
      stdio: 'inherit',
    });
const frontend = windows
  ? spawn('cmd.exe', ['/d', '/c', 'npm.cmd run dev'], {
      cwd: path.join(root, 'frontend'),
      env,
      stdio: 'inherit',
    })
  : spawn('npm', ['run', 'dev'], { cwd: path.join(root, 'frontend'), env, stdio: 'inherit' });
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of [backend, frontend]) {
    if (!child.pid) continue;
    if (windows)
      spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    else child.kill('SIGTERM');
  }
  process.exit(code);
}
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
for (const child of [backend, frontend]) {
  child.on('error', (error) => {
    console.error(error.message);
    stop(1);
  });
  child.on('exit', (code) => {
    if (!stopping) stop(code || 0);
  });
}
