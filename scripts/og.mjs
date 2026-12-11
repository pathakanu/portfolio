// Renders public/og.png (1200×630): the bright platformer title card. Run: node scripts/og.mjs
// (run `npm run tiles` first if the tiles changed)
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const tester = readFileSync(new URL('../src/components/Tester.astro', import.meta.url), 'utf8')
  .split('<svg')[1]
  .split('</svg>')[0];
const font = (p) => readFileSync(new URL(`../node_modules/@fontsource/${p}`, import.meta.url)).toString('base64');
const tile = (n) => `url(data:image/svg+xml;base64,${readFileSync(new URL(`../public/tiles/${n}`, import.meta.url)).toString('base64')})`;

const html = `<!doctype html><html><head><style>
@font-face{font-family:D;src:url(data:font/woff2;base64,${font('lilita-one/files/lilita-one-latin-400-normal.woff2')})}
@font-face{font-family:P;src:url(data:font/woff2;base64,${font('press-start-2p/files/press-start-2p-latin-400-normal.woff2')})}
body{margin:0;width:1200px;height:630px;overflow:hidden}
.c{position:relative;width:1200px;height:630px;overflow:hidden;background:linear-gradient(#1565d8,#2f86ee 22%,#5aa9fb 42%,#9dd5ff 58%,#d4efff 66%)}
.hills{position:absolute;inset:0;background:${tile('hills.svg')} repeat-x 0 0/2048px 640px;top:-10px}
.sun{position:absolute;left:50%;top:150px;width:1600px;height:1600px;transform:translate(-50%,-50%);background:repeating-conic-gradient(rgba(255,255,255,.16) 0 7.5deg,transparent 7.5deg 15deg);-webkit-mask-image:radial-gradient(circle,#000 8%,transparent 46%)}
.g{position:absolute;left:0;right:0;top:530px;bottom:0;background:${tile('earth.svg')} repeat 0 0/154px 115px}
.g::before{content:'';position:absolute;left:0;right:0;top:-5px;height:20px;background:${tile('ground-grass.svg')} repeat-x 0 0/770px 100%}
.t{position:absolute;left:140px;top:340px;width:95px;height:190px}
.t svg{width:100%;height:100%;overflow:visible}
.t .o{stroke:#14123a;stroke-width:.7;stroke-linejoin:round;paint-order:stroke}
.t .t-streaks,.t .t-lantern-ground,.t .t-shoe{display:none}
.t .t-body{transform:rotate(7deg);transform-origin:21px 80px}
h1{position:absolute;left:310px;top:80px;margin:0;font:400 118px/0.95 D;color:#ffd23f;-webkit-text-stroke:9px #14123a;paint-order:stroke fill;
  text-shadow:0 6px 0 #ff5a1f,0 12px 0 #c2300a,0 18px 0 #14123a;transform:rotate(-4deg) skewX(-6deg)}
.sub{position:absolute;left:350px;top:368px;margin:0;font:400 17px/1.7 P;color:#fff;background:#ff5a1f;border:4px solid #14123a;box-shadow:0 5px 0 #14123a;padding:10px 20px;transform:rotate(-2deg)}
.st{position:absolute;left:372px;top:452px;margin:0;font:400 15px/1.7 P;color:#7cff6b;text-shadow:2px 2px 0 #14123a,-1px -1px 0 #14123a}
</style></head><body><div class="c"><div class="sun"></div><div class="hills"></div><div class="g"></div>
<div class="t"><svg${tester}</svg></div>
<h1>ANURAG<br>PATHAK</h1>
<p class="sub">LEAD QA ENGINEER · QA AUTOMATION · AI IN QA</p>
<p class="st">TESTS 40/40 PASSED · DEFECTS CAUGHT: 4</p>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.waitForTimeout(300);
await page.screenshot({ path: new URL('../public/og.png', import.meta.url).pathname });
await browser.close();
console.log('public/og.png written');
