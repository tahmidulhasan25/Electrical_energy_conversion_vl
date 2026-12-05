const { app, BrowserWindow, Menu } = require("electron");
const path = require("path");

function createWindow() {
const win = new BrowserWindow({
width: 1366,
height: 860,
minWidth: 1024,
minHeight: 700,
title: "CoreLab Electrical",
backgroundColor: "#070d16",
webPreferences: {
contextIsolation: true,
nodeIntegration: false
}
});

win.loadFile(path.join(__dirname, "index.html"));
}

app.whenReady().then(() => {
const menuTemplate = [
{
label: "CoreLab Electrical",
submenu: [
{ role: "reload", label: "Reload Lab Bench" },
{ role: "togglefullscreen", label: "Toggle Full Screen" },
{ type: "separator" },
{ role: "quit", label: "Exit" }
]
},
{
label: "View",
submenu: [
{ role: "zoomIn" },
{ role: "zoomOut" },
{ role: "resetZoom" },
{ role: "toggleDevTools", label: "Developer Console" }
]
}
];
Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate));
createWindow();
});

app.on("window-all-closed", () => {
if (process.platform !== "darwin") app.quit();
});
