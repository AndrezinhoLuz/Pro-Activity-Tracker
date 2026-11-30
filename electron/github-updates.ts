import {app,ipcMain} from 'electron';
import {autoUpdater} from 'electron-updater';

ipcMain.handle('update:check-github',async()=>{
  if(!app.isPackaged)throw new Error('Updates are available in the installed app.');
  await autoUpdater.checkForUpdates();
  return true;
});

let automaticUpdateTimer:NodeJS.Timeout|undefined;
app.on('before-quit',()=>{if(automaticUpdateTimer)clearTimeout(automaticUpdateTimer)});
app.whenReady().then(()=>{
  if(!app.isPackaged)return;

  automaticUpdateTimer=setTimeout(()=>{
    autoUpdater.autoDownload=true;
    autoUpdater.autoInstallOnAppQuit=true;
    void autoUpdater.checkForUpdates().catch(error=>{
      console.error('Automatic update check failed:',error);
    });
  },3000);
});

