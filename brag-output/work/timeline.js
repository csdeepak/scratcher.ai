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
      views: [[51.6, 'full'], [52.8, ['create', 1150, 0.25]]],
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
  ];

  const CLICKS = SCENES.flatMap((s) => s.clicks ?? []);
  const api = { TOTAL, CHAPTERS, SCENES, CLICKS };
  if (typeof module !== 'undefined') module.exports = api;
  else root.TIMELINE = api;
})(this);
