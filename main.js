const { app, BrowserWindow, shell, Menu, session, dialog, Notification } = require("electron");
const path = require("path");
const fs = require("fs");

const HOME_URL = process.env.CINEVERSE_URL || "https://cinverse.com.ng";
const APP_NAME = "Cinverse";

app.setName(APP_NAME);
if (process.platform === "win32") app.setAppUserModelId("ng.com.cinverse.desktop");

// Single instance: a second launch focuses the existing window.
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();

let mainWindow = null;

// Hosts allowed to navigate inside the app window: Cinverse itself, Google
// sign-in, and Flutterwave checkout (VIP payments). Everything else opens
// in the user's default browser.
const IN_APP_HOSTS = [
  "cinverse.com.ng",
  "accounts.google.com",
  "checkout.flutterwave.com",
  "api.flutterwave.com",
];

function isInAppUrl(url) {
  try {
    const u = new URL(url);
    if (u.protocol === "file:") return true;
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    return IN_APP_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith("." + h));
  } catch (_) {
    return false;
  }
}

function iconPath() {
  const ico = path.join(__dirname, "build", "icon.ico");
  const png = path.join(__dirname, "assets", "icon.png");
  return process.platform === "win32" && fs.existsSync(ico) ? ico : png;
}

// --- Window state persistence -------------------------------------------------
const stateFile = () => path.join(app.getPath("userData"), "window-state.json");

function loadWindowState() {
  try {
    const s = JSON.parse(fs.readFileSync(stateFile(), "utf8"));
    if (s && s.width >= 900 && s.height >= 600) return s;
  } catch (_) {}
  return { width: 1280, height: 800, maximized: false };
}

function saveWindowState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  try {
    const bounds = mainWindow.getNormalBounds();
    fs.writeFileSync(
      stateFile(),
      JSON.stringify({ ...bounds, maximized: mainWindow.isMaximized() })
    );
  } catch (_) {}
}

// --- Downloads ------------------------------------------------------------------
// Movie/episode downloads save straight to Downloads/Cinverse with a progress
// bar on the taskbar icon and a notification when done.
function setupDownloads() {
  session.defaultSession.on("will-download", (_event, item) => {
    const dir = path.join(app.getPath("downloads"), "Cinverse");
    try { fs.mkdirSync(dir, { recursive: true }); } catch (_) {}

    const filename = item.getFilename() || "cinverse-download";
    let savePath = path.join(dir, filename);
    if (fs.existsSync(savePath)) {
      const ext = path.extname(filename);
      const base = path.basename(filename, ext);
      let i = 1;
      while (fs.existsSync(savePath)) savePath = path.join(dir, `${base} (${i++})${ext}`);
    }
    item.setSavePath(savePath);

    item.on("updated", (_e, state) => {
      if (!mainWindow || mainWindow.isDestroyed()) return;
      if (state === "progressing" && !item.isPaused()) {
        const total = item.getTotalBytes();
        mainWindow.setProgressBar(total > 0 ? item.getReceivedBytes() / total : 2);
      }
    });

    item.once("done", (_e, state) => {
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.setProgressBar(-1);
      const name = path.basename(savePath);
      if (state === "completed") {
        if (Notification.isSupported()) {
          const n = new Notification({
            title: "Download complete",
            body: name,
            icon: iconPath(),
          });
          n.on("click", () => shell.showItemInFolder(savePath));
          n.show();
        }
      } else if (state === "interrupted") {
        dialog.showMessageBox(mainWindow, {
          type: "warning",
          title: "Download interrupted",
          message: `“${name}” did not finish downloading. Check your connection and try again.`,
        }).catch(() => {});
      }
    });
  });
}

// --- Permissions ------------------------------------------------------------------
// Allow only what the player needs (fullscreen); deny camera/mic/location etc.
function setupPermissions() {
  const allowed = new Set(["fullscreen", "pointerLock", "mediaKeySystem"]);
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(allowed.has(permission));
  });
  session.defaultSession.setPermissionCheckHandler((_wc, permission) =>
    allowed.has(permission)
  );
}

function secureWebPreferences() {
  return {
    preload: path.join(__dirname, "preload.js"),
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: true,
    spellcheck: false,
    webviewTag: false,
  };
}

function guardWebContents(wc) {
  wc.setWindowOpenHandler(({ url }) => {
    if (isInAppUrl(url)) {
      return {
        action: "allow",
        overrideBrowserWindowOptions: {
          autoHideMenuBar: true,
          backgroundColor: "#0b0f14",
          icon: iconPath(),
          webPreferences: secureWebPreferences(),
        },
      };
    }
    shell.openExternal(url).catch(() => {});
    return { action: "deny" };
  });

  wc.on("will-navigate", (event, url) => {
    if (!isInAppUrl(url)) {
      event.preventDefault();
      shell.openExternal(url).catch(() => {});
    }
  });

  wc.on("will-attach-webview", (event) => event.preventDefault());
}

function createWindow() {
  const state = loadWindowState();
  mainWindow = new BrowserWindow({
    x: state.x,
    y: state.y,
    width: state.width,
    height: state.height,
    minWidth: 900,
    minHeight: 600,
    title: APP_NAME,
    backgroundColor: "#0b0f14",
    icon: iconPath(),
    autoHideMenuBar: true,
    show: false,
    webPreferences: secureWebPreferences(),
  });

  if (state.maximized) mainWindow.maximize();
  mainWindow.once("ready-to-show", () => mainWindow.show());

  guardWebContents(mainWindow.webContents);
  mainWindow.webContents.on("did-create-window", (child) => guardWebContents(child.webContents));

  // Offline / load-failure page with retry.
  mainWindow.webContents.on("did-fail-load", (_e, errorCode, _desc, validatedURL, isMainFrame) => {
    if (!isMainFrame || errorCode === -3 /* aborted */) return;
    if (validatedURL && validatedURL.startsWith("file:")) return;
    mainWindow.loadFile(path.join(__dirname, "offline.html")).catch(() => {});
  });

  // Keep the window title as Cinverse regardless of page title changes.
  mainWindow.on("page-title-updated", (event) => event.preventDefault());

  let saveTimer = null;
  const queueSave = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveWindowState, 400);
  };
  mainWindow.on("resize", queueSave);
  mainWindow.on("move", queueSave);
  mainWindow.on("maximize", queueSave);
  mainWindow.on("unmaximize", queueSave);
  mainWindow.on("close", saveWindowState);
  mainWindow.on("closed", () => { mainWindow = null; });

  mainWindow.loadURL(HOME_URL);
}

// --- Auto-update (GitHub Releases) -------------------------------------------------
function setupAutoUpdate() {
  if (!app.isPackaged) return;
  // Legacy Windows 7 build must never auto-update to a modern Electron
  // release (Windows 10+ only, would not run on Windows 7).
  if (process.env.CINEVERSE_LEGACY_WIN7 === "1") return;
  try {
    const { autoUpdater } = require("electron-updater");
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.on("update-downloaded", (info) => {
      dialog.showMessageBox(mainWindow, {
        type: "info",
        title: "Update ready",
        message: `Cinverse ${info.version} has been downloaded. Restart now to update?`,
        buttons: ["Restart now", "Later"],
        defaultId: 0,
        cancelId: 1,
      }).then(({ response }) => {
        if (response === 0) autoUpdater.quitAndInstall();
      }).catch(() => {});
    });
    autoUpdater.on("error", () => {}); // never bother the user with update errors
    autoUpdater.checkForUpdates().catch(() => {});
    setInterval(() => autoUpdater.checkForUpdates().catch(() => {}), 4 * 60 * 60 * 1000);
  } catch (_) {}
}

function buildMenu() {
  const template = [
    {
      label: APP_NAME,
      submenu: [
        { label: "Home", accelerator: "CmdOrCtrl+H", click: () => mainWindow?.loadURL(HOME_URL) },
        { label: "Reload", role: "reload" },
        { type: "separator" },
        {
          label: "Open Downloads Folder",
          click: () => shell.openPath(path.join(app.getPath("downloads"), "Cinverse")).catch(() => {}),
        },
        { type: "separator" },
        { label: `About Cinverse ${app.getVersion()}`, enabled: false },
        { label: "Quit", role: "quit" },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" }, { role: "redo" }, { type: "separator" },
        { role: "cut" }, { role: "copy" }, { role: "paste" }, { role: "selectAll" },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        { type: "separator" },
        { role: "resetZoom" }, { role: "zoomIn" }, { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
      ],
    },
    {
      label: "Navigate",
      submenu: [
        { label: "Back", accelerator: "Alt+Left", click: () => mainWindow?.webContents.navigationHistory.goBack() },
        { label: "Forward", accelerator: "Alt+Right", click: () => mainWindow?.webContents.navigationHistory.goForward() },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

if (gotLock) {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    setupDownloads();
    setupPermissions();
    buildMenu();
    createWindow();
    setupAutoUpdate();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}
