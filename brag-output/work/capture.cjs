// Captures the real app (and the release page) for the tutorial video: one PNG per shot at
// 1920×1080, plus the on-screen rectangles of the things the video's cursor points at.
//   npx electron brag-output/work/capture.cjs
const { app, BrowserWindow } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const OUT = path.resolve('brag-output/work/shots');
const BASE = 'http://localhost:4319';
const ML = 'rm-ifly54qh';
const DS = 'rm-9btts8o8';
const START = 'cp-sq4amf82';
const WS = path.resolve('brag-output/work/ws');
const DEMO_PATH = 'C:\\Users\\you\\Documents\\Waymark';
app.setPath('userData', path.join(os.tmpdir(), 'waymark-video-capture'));

const HELPERS = `window.v = {
  wait: (ms) => new Promise((r) => setTimeout(r, ms)),
  async until(fn, ms = 8000) { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch {} await v.wait(100); } throw new Error('Timed out: ' + fn); },
  byText(text, sel = 'button, [role=menuitem], [role=option], [role=radio], a, label') { return [...document.querySelectorAll(sel)].find((b) => (b.innerText || b.getAttribute('aria-label') || '').trim().startsWith(text)); },
  click(text) { const b = v.byText(text); if (!b) throw new Error('No button: ' + text); b.click(); },
  press(el) { el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse' })); },
  setInput(el, value) { Object.getOwnPropertyDescriptor(el.constructor.prototype, 'value').set.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })); },
  mask(from, to) {
    const forms = [from, from.replace(/\\\\/g, '/')];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode()); ) for (const f of forms) if (n.nodeValue.includes(f)) n.nodeValue = n.nodeValue.split(f).join(to);
    for (const i of document.querySelectorAll('input, textarea')) for (const f of forms) if (i.value.includes(f)) i.value = i.value.split(f).join(to);
  },
  rect(el) { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; },
};`;

// Each shot: where to go, what to do, and which rectangles to remember.
const SHOTS = [
  {
    name: 'release',
    url: 'https://github.com/csdeepak/scratcher.ai/releases/tag/v0.1.3',
    plain: true,
    steps: [
      `await v.until(() => document.querySelector('a[href$="Waymark-Setup-0.1.3.exe"]'), 20000)`,
      `const a = document.querySelector('a[href$="Waymark-Setup-0.1.3.exe"]'); window.scrollTo(0, window.scrollY + a.getBoundingClientRect().top - 620); await v.wait(800)`,
    ],
    targets: {
      exe: `document.querySelector('a[href$="Waymark-Setup-0.1.3.exe"]')`,
      dmg: `document.querySelector('a[href$="mac-arm64.dmg"]')`,
      appimage: `document.querySelector('a[href$=".AppImage"]')`,
    },
  },
  {
    name: 'welcome',
    url: `${BASE}/welcome.html`,
    desktop: true,
    steps: [`await v.until(() => document.querySelector('#wm-folder')?.value)`, `await v.wait(900)`],
    targets: { field: `document.querySelector('#wm-folder')`, browse: `v.byText('Browse')`, status: `document.querySelector('[role=status]')`, cont: `v.byText('Continue')` },
  },
  {
    name: 'connect',
    url: `${BASE}/?welcome=connect`,
    desktop: true,
    steps: [`await v.until(() => document.querySelector('[role=dialog] h2'))`, `await v.wait(800)`],
    targets: {
      path: `v.byText('Copy path')`,
      claude: `[...document.querySelectorAll('[role=dialog] section')][0]`,
      chatgpt: `[...document.querySelectorAll('[role=dialog] section')][1]`,
      start: `v.byText('Start using Waymark')`,
    },
  },
  {
    name: 'connect-prompt',
    url: `${BASE}/?welcome=connect`,
    desktop: true,
    steps: [`await v.until(() => document.querySelector('[role=dialog] h2'))`, `const s = document.querySelector('[role=dialog] .wm-scroll'); s.scrollTop = s.scrollHeight; await v.wait(600)`],
    targets: { copy: `v.byText('Copy prompt')`, prompt: `document.querySelector('[role=dialog] pre')`, start: `v.byText('Start using Waymark')` },
  },
  {
    name: 'home',
    url: `${BASE}/`,
    steps: [`await v.until(() => document.body.innerText.includes('Machine learning'))`, `await v.wait(700)`],
    targets: { newBtn: `[...document.querySelectorAll('main button')].find((b) => b.innerText.trim() === 'New roadmap')`, ml: `v.byText('Learning', 'main button')` },
  },
  {
    name: 'new-roadmap',
    url: `${BASE}/`,
    steps: [
      `await v.until(() => document.body.innerText.includes('Machine learning'))`,
      `[...document.querySelectorAll('main button')].find((b) => b.innerText.trim() === 'New roadmap').click(); await v.until(() => document.querySelector('[role=dialog] input'))`,
      `v.setInput(document.querySelector('[role=dialog] input'), 'Operating Systems'); await v.wait(200)`,
      `const d = [...document.querySelectorAll('[role=dialog] input')][1]; v.setInput(d, 'Semester 4: processes, memory and file systems'); await v.wait(500)`,
    ],
    targets: { title: `document.querySelector('[role=dialog] input')`, learning: `v.byText('Learning', '[role=dialog] button')`, create: `v.byText('Create roadmap')` },
  },
  {
    name: 'ds-map',
    url: `${BASE}/#/r/${DS}/cp-dslinked`,
    steps: [`await v.until(() => document.querySelectorAll('.react-flow__node').length >= 4)`, `await v.wait(1200)`],
    targets: { node: `document.querySelector('.react-flow__node[data-id="cp-dslinked"]')`, sub: `v.byText('Sub-checkpoint')` },
  },
  {
    name: 'ds-rename',
    url: `${BASE}/#/r/${DS}/cp-dslinked`,
    steps: [
      `await v.until(() => document.querySelectorAll('.react-flow__node').length >= 4)`,
      `await v.wait(800); document.querySelector('.react-flow__node[data-id="cp-dslinked"]').focus(); await v.wait(200)`,
      { key: 'a' },
      `await v.until(() => document.querySelector('.react-flow__node textarea, .react-flow__node input')); await v.wait(400); const el = document.querySelector('.react-flow__node textarea, .react-flow__node input'); el.focus(); el.select()`,
      { insertText: 'Singly linked lists' },
      `await v.wait(600)`,
    ],
    targets: { input: `document.querySelector('.react-flow__node textarea, .react-flow__node input')`, parent: `document.querySelector('.react-flow__node[data-id="cp-dslinked"]')` },
  },
  {
    name: 'ml-map',
    url: `${BASE}/#/r/${ML}`,
    steps: [`await v.until(() => document.querySelectorAll('.react-flow__node').length > 5)`, `await v.wait(1500)`],
    targets: { start: `document.querySelector('.react-flow__node[data-id="${START}"]')`, outline: `document.querySelector('[role=tree]')` },
  },
  {
    name: 'page',
    url: `${BASE}/#/r/${ML}/${START}`,
    steps: [`await v.until(() => document.body.innerText.includes('Start here'))`, `await v.wait(1500)`],
    targets: {
      title: `document.querySelector('aside textarea')`,
      status: `v.byText('Not started', 'aside button') || v.byText('Complete', 'aside button')`,
      sections: `[...document.querySelectorAll('aside section')].find((s) => s.querySelector('h3')?.textContent.trim() === 'Objectives')`,
    },
  },
  {
    name: 'notes',
    url: `${BASE}/#/r/${ML}/${START}`,
    steps: [
      `await v.until(() => document.body.innerText.includes('Start here'))`,
      `await v.wait(1000); const s = [...document.querySelectorAll('aside section')].find((x) => x.querySelector('h3')?.textContent.trim() === 'My notes'); s.scrollIntoView({ block: 'start' }); document.querySelector('aside .wm-scroll, aside [class*=overflow]')?.scrollBy?.(0, -70); await v.wait(800)`,
    ],
    targets: {
      play: `document.querySelector('.wm-media button[aria-label^="Play"]')`,
      maths: `document.querySelector('aside .katex-display')`,
      notes: `[...document.querySelectorAll('aside section')].find((x) => x.querySelector('h3')?.textContent.trim() === 'My notes')`,
    },
  },
  {
    name: 'attachments',
    url: `${BASE}/#/r/${ML}/${START}`,
    steps: [
      `await v.until(() => document.body.innerText.includes('Start here'))`,
      `await v.wait(1000); document.querySelector('section[aria-label=Attachments]').scrollIntoView({ block: 'center' }); await v.wait(800)`,
    ],
    targets: { pdf: `document.querySelector('section[aria-label=Attachments] li')`, add: `v.byText('Add', 'section[aria-label=Attachments] button')`, resources: `document.querySelector('section[aria-label=Resources]')` },
  },
  {
    name: 'editor',
    url: `${BASE}/#/r/${ML}/${START}`,
    steps: [
      `await v.until(() => document.body.innerText.includes('Start here'))`,
      `await v.wait(800); const s = [...document.querySelectorAll('aside section')].find((x) => x.querySelector('h3')?.textContent.trim() === 'My notes'); s.scrollIntoView({ block: 'start' }); await v.wait(300); s.querySelector('p').click(); await v.until(() => document.querySelector('.ProseMirror')); await v.wait(1200)`,
    ],
    targets: { bar: `document.querySelector('.milkdown-top-bar')`, editor: `document.querySelector('.milkdown')`, insert: `document.querySelector('[data-wm-item="insert"]')` },
  },
  {
    name: 'agent',
    url: `${BASE}/#/r/${ML}/${START}`,
    steps: [
      `await v.until(() => document.body.innerText.includes('Start here'))`,
      `await v.wait(800); v.press(document.querySelector('[aria-label=Menu]')); await v.until(() => v.byText('Work with an agent')); v.click('Work with an agent'); await v.until(() => document.querySelector('[role=dialog] [role=radio]'))`,
      `v.byText('Start a session', '[role=dialog] [role=radio]').click(); await v.wait(700)`,
    ],
    targets: {
      menu: `document.querySelector('[aria-label=Menu]')`,
      pickers: `document.querySelector('[role=dialog] button[aria-haspopup=listbox]')?.parentElement?.parentElement`,
      start: `v.byText('Start a session', '[role=dialog] [role=radio]')`,
      copy: `v.byText('Copy prompt')`,
      prompt: `document.querySelector('[role=dialog] pre')`,
    },
  },
  {
    name: 'agent-wrapup',
    url: `${BASE}/#/r/${ML}/${START}`,
    steps: [
      `await v.until(() => document.body.innerText.includes('Start here'))`,
      `await v.wait(800); v.press(document.querySelector('[aria-label=Menu]')); await v.until(() => v.byText('Work with an agent')); v.click('Work with an agent'); await v.until(() => document.querySelector('[role=dialog] [role=radio]'))`,
      `v.byText('Wrap up', '[role=dialog] [role=radio]').click(); await v.wait(700)`,
    ],
    targets: { wrap: `v.byText('Wrap up', '[role=dialog] [role=radio]')`, copy: `v.byText('Copy prompt')`, prompt: `document.querySelector('[role=dialog] pre')` },
  },
  // The AI writes its session note straight into the file, as an agent would.
  {
    name: 'ai-note',
    url: `${BASE}/#/r/${ML}/${START}`,
    before: 'agentWrites',
    steps: [
      `await v.until(() => document.body.innerText.includes('Session 2026-11-27'), 15000)`,
      `await v.wait(800); const h = [...document.querySelectorAll('aside h3')].find((x) => x.textContent.includes('Session 2026')); (h ?? document.body).scrollIntoView({ block: 'center' }); await v.wait(800)`,
    ],
    targets: {
      note: `[...document.querySelectorAll('aside h3')].find((x) => x.textContent.includes('Session 2026'))?.parentElement`,
      review: `document.querySelector('header button[aria-label^="Review"]')`,
    },
  },
  {
    name: 'review',
    url: `${BASE}/#/r/${ML}/${START}`,
    steps: [
      `await v.until(() => document.querySelector('header button[aria-label^="Review,"]'), 15000)`,
      `document.querySelector('header button[aria-label^="Review"]').click(); await v.until(() => v.byText('Keep') || v.byText('Revert')); await v.wait(900)`,
    ],
    targets: { keep: `v.byText('Keep')`, revert: `v.byText('Revert')`, drawer: `[...document.querySelectorAll('[role=dialog]')].pop()` },
  },
  {
    name: 'progress',
    url: `${BASE}/#/r/${ML}/cp-uqscg5yk`,
    steps: [`await v.until(() => document.querySelectorAll('.react-flow__node').length > 5)`, `await v.wait(1500)`],
    targets: {
      node: `document.querySelector('.react-flow__node[data-id="cp-uqscg5yk"]')`,
      progress: `[...document.querySelectorAll('aside section')].find((s) => s.innerText.includes('Sub-checkpoints') || s.innerText.includes('sub-checkpoint'))`,
    },
  },
  {
    name: 'status-menu',
    url: `${BASE}/#/r/${ML}/${START}`,
    steps: [
      `await v.until(() => document.body.innerText.includes('Start here'))`,
      `await v.wait(900); const b = v.byText('Not started', 'aside button'); v.press(b); b.click(); await v.until(() => document.querySelector('[role=menu], [role=listbox], [data-radix-popper-content-wrapper]')); await v.wait(600)`,
    ],
    targets: { menu: `document.querySelector('[data-radix-popper-content-wrapper]')`, chip: `v.byText('Not started', 'aside button')` },
  },
  {
    name: 'export',
    url: `${BASE}/#/r/${ML}`,
    steps: [
      `await v.until(() => document.querySelectorAll('.react-flow__node').length > 5)`,
      `await v.wait(800); v.press(document.querySelector('[aria-label=Menu]')); await v.until(() => v.byText('Export')); v.click('Export'); await v.until(() => document.querySelector('[role=dialog]')); await v.wait(900)`,
    ],
    targets: { dialog: `document.querySelector('[role=dialog]')`, pdf: `v.byText('PDF', '[role=dialog] button, [role=dialog] label, [role=dialog] [role=radio]')` },
  },
  {
    name: 'feedback',
    url: `${BASE}/#/r/${ML}`,
    steps: [
      `await v.until(() => document.querySelectorAll('.react-flow__node').length > 5)`,
      `await v.wait(900); v.press(document.querySelector('[aria-label=Menu]')); await v.until(() => v.byText('Send feedback')); await v.wait(500)`,
    ],
    targets: { feedback: `v.byText('Send feedback')`, menu: `document.querySelector('[role=menu]')` },
  },
];

const BEFORE = {
  async agentWrites() {
    const file = path.join(WS, 'roadmaps', 'ml', 'checkpoints', 'i-wnat-to-start-ml-right-now.md');
    const text = fs.readFileSync(file, 'utf8');
    if (text.includes('Session 2026-11-27')) return;
    const note = [
      '',
      '### Session 2026-11-27: training my first model',
      '- Split the data 80/20 with `train_test_split`, then trained a `RandomForestClassifier`.',
      '- Test accuracy was about 0.95, on rows the model never saw.',
      '- Next time: compare it with `LogisticRegression`.',
      '',
    ].join('\n');
    const i = text.indexOf('\n# Key takeaways');
    fs.writeFileSync(file, text.slice(0, i) + '\n' + note + text.slice(i));
  },
};

async function run() {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
  const meta = fs.existsSync(path.join(OUT, 'shots.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'shots.json'), 'utf8')) : {};
  for (const s of SHOTS) {
    if (only && !only.includes(s.name)) continue;
    if (s.before) await BEFORE[s.before]();
    const win = new BrowserWindow({
      show: false,
      width: 3840,
      height: 2160,
      useContentSize: true,
      enableLargerThanScreen: true,
      webPreferences: { offscreen: true, zoomFactor: 2, contextIsolation: true, sandbox: !s.desktop, preload: s.desktop ? path.join(__dirname, 'fake-desktop.cjs') : undefined },
    });
    win.webContents.setFrameRate(30);
    win.setContentSize(3840, 2160);
    try {
      if (!s.plain) {
        await win.loadURL(`${BASE}/`);
        await win.webContents.executeJavaScript(`localStorage.setItem('waymark.theme', 'light'); localStorage.removeItem('waymark.detailsWidth'); 0`);
      }
      await win.loadURL(s.url);
      await win.webContents.executeJavaScript(`${HELPERS}; 0`);
      for (const step of s.steps) {
        if (typeof step === 'string') await win.webContents.executeJavaScript(`(async () => { ${step}; })()`);
        else if (step.insertText) await win.webContents.insertText(step.insertText);
        else if (step.key) {
          for (const type of ['keyDown', 'char', 'keyUp']) win.webContents.sendInputEvent({ type, keyCode: step.key });
          await new Promise((r) => setTimeout(r, 300));
        }
      }
      await win.webContents.executeJavaScript(`v.mask(${JSON.stringify(WS)}, ${JSON.stringify(DEMO_PATH)}); 0`);
      await new Promise((r) => setTimeout(r, 400));
      const rects = await win.webContents.executeJavaScript(`({ ${Object.entries(s.targets).map(([k, js]) => `${JSON.stringify(k)}: (() => { try { return v.rect(${js}); } catch { return null; } })()`).join(', ')} })`);
      const img = await win.webContents.capturePage();
      fs.writeFileSync(path.join(OUT, `${s.name}.png`), img.toPNG());
      meta[s.name] = { size: img.getSize(), rects };
      console.log(`${s.name.padEnd(16)} ${JSON.stringify(img.getSize())} ${Object.entries(rects).map(([k, r]) => `${k}:${r ? 'ok' : 'MISSING'}`).join(' ')}`);
    } catch (e) {
      console.log(`${s.name.padEnd(16)} ERROR ${String(e.message || e).slice(0, 200)}`);
    } finally {
      win.destroy();
    }
  }
  fs.writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify(meta, null, 2));
}

app.whenReady().then(async () => {
  try {
    await run();
  } catch (e) {
    console.error(e);
  }
  app.exit(0);
});
