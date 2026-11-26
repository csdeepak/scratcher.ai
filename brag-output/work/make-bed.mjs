// Turns a song into a music bed for the video: two passes crossfaded into one another (so a song
// shorter than the video still covers it) and levelled to -21 LUFS, so mix.mjs can duck it under
// the narration the same way whatever the song's own loudness. Writes work/song-bed.wav.
//   node brag-output/work/make-bed.mjs "path/to/song.m4a"
// Use music you have the rights to share: the bed ends up in the published video.
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const song = process.argv[2];
if (!song) throw new Error('Usage: node make-bed.mjs <song file>');
const out = path.join(import.meta.dirname, 'song-bed.wav');
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error', '-i', song, '-i', song,
  '-filter_complex', '[0:a][1:a]acrossfade=d=4:c1=qsin:c2=qsin,loudnorm=I=-21:TP=-2:LRA=11,aresample=48000',
  out,
], { stdio: 'inherit' });
const length = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString().trim();
console.log(`song-bed.wav: ${Number(length).toFixed(1)} s from ${path.basename(song)}`);
