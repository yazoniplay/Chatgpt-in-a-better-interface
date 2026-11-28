import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("betterDesktop", {
  getState: () => ipcRenderer.invoke("better:state"),
  signIn: () => ipcRenderer.invoke("better:sign-in"),
  disconnect: () => ipcRenderer.invoke("better:disconnect"),
  enablePlanUsage: () => ipcRenderer.invoke("better:enable-plan-usage"),
  send: (payload: { model: string; messages: { role: "user" | "assistant"; content: string }[] }) => ipcRenderer.invoke("better:chat", payload),
  openUsage: () => ipcRenderer.invoke("better:open-usage"),
  onSession: (callback: (state: unknown) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, value: unknown) => callback(value);
    ipcRenderer.on("better:session", listener);
    return () => ipcRenderer.removeListener("better:session", listener);
  },
  onDelta: (callback: (delta: string) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, delta: string) => callback(delta);
    ipcRenderer.on("better:chat-delta", listener);
    return () => ipcRenderer.removeListener("better:chat-delta", listener);
  },
});
