const { app, BrowserWindow, shell } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 420,
    minHeight: 600,
    backgroundColor: "#0b141a",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Load your live hosted app (or local index.html)
  win.loadURL("https://herm-5g.github.io/mofie/");

  // Open external links in default PC browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith("https://herm-5g.github.io/mofie")) {
      shell.openExternal(url);
      return { action: "deny" };
    }
    return { action: "allow" };
  });
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
