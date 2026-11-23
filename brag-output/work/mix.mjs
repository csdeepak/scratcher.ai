// Mixes the narration over the music: every line placed at its cue, the music ducked under the
// voice (sidechain), and the whole thing normalised to -16 LUFS. Writes work/mix.wav.
// Usage: node mix.mjs [music file]   (defaults to the synthesised work/music.wav)
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DIR = import.meta.dirname;
const ctx = {};
vm.runInNewContext(fs.readFileSync(path.join(DIR, 'timeline.js'), 'utf8'), ctx);
const T = ctx.TIMELINE;
const music = path.resolve(process.argv[2] ?? path.join(DIR, 'music.wav'));

const args = ['-y', '-loglevel', 'error', '-stream_loop', '-1', '-i', music];
const parts = [];
T.VOICE.forEach((v, i) => {
  args.push('-i', path.join(DIR, v.file));
  const ms = Math.round(v.at * 1000);
  parts.push(`[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${ms}|${ms}[v${i}]`);
});
const n = T.VOICE.length;
const fadeOut = (T.TOTAL - 3.5).toFixed(2);
const filter = [
  ...parts,
  `${T.VOICE.map((_, i) => `[v${i}]`).join('')}amix=inputs=${n}:normalize=0,apad,atrim=0:${T.TOTAL},asplit=2[voice][key]`,
  `[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${T.TOTAL},volume=0.32,afade=t=in:d=1.5,afade=t=out:st=${fadeOut}:d=3.5[bed]`,
  `[bed][key]sidechaincompress=threshold=0.02:ratio=5:attack=30:release=450:makeup=1[ducked]`,
  `[voice]highpass=f=80,acompressor=threshold=0.1:ratio=3:attack=5:release=120,volume=1.4[vo]`,
  `[ducked][vo]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]`,
].join(';');
args.push('-filter_complex', filter, '-map', '[out]', '-ar', '48000', path.join(DIR, 'mix.wav'));
execFileSync('ffmpeg', args, { stdio: 'inherit' });
console.log('mix.wav written for', T.TOTAL, 's using', path.basename(music));
