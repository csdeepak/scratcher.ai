// Renders stage.html frame by frame into ffmpeg (or into still PNGs with --stills=t1,t2,...).
// Run: npx electron brag-output/work/render.cjs [--stills=3,12.5] [--out=work/video.mp4] [--frames=90]
const { app, BrowserWindow } = require('electron');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const DIR = __dirname;
const T = (() => { const ctx = {}; require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname, 'timeline.js'), 'utf8'), ctx); return ctx.TIMELINE; })();
const args = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const FPS = 30;

const shots = JSON.parse(fs.readFileSync(path.join(DIR, 'shots', 'shots.json'), 'utf8'));
fs.writeFileSync(path.join(DIR, 'rects.js'), `window.RECTS = ${JSON.stringify(shots)};\n`);

app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  try {
    const win = new BrowserWindow({ show: false, width: 1920, height: 1080, useContentSize: true, enableLargerThanScreen: true, webPreferences: { offscreen: true, contextIsolation: false, backgroundThrottling: false } });
    win.webContents.setFrameRate(60);
    win.setContentSize(1920, 1080);
    await win.loadFile(path.join(DIR, 'stage.html'));
    await win.webContents.executeJavaScript('window.ready');
    // Frames come from the offscreen paint stream: after render(t), wait for paints that started
    // after it (forcing them with invalidate) so the picture is never one step behind.
    let latest = null;
    let waiter = null;
    win.webContents.on('paint', (_e, _dirty, image) => {
      latest = image;
      if (waiter) { const w = waiter; waiter = null; w(); }
    });
    // A paint normally lands within a frame; if none comes, fall back to capturePage rather than hang.
    const nextPaint = () => new Promise((r) => {
      const timer = setTimeout(async () => { waiter = null; latest = await win.webContents.capturePage(); r(); }, 250);
      waiter = () => { clearTimeout(timer); r(); };
      win.webContents.invalidate();
    });
    const frame = async (t) => {
      // Animation frames can stall in a hidden offscreen window, so every wait is capped.
      await win.webContents.executeJavaScript(`render(${t}); new Promise(r => { let done = false; const f = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(() => requestAnimationFrame(f)); setTimeout(f, 80); })`);
      await nextPaint();
      await nextPaint();
      return latest;
    };
    if (args.stills) {
      const outDir = path.join(DIR, 'stills');
      fs.mkdirSync(outDir, { recursive: true });
      for (const t of String(args.stills).split(',').map(Number)) {
        await frame(t);
        await new Promise((r) => setTimeout(r, 500));
        const img = await frame(t);
        fs.writeFileSync(path.join(outDir, `t${t.toFixed(1).padStart(5, '0')}.png`), img.toPNG());
      }
      console.log('stills done');
    } else {
      const out = path.resolve(args.out ?? path.join(DIR, 'video.mp4'));
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', '1920x1080', '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
      const n = args.frames ? Number(args.frames) : Math.round(T.TOTAL * FPS);
      let step = 'start', stepAt = Date.now();
      const mark = (x) => { step = x; stepAt = Date.now(); };
      const dog = setInterval(() => { if (Date.now() - stepAt > 5000) console.log(`stalled ${((Date.now() - stepAt) / 1000).toFixed(0)}s at ${step}`); }, 5000);
      ff.on('exit', (c) => console.log('ffmpeg exited', c));
      const started = Date.now();
      for (let i = 0; i < n; i++) {
        mark(`frame ${i}`);
        const img = await frame(i / FPS);
        mark(`write ${i}`);
        const { width, height } = img.getSize();
        let buf = img.toBitmap();
        if (width !== 1920 || height !== 1080) buf = img.resize({ width: 1920, height: 1080 }).toBitmap();
        if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
        if (i % 300 === 0) console.log(`frame ${i}/${n} (${((Date.now() - started) / 1000).toFixed(0)}s)`);
      }
      clearInterval(dog);
      ff.stdin.end();
      await new Promise((r) => ff.on('close', r));
      console.log('video done', out);
    }
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  }
  app.quit();
});
