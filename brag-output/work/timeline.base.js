// The tutorial's script, as data: shared by the stage (pictures) and the soundtrack (click and
// chapter sounds land on the same times). Times in seconds; rectangles in the 1920×1080 page space.
(function (root) {
  const TOTAL = 125;

  const CHAPTERS = [
    { n: 1, title: 'Install', at: 8 },
    { n: 2, title: 'First start', at: 30 },
    { n: 3, title: 'Make a roadmap', at: 48 },
    { n: 4, title: 'Notebook pages', at: 68 },
    { n: 5, title: 'Study with your AI', at: 88 },
    { n: 6, title: 'Progress and sharing', at: 110 },
  ];

  // Scenes: `shot` is a captured screen (shots/<name>.png) or a drawn one ('smartscreen', 'installer');
  // `views` are camera keyframes [time, rect or 'full'] eased between; `cursor` are [time, target]
  // moves (target = rect name or [x, y]); `clicks` are times; `glow` highlights a rect over [from, to].
  const SCENES = [
    { from: 0, to: 3.6, card: 'title' },
    {
      from: 3.6, to: 8, shot: 'ml-map',
      views: [[3.6, 'full'], [8, [230, 60, 1100, 619]]],
      caption: 'Turn any subject into a map of topics, with a notebook page for each one.',
    },

    // 1 · Install
    {
      from: 8, to: 15, shot: 'release',
      views: [[8, 'full'], [10, ['exe', 1180]]],
      cursor: [[8.6, [1500, 300]], [12.2, 'exe']], clicks: [12.8], glow: ['exe', 11.6, 15],
      caption: 'Open the Releases page of github.com/csdeepak/scratcher.ai and download Waymark-Setup .exe (Mac: .dmg · Linux: .AppImage).',
    },
    {
      from: 15, to: 23, shot: 'smartscreen',
      views: [[15, 'full']],
      cursor: [[15.4, [1300, 820]], [17.2, 'moreinfo'], [20.0, 'runanyway']], clicks: [17.8, 20.6],
      caption: 'Windows may warn about an “unknown publisher” (the app isn’t code-signed yet). Click More info → Run anyway.',
    },
    {
      from: 23, to: 30, shot: 'installer',
      views: [[23, 'full']],
      cursor: [[23.3, [1250, 760]], [24.4, 'next'], [28.2, 'finish']], clicks: [24.9, 28.8],
      caption: 'Click through the installer: “Only for me” needs no admin rights. Keep Run Waymark ticked and Finish.',
    },

    // 2 · First start
    {
      from: 30, to: 38, shot: 'welcome',
      views: [[30, 'full'], [32, ['field', 1100]]],
      cursor: [[30.6, [1200, 900]], [32.6, 'field'], [36.0, 'cont']], clicks: [36.6], glow: ['status', 33.2, 36],
      caption: 'First start: choose where your notes live. The suggested folder is fine, and Waymark checks it for you.',
    },
    {
      from: 38, to: 43, shot: 'connect',
      views: [[38, 'full'], [39.6, ['claude', 1250, 0.6]]],
      glow: ['claude', 39.8, 43],
      caption: 'Connect your AI: Claude, ChatGPT (Codex), Cursor or Gemini work in that same folder.',
    },
    {
      from: 43, to: 48, shot: 'connect-prompt',
      views: [[43, ['prompt', 1250]]],
      cursor: [[43.3, [1100, 700]], [44.8, 'copy'], [46.8, 'start']], clicks: [45.3, 47.3],
      caption: 'Copy the first prompt into your AI to draft a roadmap, then Start using Waymark.',
    },

    // 3 · Make a roadmap
    {
      from: 48, to: 51.6, shot: 'home',
      views: [[48, 'full']],
      cursor: [[48.4, [900, 700]], [50.2, 'newBtn']], clicks: [50.8],
      caption: 'Your library holds every roadmap. Click New roadmap.',
    },
    {
      from: 51.6, to: 57, shot: 'new-roadmap',
      views: [[51.6, 'full'], [52.8, ['title', 1250, 0.4]]],
      cursor: [[52.2, 'title'], [55.6, 'create']], clicks: [56.2], glow: ['title', 52.8, 55],
      caption: 'Pick Learning (or General), type a name, choose a colour, then Create roadmap.',
    },
    {
      from: 57, to: 62, shot: 'ds-map',
      views: [[57, 'full'], [58.4, ['node', 1000]]],
      cursor: [[57.4, [1300, 300]], [58.6, 'node']], clicks: [59.1],
      caption: 'Select a topic and press A to add a sub-topic, or N for the next one.',
    },
    {
      from: 62, to: 68, shot: 'ds-rename',
      views: [[62, ['input', 1000, 0.35]]],
      glow: ['input', 62.6, 68],
      caption: 'Type the name right on the map. Drag to rearrange, and Ctrl+Z undoes anything.',
    },

    // 4 · Notebook pages
    {
      from: 68, to: 72.6, shot: 'ml-map',
      views: [[68, 'full'], [69.6, ['start', 1150]]],
      cursor: [[68.4, [1400, 700]], [70.2, 'start']], clicks: [70.8],
      caption: 'Click any checkpoint to open its notebook page.',
    },
    {
      from: 72.6, to: 77, shot: 'page',
      views: [[72.6, 'full'], [74, [1180, 48, 740, 416]]],
      caption: 'Each page holds the explanation, objectives, your notes, resources and progress.',
    },
    {
      from: 77, to: 82, shot: 'editor',
      views: [[77, ['bar', 980, 0.3]]],
      glow: ['bar', 77.8, 82],
      caption: 'Click to write. A formatting bar appears, and maths and code render as you type.',
    },
    {
      from: 82, to: 85.4, shot: 'notes',
      views: [[82, ['play', 960]]],
      cursor: [[82.3, [1400, 500]], [83.6, 'play']], glow: ['play', 83.4, 85.4],
      caption: 'A YouTube link on its own line plays right in your notes.',
    },
    {
      from: 85.4, to: 88, shot: 'attachments',
      views: [[85.4, ['pdf', 960]]],
      cursor: [[85.6, [1500, 700]], [86.6, 'pdf']], glow: ['pdf', 86.4, 88],
      caption: 'Drop in PDFs and screenshots; click to open them.',
    },

    // 5 · Study with your AI
    {
      from: 88, to: 96, shot: 'agent',
      views: [[88, 'full'], [89.4, ['pickers', 1250, 0.2]], [92.4, ['copy', 1250, 0.7]]],
      cursor: [[88.4, [1000, 800]], [89.8, 'pickers'], [91.2, 'start'], [93.4, 'copy']], clicks: [91.7, 94.0],
      caption: 'Study with your AI: ⋯ → Work with an agent. Pick a checkpoint, choose Start a session, copy the prompt into your AI.',
    },
    {
      from: 96, to: 100, shot: 'agent-wrapup',
      views: [[96, ['wrap', 1250, 0.3]]],
      cursor: [[96.2, [900, 700]], [97.2, 'wrap'], [98.6, 'copy']], clicks: [97.7, 99.1],
      caption: 'Then copy Wrap up: the AI writes the session into your notes.',
    },
    {
      from: 100, to: 105, shot: 'ai-note',
      views: [[100, 'full'], [101.2, ['note', 900]]],
      glow: ['note', 101.6, 105],
      caption: 'It adds a dated session note under My notes, and never rewrites what you wrote.',
    },
    {
      from: 105, to: 110, shot: 'review',
      views: [[105, 'full'], [106.2, ['keep', 1100, 0.3]]],
      cursor: [[105.4, [1100, 800]], [107.4, 'keep']], clicks: [108.0],
      caption: 'Every AI change waits in Review: Keep it or Revert it.',
    },

    // 6 · Progress and sharing
    {
      from: 110, to: 113.6, shot: 'status-menu',
      views: [[110, ['menu', 1100]]],
      glow: ['menu', 110.6, 113.6],
      caption: 'Only you mark progress: set the status and “can I explain it?”.',
    },
    {
      from: 113.6, to: 117, shot: 'export',
      views: [[113.6, ['dialog', 1350]]],
      cursor: [[113.9, [1300, 800]], [115.2, 'pdf']], clicks: [115.8],
      caption: 'Export any roadmap as a PDF or a web page to share.',
    },
    {
      from: 117, to: 120.6, shot: 'feedback',
      views: [[117, ['feedback', 1000, 0.7]]],
      cursor: [[117.3, [1500, 700]], [118.6, 'feedback']], glow: ['feedback', 118.4, 120.6],
      caption: 'Tried it? ⋯ → Send feedback, and tell me what to improve.',
    },
    { from: 120.6, to: 125, card: 'end' },
  ];

  const CLICKS = SCENES.flatMap((s) => s.clicks ?? []);
  const api = { TOTAL, CHAPTERS, SCENES, CLICKS };
  if (typeof module !== 'undefined') module.exports = api;
  else root.TIMELINE = api;
})(this);
