// Define a URL da API no build de produção (usado na Vercel).
// Configure a variável de ambiente API_URL na Vercel, ex.: https://amxcase-api.onrender.com/api
// Sem API_URL, mantém '/api' (mesmo domínio).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = fileURLToPath(new URL('../src/environments/environment.prod.ts', import.meta.url));
const apiUrl = (process.env.API_URL || '/api').trim().replace(/\/+$/, '');

const src = readFileSync(file, 'utf8');
const out = src.replace(/apiUrl:\s*'[^']*'/, `apiUrl: '${apiUrl.replace(/'/g, "\\'")}'`);
writeFileSync(file, out);
console.log(`[set-api-url] apiUrl = ${apiUrl}`);
