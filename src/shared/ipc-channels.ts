export const IPC = {
  PTY_CREATE: 'pty:create',
  PTY_WRITE: 'pty:write',
  PTY_RESIZE: 'pty:resize',
  PTY_DESTROY: 'pty:destroy',
  PTY_DATA: 'pty:data',     // suffixed with :id
  PTY_EXIT: 'pty:exit',     // suffixed with :id
  SESSION_SAVE: 'session:save',
  SESSION_LOAD: 'session:load',
  APP_MINIMIZE: 'app:minimize',
  APP_MAXIMIZE: 'app:maximize',
  APP_CLOSE: 'app:close',
} as const
