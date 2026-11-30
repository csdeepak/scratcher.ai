# Waymark tutorial video

The kit that makes the 2½-minute "install and use Waymark" video for students: the real app is
captured screen by screen, then a small HTML stage animates a camera, cursor and captions over
those screens, and Electron renders it frame by frame into ffmpeg.

Only the scripts live in git. Renders, audio, screenshots and the demo workspace are ignored
(see `.gitignore`), so run the steps below to get them back.

## What's here

| File | What it does |
| --- | --- |
| `brag-plan.md` | The first script: a 25-second launch cut, scene by scene |
| `share-copy.txt` | Messages to post with the video (WhatsApp, LinkedIn) and the chapter times |
| `brag.jpg` | The poster, also used as the video's first frame |
| `work/prep.mjs` | Fills a throwaway workspace with demo roadmaps, notes and a PDF |
| `work/fake-desktop.cjs` | Stand-in for the desktop bridge, so first-start screens render in a plain window |
| `work/capture.cjs` | Captures every screen at 2× and records where the buttons are |
| `work/timeline.base.js` | The script as data: scenes, camera moves, cursor, clicks, captions |
| `work/narration.json` | One spoken line per scene |
| `work/voice.py` | Voices the narration and measures each clip |
| `work/retime.mjs` | Stretches the scenes to fit the narration and writes `timeline.js` |
| `work/stage.html` | Draws any moment of the video for a given time |
| `work/render.cjs` | Renders the stage into frames (or stills for checking) |
| `work/synth.mjs` | Synthesises a calm music bed with click and chapter sounds |
| `work/make-bed.mjs` | Or turns a song of your own into the music bed |
| `work/mix.mjs` | Puts the voice over the music, ducking the music while he speaks |
| `work/mux.mjs` | Joins frames and audio into `brag.mp4`, poster first |
| `work/build.mjs` | Runs everything from retiming to `brag.mp4` |
| `work/sheet.sh` | Tiles stills into one contact sheet for a quick look |

## Rebuilding it

Run everything from the repository root.

1. **Demo content.** Start the throwaway server (`waymark-video` in `.claude/launch.json`, port
   4319, workspace `brag-output/work/ws`), then fill it:
   `node brag-output/work/prep.mjs <a workspace folder that has roadmaps/ml>`.
   Never point the server at a real workspace: the capture adds checkpoints and notes.
2. **Screens.** `npx electron brag-output/work/capture.cjs --only=<shot>`, one shot per run (some
   pages crash the next capture if they share a process). Each run updates `shots/shots.json`.
3. **Voice.** `python brag-output/work/voice.py` (default voice `en-US-AndrewNeural`, a little
   faster and higher for energy). Pass another voice name to change it.
4. **Video.** `node brag-output/work/build.mjs`, or `node brag-output/work/build.mjs "song.m4a"`
   to use a song instead of the synthesised music.

To check pictures without rendering the whole video:
`npx electron brag-output/work/render.cjs --stills=12.5,40,95`, then
`bash brag-output/work/sheet.sh brag-output/work/sheet/check.png brag-output/work/stills/*.png`.

## Voice and music

- The narration is written for school and college students: short, upbeat lines, one per
  scene. Each scene lasts at least as long as its line plus a breath, so the video length
  follows the narration (`retime.mjs`).
- The voices come from Microsoft's online neural speech service through `edge-tts`, so the
  narration text is sent to Microsoft. Nothing else is.
- The music is levelled to -21 LUFS, then ducked by a sidechain compressor whenever the voice
  plays. The final mix is normalised to -16 LUFS, which suits phones and social feeds.
- Only use a song you may share. A commercial track can get the video muted or blocked on
  LinkedIn or YouTube, and must never be committed here.

## When something goes wrong

- **The render stops partway** and the log goes quiet: the offscreen window stopped painting.
  It happens when the render runs as a detached background job. Run it in a normal terminal;
  `render.cjs` also caps every wait and logs `stalled … at frame N` if it gets stuck.
- **A still shows the previous moment:** a newly shown 4K screenshot takes a beat to decode.
  Stills mode already renders each time twice with a pause in between.
- **Text in a shot looks wrong** (for example a new checkpoint still named "New checkpoint"):
  an earlier capture left changes in the demo workspace. Delete the extra checkpoints, run
  `prep.mjs` again, then recapture that one shot.
