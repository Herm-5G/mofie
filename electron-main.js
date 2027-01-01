const { app, BrowserWindow, session, shell } = require("electron");
const path = require("path");

app.commandLine.appendSwitch("js-flags", "--max-old-space-size=128");
app.commandLine.appendSwitch("enable-features", "UseEcoQoSForBackgroundProcess");
app.commandLine.appendSwitch("disable-background-timer-throttling", "false");

if (process.platform === "win32") {
  app.setAppUserModelId("com.mofie.desktop");
}

let mainWindow = null;

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 420,
    minHeight: 600,
    title: "Mofie",
    icon: path.join(__dirname, "icon.png"),
    backgroundColor: "#0b141a",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: true
    }
  });

  mainWindow.on("minimize", () => {
    mainWindow.webContents.setBackgroundThrottling(true);
  });

  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    const allowedPermissions = [
      "notifications",
      "media",
      "mediaKeySystem",
      "geolocation",
      "clipboard-read",
      "clipboard-sanitized-write"
    ];
    callback(allowedPermissions.includes(permission));
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    const isAuthPopup =
      url.startsWith("https://google.com") ||
      url.startsWith("https://firebaseapp.com") ||
      url.startsWith("https://github.io");

    if (isAuthPopup) {
      return {
        action: "allow",
        overrideBrowserWindowOptions: {
          width: 500,
          height: 650,
          autoHideMenuBar: true,
          parent: mainWindow,
          modal: false,
          webPreferences: {
            contextIsolation: true,
            nodeIntegration: false
          }
        }
      };
    }

    shell.openExternal(url);
    return { action: "deny" };
  });

  // Load bundled local index.html for instant 0.3s startup
  mainWindow.loadFile(path.join(__dirname, "index.html"));

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
