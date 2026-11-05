// Preload for capturing the desktop-only screens (welcome page, Connect your AI) in a plain window:
// the same bridge shape as electron/preload.ts, answering like a first start on a new computer.
const { contextBridge } = require('electron');
const suggested = 'C:\\Users\\you\\Documents\\Waymark';
contextBridge.exposeInMainWorld('waymarkDesktop', {
  isDesktop: true,
  platform: 'win32',
  showWorkspace: async () => null,
  setupInfo: async () => ({ suggested, current: null, platform: 'win32' }),
  inspectFolder: async (dir) => ({ path: dir, state: 'new' }),
  chooseFolder: async () => null,
  useFolder: async () => ({ ok: true }),
  moveWorkspace: async () => ({ ok: true }),
  openFile: async () => ({ ok: true }),
  onOpen: () => () => {},
});
