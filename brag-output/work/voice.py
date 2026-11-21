"""Voices every line of narration.json with a Microsoft neural voice (needs `pip install edge-tts`
and an internet connection: the text is sent to Microsoft's speech service).

Writes voice/NN.mp3, one clip per scene, and voice/durations.json, which retime.mjs reads.

    python brag-output/work/voice.py [voice] [rate] [pitch]
    python brag-output/work/voice.py en-US-AndrewNeural +8% +2Hz
"""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
voice = sys.argv[1] if len(sys.argv) > 1 else 'en-US-AndrewNeural'
rate = sys.argv[2] if len(sys.argv) > 2 else '+8%'
pitch = sys.argv[3] if len(sys.argv) > 3 else '+2Hz'

lines = json.loads((HERE / 'narration.json').read_text(encoding='utf8'))
out = HERE / 'voice'
out.mkdir(exist_ok=True)
durations = []
for i, text in enumerate(lines):
    clip = out / f'{i:02d}.mp3'
    subprocess.run(['python', '-m', 'edge_tts', '--voice', voice, f'--rate={rate}', f'--pitch={pitch}',
                    '--text', text, '--write-media', str(clip)], check=True, capture_output=True)
    probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(clip)],
                           check=True, capture_output=True, text=True)
    durations.append(round(float(probe.stdout), 3))
    print(f'{i:02d} {durations[-1]:6.2f}s  {text[:60]}')

(out / 'durations.json').write_text(json.dumps(durations), encoding='utf8')
print(f'{len(lines)} clips, {sum(durations):.1f}s of speech, voice {voice}')
