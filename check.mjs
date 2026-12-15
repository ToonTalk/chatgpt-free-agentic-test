// Static checks on the assembled file: script syntax, duplicate function
// definitions (later ones silently win), and ids the script uses that the
// HTML never defines.
import fs from 'node:fs';
import vm from 'node:vm';
const file = process.argv[2];
const html = fs.readFileSync(file, 'utf8');
const scripts = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
console.log('inline scripts:', scripts.length, 'external:', [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1]));
const js = scripts.join('\n;\n');
try { new vm.Script(js, { filename: 'app.js' }); console.log('syntax: OK'); }
catch (e) { console.log('syntax ERROR:', e.message, e.stack.split('\n').slice(0, 3).join(' | ')); }
const defs = {};
for (const m of js.matchAll(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm)) defs[m[1]] = (defs[m[1]] || 0) + 1;
console.log('functions:', Object.keys(defs).length, 'duplicates:', Object.entries(defs).filter(([, n]) => n > 1).map(([k, n]) => `${k}x${n}`).join(', ') || 'none');
const called = new Set([...js.matchAll(/\b([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1]));
const handlerCalls = new Set([...html.matchAll(/on(?:click|change|input|submit|keydown)="\s*([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1]));
console.log('handlers calling undefined functions:', [...handlerCalls].filter(f => !defs[f]).join(', ') || 'none');
const ids = new Set([...html.matchAll(/\bid="([^"${}]+)"/g)].map(m => m[1]));
const used = new Set([...js.matchAll(/\bel\(\s*["']([^"']+)["']\s*\)/g), ...js.matchAll(/getElementById\(\s*["']([^"']+)["']\s*\)/g)].map(m => m[1]));
console.log('ids used but never defined:', [...used].filter(i => !ids.has(i)).join(', ') || 'none');
console.log('gemini model strings:', [...new Set([...js.matchAll(/gemini-[\w.\-]+/g)].map(m => m[0]))].join(', '));
