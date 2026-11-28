// Puts the rendered frames and the mixed audio together into the final brag-output/brag.mp4,
// with the poster (brag.jpg) as frame 0 so chat apps and feeds show it as the thumbnail.
//   node brag-output/work/mux.mjs
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const WORK = import.meta.dirname;
const OUT = path.resolve(WORK, '..');
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error',
  '-i', path.join(WORK, 'video.mp4'),
  '-loop', '1', '-i', path.join(OUT, 'brag.jpg'),
  '-i', path.join(WORK, 'mix.wav'),
  '-filter_complex', "[0:v][1:v]overlay=enable='eq(n,0)':shortest=1,format=yuv420p[v]",
  '-map', '[v]', '-map', '2:a',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
  '-c:a', 'aac', '-b:a', '192k',
  '-movflags', '+faststart', '-shortest',
  path.join(OUT, 'brag.mp4'),
], { stdio: 'inherit' });
const info = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size', '-of', 'compact', path.join(OUT, 'brag.mp4')]).toString().trim();
console.log('brag.mp4', info);
