import { app, BrowserWindow, ipcMain, safeStorage, shell } from "electron";
import { join } from "node:path";
import { createChatGPT, ChatGPTError, type CredentialEncryption, type ResponseInputMessage } from "@siwc/local";

let mainWindow: BrowserWindow | null = null;
const chatgpt = createChatGPT({
  appName: "Better",
  appId: "better",
  redirectPort: 0,
  sendHostId: true,
  storageDir: join(app.getPath("userData"), "chatgpt"),
  credentialEncryption: {
    id: "better-electron-safe-storage-v1",
    isAvailable: () => {
      if (!safeStorage.isEncryptionAvailable()) return false;
      if (process.platform !== "linux") return true;
      return ["gnome_libsecret", "kwallet", "kwallet5", "kwallet6"].includes(safeStorage.getSelectedStorageBackend());
    },
    encrypt: (value: string) => safeStorage.encryptString(value),
    decrypt: (value: Uint8Array) => safeStorage.decryptString(Buffer.from(value)),
  } satisfies CredentialEncryption,
  openBrowser: async (value: string) => {
    const target = new URL(value);
    if (target.origin !== "https://auth.openai.com") throw new Error("Unexpected ChatGPT sign-in destination.");
    await shell.openExternal(target.href);
  },
});

function publishSession() {
  void chatgpt.getSession().then(session => {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("better:session", session);
  });
}

function assertTrusted(event: Electron.IpcMainInvokeEvent) {
  if (!mainWindow || event.sender !== mainWindow.webContents || event.senderFrame !== mainWindow.webContents.mainFrame) {
    throw new Error("Untrusted Better renderer.");
  }
}

function handle<T extends unknown[]>(channel: string, callback: (...args: T) => unknown) {
  ipcMain.handle("better:" + channel, (event, ...args: unknown[]) => {
    assertTrusted(event);
    return callback(...args as T);
  });
}

async function state() {
  const session = await chatgpt.getSession();
  const models = session.sharing ? await chatgpt.listModels().catch(() => []) : [];
  return { session, models };
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1240, height: 820, minWidth: 760, minHeight: 600,
    backgroundColor: "#111210",
    webPreferences: {
      preload: join(__dirname, "preload.cjs"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      devTools: !app.isPackaged,
    },
  });
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  mainWindow.webContents.on("will-navigate", event => event.preventDefault());
  mainWindow.on("closed", () => { mainWindow = null; });
  void mainWindow.loadFile(join(__dirname, "../out/index.html"));
}

app.whenReady().then(() => {
  handle("state", () => state());
  handle("sign-in", async () => {
    const session = await chatgpt.signIn();
    const models = session.sharing ? await chatgpt.listModels().catch(() => []) : [];
    return { session, models };
  });
  handle("enable-plan-usage", async () => {
    const session = await chatgpt.signIn({ reconsent: true });
    const models = session.sharing ? await chatgpt.listModels().catch(() => []) : [];
    return { session, models };
  });
  handle("disconnect", async () => {
    await chatgpt.disconnect();
    return state();
  });
  handle("chat", async (input: { model: string; messages: ResponseInputMessage[] }) => {
    const session = await chatgpt.getSession();
    if (session.status !== "connected" || !session.sharing) {
      throw new ChatGPTError("sharing_not_enabled", "Connect ChatGPT and approve ChatGPT plan usage before sending messages.");
    }
    if (!input || typeof input.model !== "string" || !Array.isArray(input.messages) || input.messages.length < 1 || input.messages.length > 80) {
      throw new ChatGPTError("invalid_request", "The chat request is invalid.");
    }
    const models = await chatgpt.listModels();
    if (!models.some(model => model.slug === input.model)) throw new ChatGPTError("model_not_available", "Choose a model available to your ChatGPT account.");
    const messages = input.messages.map(message => {
      if (!message || !["user", "assistant"].includes(message.role) || typeof message.content !== "string" || message.content.length > 40000) {
        throw new ChatGPTError("invalid_request", "A message is invalid or too large.");
      }
      return { role: message.role, content: message.content };
    });
    const result = await chatgpt.streamResponse({
      model: input.model,
      input: messages,
      onDelta: delta => {
        if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("better:chat-delta", delta);
      },
    });
    return { text: result.text };
  });
  handle("open-usage", async () => shell.openExternal("https://chatgpt.com/settings/usage"));
  chatgpt.subscribe(publishSession);
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
}).catch(error => {
  console.error("Better failed to start:", error instanceof Error ? error.message : "unknown error");
});

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
app.on("before-quit", () => chatgpt.cancelSignIn());
