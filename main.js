const { app, BrowserWindow } = require("electron");
const { spawn } = require("child_process");
const path = require("path");

let backend;

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile(path.join(__dirname, "frontened", "dist", "index.html"));
}

app.whenReady().then(() => {
  const serverPath = app.isPackaged
    ? path.join(process.resourcesPath, "app.asar.unpacked", "server")
    : path.join(__dirname, "server");

  console.log("==================================");
  console.log("Starting Employee Management System");
  console.log("Server Path:", serverPath);
  console.log("==================================");

  // Start Backend Server
  backend = spawn("node", ["index.js"], {
    cwd: serverPath,
    shell: true,
    windowsHide: true,
  });

  backend.stdout.on("data", (data) => {
    console.log("SERVER:", data.toString());
  });

  backend.stderr.on("data", (data) => {
    console.error("SERVER ERROR:", data.toString());
  });

  backend.on("error", (err) => {
    console.error("SPAWN ERROR:", err);
  });

  backend.on("close", (code) => {
    console.log("SERVER CLOSED:", code);
  });

  // Give backend time to start
  setTimeout(() => {
    createWindow();
  }, 3000);
});

app.on("window-all-closed", () => {
  if (backend) {
    backend.kill();
  }

  app.quit();
});