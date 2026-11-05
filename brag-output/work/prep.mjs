// Demo content for the tutorial video, on the throwaway workspace served at :4319.
import { cpSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const BASE = 'http://localhost:4319';
const WS = path.resolve('brag-output/work/ws');
const api = async (method, p, body, type = 'application/json') => {
  const r = await fetch(BASE + p, { method, headers: { 'Content-Type': type }, body: body === undefined ? undefined : type === 'application/json' ? JSON.stringify(body) : body });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${p}: ${r.status} ${t}`);
  return t ? JSON.parse(t) : null;
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// 1. The Machine learning roadmap (no personal notes in it), without hand-moved positions.
//    Usage: node brag-output/work/prep.mjs <a workspace folder that has roadmaps/ml>
const ml = path.join(WS, 'roadmaps', 'ml');
if (!existsSync(ml)) {
  const source = process.argv[2];
  if (!source) throw new Error('Usage: node prep.mjs <workspace folder that has roadmaps/ml>');
  cpSync(path.join(source, 'roadmaps', 'ml'), ml, { recursive: true });
  rmSync(path.join(ml, 'layout.json'), { force: true });
  rmSync(path.join(ml, 'INDEX.md'), { force: true });
}
await wait(2500);
const state = await api('GET', '/api/state');
const mlId = state.roadmaps.find((r) => r.title === 'Machine learning').id;
const START = 'cp-sq4amf82';

// 2. A small lecture PDF attached to "Start here".
function pdf(lines) {
  const text = lines.map((l, i) => `BT /F1 ${i ? 16 : 26} Tf 72 ${720 - i * 34} Td (${l}) Tj ET`).join('\n');
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let out = '%PDF-1.4\n';
  const offs = [];
  objs.forEach((o, i) => {
    offs.push(out.length);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}
const rm = await api('GET', `/api/roadmaps/${mlId}`);
if (!(rm.attachments?.[START] ?? []).length) {
  await api('POST', `/api/roadmaps/${mlId}/attachments?cp=${START}&name=${encodeURIComponent('Lecture 1 - your first model.pdf')}`, pdf(['Lecture 1: Your first model', 'Features, labels and a train/test split', 'Fit on the training data', 'Measure on data the model never saw']), 'application/pdf');
}

// 3. Notes a student would have written, with maths and a lecture link.
const notes = [
  'The whole workflow: **get data → split → train → evaluate**.',
  '',
  'Accuracy is measured on the test set, rows the model never saw while training:',
  '',
  '$$\\text{accuracy} = \\frac{\\text{correct predictions}}{\\text{all predictions}}$$',
  '',
  'https://youtu.be/aircAruvnKk?t=120',
].join('\n');
await api('POST', `/api/roadmaps/${mlId}/ops`, { ops: [{ op: 'update', id: START, set: { sections: { notes, known: 'Python basics: lists, loops, functions.' } } }] });

// 4. Some progress: only the human sets it.
const full = await api('GET', `/api/roadmaps/${mlId}`);
const byTitle = (t) => Object.values(full.checkpoints).find((c) => c.title.startsWith(t)).id;
await api('POST', `/api/roadmaps/${mlId}/ops`, {
  ops: [
    { op: 'update', id: byTitle('NumPy'), set: { status: 'complete', understanding: 'can-explain' } },
    { op: 'update', id: byTitle('pandas'), set: { status: 'complete', understanding: 'can-apply' } },
    { op: 'update', id: byTitle('Plotting'), set: { status: 'learning' } },
    { op: 'update', id: byTitle('Linear algebra'), set: { status: 'practising' } },
  ],
});

// 5. A second roadmap, for "make your own".
let ds = state.roadmaps.find((r) => r.title === 'Data Structures');
if (!ds) {
  const made = await api('POST', '/api/roadmaps', { title: 'Data Structures', profile: 'learning', color: 'teal', description: 'Semester 3: from arrays to graphs.' });
  await api('POST', `/api/roadmaps/${made.meta.id}/ops`, {
    ops: [
      { op: 'add', id: 'cp-dsarray1', title: 'Arrays', summary: 'Contiguous memory and indexing.' },
      { op: 'add', id: 'cp-dslinked', title: 'Linked lists', summary: 'Nodes that point to the next one.' },
      { op: 'add', id: 'cp-dsstack1', title: 'Stacks and queues', summary: 'LIFO and FIFO.' },
      { op: 'add', id: 'cp-dstrees1', title: 'Trees', summary: 'Hierarchies and binary search trees.' },
    ],
  });
  ds = made.meta;
}
console.log(JSON.stringify({ mlId, dsId: ds.id }));

// 6. A clean start for the "AI writes" moment: nothing waiting in Review.
const review = await api('GET', '/api/review');
for (const it of review.items) await api('POST', `/api/review/${it.id}`, { action: 'keep' });
console.log('review cleared:', review.items.length);
