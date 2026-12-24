// بناء صفحة واحدة index.html من App.tsx + style.css (الخطوط والستايل بيتحطوا جوه الملف).
// التشغيل: npm i react react-dom esbuild  ثم  node build.mjs
import * as esbuild from 'esbuild';
import fs from 'fs';

const r = await esbuild.build({
  entryPoints: ['./static-main.tsx'],
  bundle: true, minify: true, write: false, outdir: './out',
  jsx: 'automatic', target: ['es2019'],
  loader: { '.woff2': 'dataurl' },
  define: { 'process.env.NODE_ENV': '"production"' },
});
let js = '', css = '';
for (const f of r.outputFiles) { if (f.path.endsWith('.js')) js = f.text; if (f.path.endsWith('.css')) css = f.text; }
const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#14100c">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="طريق المليون">
<link rel="manifest" href="./manifest.json">
<link rel="icon" type="image/png" sizes="192x192" href="./icon-192.png">
<link rel="apple-touch-icon" href="./apple-touch-icon.png">
<title>طريق المليون</title>
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
<script>
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () {}); });
}
</script>
</body>
</html>`;
fs.writeFileSync('./index.html', html);
console.log('index.html', html.length, 'bytes (js', js.length, 'css', css.length + ')');
