#!/usr/bin/env node
// Orquestador de los proyectos Sistema Solar.
// Fase 1 (inventory): comparación estructural sin LLM.
// Fase 2 (propose): un agente por variante + síntesis cruzada, siempre en modo lectura.
// Nunca escribe en las carpetas de los proyectos: solo en reports/ de esta carpeta.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const REPORTS = path.join(HERE, 'reports');
const PROJECTS = ['SistemaSolar', 'SistemaSolarBase', 'SistemaSolarBaseLow', 'SistemaSolarLow'];
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.cache', 'coverage']);

fs.mkdirSync(REPORTS, { recursive: true });

function git(args, cwd) {
  return new Promise((resolve) => {
    const p = spawn('git', args, { cwd, windowsHide: true });
    let out = '', err = '';
    p.stdout.on('data', (d) => out += d);
    p.stderr.on('data', (d) => err += d);
    p.on('close', (code) => resolve(code === 0 ? out.trim() : ''));
  });
}

function walk(dir, depth = 0, max = 2) {
  const out = [];
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (SKIP.has(e.name) || e.name.startsWith('.')) continue;
    const full = path.join(dir, e.name);
    const rel = path.relative(dir, full);
    if (e.isDirectory()) {
      out.push('  '.repeat(depth) + e.name + '/');
      if (depth < max) out.push(...walk(full, depth + 1, max));
    } else out.push('  '.repeat(depth) + e.name);
  }
  return out;
}

function fileStats(dir) {
  let files = 0, bytes = 0;
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    let entries = [];
    try { entries = fs.readdirSync(cur, { withFileTypes: true }); } catch { continue; }
    for (const e of entries) {
      if (SKIP.has(e.name)) continue;
      const full = path.join(cur, e.name);
      if (e.isDirectory()) stack.push(full);
      else { files++; try { bytes += fs.statSync(full).size; } catch {} }
    }
  }
  return { files, bytes };
}

function pkg(dir) {
  try {
    const p = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    return {
      name: p.name || '', version: p.version || '',
      scripts: Object.keys(p.scripts || {}).join(', '),
      deps: Object.keys({ ...(p.dependencies || {}), ...(p.devDependencies || {}) }),
    };
  } catch { return null; }
}

async function inventory() {
  const rows = [];
  const details = [];
  for (const name of PROJECTS) {
    const dir = path.join(ROOT, name);
    if (!fs.existsSync(dir)) { rows.push(`| ${name} | NO EXISTE | - | - | - | - |`); continue; }
    const st = fileStats(dir);
    const p = pkg(dir);
    const branch = (await git(['rev-parse', '--abbrev-ref', 'HEAD'], dir)) || '-';
    const last = (await git(['log', '-1', '--format=%h %ad %s', '--date=short'], dir)) || '-';
    const dirty = (await git(['status', '--porcelain'], dir)) ? 'sí' : 'no';
    rows.push(`| ${name} | ${st.files} | ${(st.bytes / 1024).toFixed(0)} KB | ${branch} | ${dirty} | ${p ? (p.name || '(sin nombre)') : '(sin package.json)'} |`);
    details.push(`## ${name}\n\n- **Último commit:** ${last}\n- **Rama:** ${branch} · **cambios sin guardar:** ${dirty}\n- **Scripts:** ${p?.scripts || '-'}\n- **Dependencias:** ${p?.deps.join(', ') || '-'}\n\n\`\`\`\n${walk(dir, 0, 2).join('\n')}\n\`\`\`\n`);
  }
  const md = `# Inventario de los proyectos Sistema Solar\n\nGenerado ${new Date().toISOString()}\n\n| Proyecto | Ficheros | Tamaño | Rama | Sin guardar | package.json |\n|---|---:|---:|---|---|---|\n${rows.join('\n')}\n\n${details.join('\n')}`;
  fs.writeFileSync(path.join(REPORTS, 'inventory.md'), md);
  console.log(`Inventario escrito: ${path.join(REPORTS, 'inventory.md')}`);
  return md;
}

// On Windows the npm shim is a .cmd (spawn rejects it with EINVAL); call its .exe directly.
const SHIM_EXE = process.env.APPDATA ? path.join(process.env.APPDATA, 'npm', 'node_modules', 'opencode-ai', 'bin', 'opencode.exe') : '';
const CLI = process.platform === 'win32' && fs.existsSync(SHIM_EXE) ? SHIM_EXE : 'opencode';

function once(dir, prompt, title, timeoutMs) {
  return new Promise((resolve) => {
    // --model overrides any stale per-project model in opencode.json without editing the project.
    const p = spawn(CLI, ['run', '--model', 'openrouter/openrouter/free', '--title', title, prompt], {
      cwd: dir, windowsHide: true, shell: false,
      stdio: ['ignore', 'pipe', 'pipe'], // stdin closed: opencode run must not wait for input
      env: { ...process.env, CI: '1', NO_COLOR: '1', FORCE_COLOR: '0' },
    });
    let out = '', err = '';
    p.stdout.on('data', (d) => out += d);
    p.stderr.on('data', (d) => err += d);
    const timer = setTimeout(() => { p.kill('SIGTERM'); }, timeoutMs);
    p.on('close', (code) => {
      clearTimeout(timer);
      const clean = out.replace(/\x1B\[[0-9;?]*[A-Za-z]/g, '').trim();
      resolve({ code, out: clean, err: err.trim().slice(-1000) });
    });
    p.on('error', (e) => { clearTimeout(timer); resolve({ code: -1, out: '', err: e.message }); });
  });
}

// The free provider occasionally returns a transient "Unexpected server error": retry a few times.
async function runAgent(dir, prompt, title, timeoutMs = 420000) {
  let last;
  for (let attempt = 1; attempt <= 3; attempt++) {
    last = await once(dir, prompt, title, timeoutMs);
    if (last.code === 0 && last.out) return last;
    console.log(`[retry] ${title}: intento ${attempt} falló (code ${last.code})`);
    await new Promise((r) => setTimeout(r, 3000 * attempt));
  }
  return last;
}

// A finished analysis is kept so a rerun only fills in the missing ones.
function savedReport(file) {
  try {
    const text = fs.readFileSync(file, 'utf8');
    if (!text.includes('`code: 0`')) return null;
    const body = text.split('\n\n').slice(2).join('\n\n').split('\n\n---\nstderr:')[0].trim();
    return body && body !== '(sin salida)' ? body : null;
  } catch { return null; }
}

function loadSummaries() {
  const summaries = [];
  for (const name of PROJECTS) {
    const saved = savedReport(path.join(REPORTS, `${name}.md`));
    if (saved) summaries.push(`# ${name}\n${saved.slice(0, 3000)}`);
  }
  return summaries;
}

function synthPrompt(summaries) {
  return `Eres el coordinador de 4 variantes del Sistema Solar. NO modifiques ningún archivo; solo escribe texto.
Con los análisis de abajo, escribe un PLAN DE MEJORA COMPARTIDO en ESPAÑOL, de como máximo 900 palabras, INCLUYENDO OBLIGATORIAMENTE estas 4 secciones y TERMINANDO la última:
## 1. Tabla comparativa (4 filas: arquitectura, puntos fuertes, pendientes, tests)
## 2. Cinco mejoras priorizadas (tabla: mejora, impacto/esfuerzo, variantes, archivos concretos)
## 3. Tres ideas de colaboración entre variantes (qué copia cada una de otra)
## 4. Riesgos y qué revisar antes de aplicar cambios
No apliques cambios.\n\n${summaries.join('\n\n---\n\n')}`;
}

async function synthesize() {
  const summaries = loadSummaries();
  if (summaries.length < PROJECTS.length) console.log(`[synthesize] aviso: solo ${summaries.length}/${PROJECTS.length} análisis disponibles`);
  console.log('[synthesize] cruzando análisis...');
  const s = await runAgent(HERE, synthPrompt(summaries), 'Sistema Solar · comparación y plan compartido', 600000);
  const out = path.join(REPORTS, 'comparison-and-proposals.md');
  fs.writeFileSync(out, `# Comparación y plan de mejora del Sistema Solar\n\nGenerado ${new Date().toISOString()}\n\n\`code: ${s.code}\`\n\n${s.out || '(sin salida)'}\n\n${s.err ? '---\nstderr:\n```\n' + s.err + '\n```\n' : ''}`);
  console.log(`[synthesize] plan -> ${out} (${s.out.length} chars, code ${s.code})`);
}

async function propose() {
  await inventory();
  for (const name of PROJECTS) {
    const dir = path.join(ROOT, name);
    if (!fs.existsSync(dir)) continue;
    const file = path.join(REPORTS, `${name}.md`);
    const force = process.argv.includes('--force');
    const saved = force ? null : savedReport(file);
    if (saved) { console.log(`[propose] ${name} reutilizado (${saved.length} chars)`); continue; }
    const prompt = `Estás analizando SOLO el proyecto "${name}" (${dir}) dentro de un conjunto de 4 variantes del Sistema Solar.
NO modifiques, crees ni borres ningún archivo. Solo lee y responde en texto en ESPAÑOL, como máximo 400 palabras:
1) Qué hace y qué arquitectura usa (lenguaje, librerías, entry points).
2) Qué tiene bien y qué le falta frente a una versión ideal de un simulador del Sistema Solar.
3) 3 mejoras concretas y priorizadas, indicando archivos concretos donde se harían.
4) Qué podría aprender de las otras variantes (aunque no las veas, di qué señales buscas en ellas).`;
    console.log(`[propose] analizando ${name}...`);
    const r = await runAgent(dir, prompt, `Sistema Solar · análisis de ${name}`);
    fs.writeFileSync(file, `# Análisis de ${name}\n\n\`code: ${r.code}\`\n\n${r.out || '(sin salida)'}\n\n${r.err ? '---\nstderr:\n```\n' + r.err + '\n```\n' : ''}`);
    console.log(`[propose] ${name} -> ${file} (${r.out.length} chars, code ${r.code})`);
  }
  await synthesize();
}

const cmd = process.argv[2] || 'inventory';
if (cmd === 'inventory') await inventory();
else if (cmd === 'propose') await propose();
else if (cmd === 'synthesize') await synthesize();
else { console.log('Uso: node orchestrator.mjs [inventory|propose|synthesize]'); process.exit(1); }
