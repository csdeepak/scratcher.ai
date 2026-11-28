// Rebuilds the whole tutorial video from the captured shots and voice clips:
// retime → music → frames → mix → brag.mp4. Run from the repository root.
//   node brag-output/work/build.mjs                  (synthesised music)
//   node brag-output/work/build.mjs "path/to/song"   (your own song as the bed)
// Frames render in the foreground on purpose: in a detached background job the offscreen
// window can stop painting and the render stalls.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const WORK = import.meta.dirname;
const song = process.argv[2];
const run = (cmd, args) => {
  console.log(`\n> ${cmd} ${args.join(' ')}`);
  execFileSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
};

if (!fs.existsSync(path.join(WORK, 'voice', 'durations.json'))) throw new Error('No voice clips yet: run python brag-output/work/voice.py first');
run('node', [path.join(WORK, 'retime.mjs')]);
let bed = path.join(WORK, 'music.wav');
if (song) {
  run('node', [path.join(WORK, 'make-bed.mjs'), song]);
  bed = path.join(WORK, 'song-bed.wav');
} else {
  run('node', [path.join(WORK, 'synth.mjs')]);
}
run('npx', ['electron', path.join(WORK, 'render.cjs'), `--out=${path.join(WORK, 'video.mp4')}`]);
run('node', [path.join(WORK, 'mix.mjs'), bed]);
run('node', [path.join(WORK, 'mux.mjs')]);
