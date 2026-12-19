const { app, BrowserWindow, shell, Menu, session, nativeImage } = require("electron");
const path = require("path");

const HOME_URL = process.env.CINEVERSE_URL || "https://cinverse.com.ng";

// Single instance
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

let mainWindow = null;

function iconPath() {
  // Prefer .ico on Windows after build; png works in dev
  const ico = path.join(__dirname, "build", "icon.ico");
  const png = path.join(__dirname, "assets", "icon.png");
  try {
    const fs = require("fs");
    if (fs.existsSync(ico)) return ico;
  } catch (_) {}
  return png;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: "Cinverse",
    backgroundColor: "#0b0f14",
    icon: iconPath(),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  // Open external links in the system browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const u = new URL(url);
      const home = new URL(HOME_URL);
      if (u.hostname === home.hostname || u.hostname.endsWith(".cinverse.com.ng")) {
        return { action: "allow" };
      }
    } catch (_) {}
    shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    try {
      const u = new URL(url);
      const home = new URL(HOME_URL);
      const allowed =
        u.hostname === home.hostname ||
        u.hostname.endsWith(".cinverse.com.ng") ||
        u.hostname.endsWith("accounts.google.com") ||
        u.hostname.endsWith("google.com");
      if (!allowed) {
        event.preventDefault();
        shell.openExternal(url);
      }
    } catch (_) {}
  });

  mainWindow.loadURL(HOME_URL);

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  // Minimal menu (File/Edit/View/Window)
  const template = [
    {
      label: "Cinverse",
      submenu: [
        { label: "Home", click: () => mainWindow?.loadURL(HOME_URL) },
        { label: "Reload", role: "reload" },
        { type: "separator" },
        { label: "Quit", role: "quit" },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "selectAll" },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("second-instance", () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
