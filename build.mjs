import { cp, mkdir, rm } from 'node:fs/promises';

const webFiles = [
  'index.html',
  'practice.html',
  'styles.css',
  'practice.css',
  'script.js',
  'practice.js'
];

await rm('dist', { recursive: true, force: true });
await mkdir('dist/client', { recursive: true });
await mkdir('dist/server', { recursive: true });
await mkdir('dist/.openai', { recursive: true });

for (const file of webFiles) await cp(file, `dist/client/${file}`);
await cp('assets', 'dist/client/assets', { recursive: true });
await cp('worker.js', 'dist/server/index.js');
await cp('.openai/hosting.json', 'dist/.openai/hosting.json');
