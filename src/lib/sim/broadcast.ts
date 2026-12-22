export type SyncEvent =
  | { type: "POOL_CREATED"; poolId: string; senderTab: string; payload: unknown }
  | { type: "POOL_UPDATED"; poolId: string; senderTab: string; payload: unknown }
  | { type: "NOTIFICATION_PUSHED"; senderTab: string; payload: unknown }
  | { type: "ENVELOPE_VOTE"; sessionId: string; senderTab: string; payload: unknown }
  | { type: "WALL_POST_ADDED"; senderTab: string; payload: unknown }
  | { type: "CLOCK_CHANGED"; iso: string; senderTab: string };

const CHANNEL_NAME = "swiggy-campus-mode-sync-v1";
const TAB_ID =
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `tab-${Math.random().toString(36).slice(2)}`;

let channel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return null;
  }
  if (!channel) {
    channel = new BroadcastChannel(CHANNEL_NAME);
  }
  return channel;
}

export function getTabId(): string {
  return TAB_ID;
}

export type SyncEventPayload =
  | { type: "POOL_CREATED"; poolId: string; payload: unknown }
  | { type: "POOL_UPDATED"; poolId: string; payload: unknown }
  | { type: "NOTIFICATION_PUSHED"; payload: unknown }
  | { type: "ENVELOPE_VOTE"; sessionId: string; payload: unknown }
  | { type: "WALL_POST_ADDED"; payload: unknown }
  | { type: "CLOCK_CHANGED"; iso: string };

export function broadcastSync(event: SyncEventPayload): void {
  const ch = getChannel();
  if (!ch) return;
  try {
    ch.postMessage({ ...event, senderTab: TAB_ID });
  } catch {
    // ignore closed channel errors
  }
}

export function subscribeSync(handler: (event: SyncEvent) => void): () => void {
  const ch = getChannel();
  if (!ch) return () => {};
  const listener = (msg: MessageEvent<SyncEvent>) => {
    if (!msg.data || msg.data.senderTab === TAB_ID) return;
    handler(msg.data);
  };
  ch.addEventListener("message", listener);
  return () => ch.removeEventListener("message", listener);
}
