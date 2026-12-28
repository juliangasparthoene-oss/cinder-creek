'use strict';
const { contextBridge, ipcRenderer } = require('electron');
const arg = process.argv.find(a => a.startsWith('--cc-info=')) || '';
contextBridge.exposeInMainWorld('cinderApp', {
  info: decodeURIComponent(arg.slice(10)),
  fullscreen: () => ipcRenderer.send('vollbild'),
  quit: () => ipcRenderer.send('beenden')
});
