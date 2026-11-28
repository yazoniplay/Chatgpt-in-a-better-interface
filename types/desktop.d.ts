export {};

declare global {
  interface BetterDesktopSession {
    status: "disconnected" | "connecting" | "connected" | "reauth_required";
    sharing: boolean;
    identity?: { name?: string; email?: string };
    error?: { message: string; code: string };
  }
  interface BetterDesktopModel { slug: string; displayName: string }
  interface Window {
    betterDesktop?: {
      getState(): Promise<{ session: BetterDesktopSession; models: BetterDesktopModel[] }>;
      signIn(): Promise<{ session: BetterDesktopSession; models: BetterDesktopModel[] }>;
      disconnect(): Promise<{ session: BetterDesktopSession; models: BetterDesktopModel[] }>;
      enablePlanUsage(): Promise<{ session: BetterDesktopSession; models: BetterDesktopModel[] }>;
      send(payload: { model: string; messages: { role: "user" | "assistant"; content: string }[] }): Promise<{ text: string }>;
      openUsage(): Promise<void>;
      onSession(callback: (session: BetterDesktopSession) => void): () => void;
      onDelta(callback: (delta: string) => void): () => void;
    };
  }
}
