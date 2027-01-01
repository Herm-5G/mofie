const { app, BrowserWindow, session, shell } = require("electron");
const path = require("path");

const APP_URL = "https://herm-5g.github.io/mofie/";

// Set Windows App User Model ID so desktop notifications display "Mofie" properly
if (process.platform === "win32") {
  app.setAppUserModelId("com.mofie.desktop");
}

let mainWindow = null;

// Prevent multiple instances of Mofie from opening at once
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
      sandbox: true
    }
  });

  // 1. Grant desktop permissions (Notifications, Camera, Microphone, Geolocation)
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

  // 2. Allow Google Sign-In & Firebase Auth popups inside Electron, open other links externally
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    const isAuthPopup =
      url.startsWith("https://google.com") ||
      url.startsWith("https://firebaseapp.com") ||
      url.startsWith("https://herm-5g.github.io/mofie");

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

    // Open external shared links (WhatsApp, YouTube, websites) in the PC's default browser
    shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.loadURL(APP_URL);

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
