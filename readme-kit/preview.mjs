// Renders each out/<combo>/README.md through GitHub's own Markdown API and wraps it in a
// GitHub-profile-like frame, once forced to light and once to dark.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
mkdirSync('preview', { recursive: true });
const combos = readdirSync('out').sort();
const C = { light: { bg: '#ffffff', fg: '#1f2328', muted: '#59636e', border: '#d1d9e0', btn: '#f6f8fa' }, dark: { bg: '#0d1117', fg: '#f0f6fc', muted: '#9198a1', border: '#3d444d', btn: '#212830' } };
for (const c of combos) {
  const md = readFileSync(`out/${c}/README.md`, 'utf8');
  const html = execFileSync('gh', ['api', 'markdown', '-f', `text=${md}`, '-f', 'mode=gfm'], { encoding: 'utf8' });
  for (const mode of ['light', 'dark']) {
    let body = html.replace(/<source media="\(prefers-color-scheme: dark\)" srcset="([^"]+)">(<img src=")([^"]+)"/g, (_, d, pre, l) => `${pre}${mode === 'dark' ? d : l}"`)
      .replace(/src="\.\//g, `src="../out/${c}/`);
    const k = C[mode];
    writeFileSync(`preview/${c}--${mode}.html`, `<!doctype html><html><head><meta charset="utf-8"><title>${c} ${mode}</title>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.8.1/github-markdown-${mode}.min.css">
<style>body{margin:0;background:${k.bg};color:${k.fg};font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif}
.wrap{display:flex;gap:24px;max-width:1280px;margin:0 auto;padding:32px 24px}
.side{width:296px;flex:none}.side img{width:296px;height:296px;border-radius:50%;border:1px solid ${k.border}}
.side h1{font-size:24px;margin:16px 0 0;font-weight:600}.side .h{font-size:20px;color:${k.muted};font-weight:300}
.side .b{margin-top:16px;padding:6px;text-align:center;border:1px solid ${k.border};border-radius:6px;background:${k.btn};font-size:14px;font-weight:500}
.side .m{margin-top:16px;font-size:14px;color:${k.fg};line-height:2}
.box{flex:1;min-width:0;border:1px solid ${k.border};border-radius:6px;padding:24px}
.box .f{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;margin-bottom:16px}.markdown-body{background:transparent}
.markdown-body img{max-width:100%}@media(max-width:900px){.wrap{flex-direction:column}.side{width:auto}}</style></head>
<body><div class="wrap"><div class="side"><img src="https://github.com/yuliiahq.png" alt=""><h1>Yuliia Maryniak</h1><div class="h">yuliiahq</div><div class="b">Edit profile</div>
<div class="m">📍 Berlin, Germany<br>🔗 yuliia-cv.vercel.app</div></div>
<div class="box"><div class="f">yuliiahq / README.md</div><article class="markdown-body">${body}</article></div></div></body></html>`);
  }
}
const label = (c) => c.split('--').map((s) => s.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')).join(' × ');
writeFileSync('preview/index.html', `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>README Prototype</title>
<style>body{margin:0;font-family:-apple-system,system-ui,sans-serif;background:#f3f2ef;color:#1f2328}
nav{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 16px;background:#fff;border-bottom:1px solid #ddd}
nav b{margin-right:8px}button{font:inherit;font-size:13px;padding:6px 12px;border-radius:999px;border:1px solid #ccc;background:#fff;cursor:pointer}
button.on{background:#1f2328;color:#fff;border-color:#1f2328}.sep{width:1px;height:22px;background:#ddd;margin:0 6px}
iframe{display:block;width:100%;border:0;height:calc(100vh - 60px)}</style></head><body>
<nav><b>Prototype</b>${combos.map((c, i) => `<button data-c="${c}" class="${i ? '' : 'on'}">#${i + 1} ${label(c)}</button>`).join('')}<span class="sep"></span>
<button data-m="light" class="on">Light</button><button data-m="dark">Dark</button></nav>
<iframe id="f" src="${combos[0]}--light.html"></iframe>
<script>let c=${JSON.stringify(combos[0])},m='light';const f=document.getElementById('f');
document.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.c){c=b.dataset.c;document.querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('on',x===b))}else{m=b.dataset.m;document.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b))}f.src=c+'--'+m+'.html'});</script></body></html>`);
console.log('preview ready:', combos.length, 'combos');
