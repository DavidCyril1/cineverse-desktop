// Legacy Windows 7/8/8.1 entry point (Electron 22).
// Auto-update is disabled for this build: the modern release feed would
// deliver a Windows 10+ Electron build that cannot run on Windows 7.
process.env.CINEVERSE_LEGACY_WIN7 = "1";
require("./main.js");
