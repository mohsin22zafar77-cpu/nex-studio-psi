import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';
const roots = ['src', 'functions/src'];
const files = [];
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && !['node_modules', 'dist'].includes(entry.name)) await walk(full);
    else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) files.push(full);
  }
}
for (const root of roots) { try { await walk(root); } catch (error) { if (error?.code !== 'ENOENT') throw error; } }
const diagnostics = [];
for (const file of files) {
  const result = ts.transpileModule(await readFile(file, 'utf8'), {
    fileName: file,
    reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX },
  });
  for (const diagnostic of result.diagnostics ?? []) diagnostics.push(`${file}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')}`);
}
if (diagnostics.length) { console.error(diagnostics.join('\n')); process.exit(1); }
console.log(`Syntax transpilation passed for ${files.length} TypeScript files.`);
