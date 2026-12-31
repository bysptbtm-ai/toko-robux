"use client";

let snapPromise: Promise<void> | null = null;

export function loadSnap(clientKey: string, isProduction: boolean): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("NO_WINDOW"));
  if (snapPromise) return snapPromise;
  snapPromise = new Promise<void>((resolve, reject) => {
    const src = isProduction ? "https://app.midtrans.com/snap/snap.js" : "https://app.sandbox.midtrans.com/snap/snap.js";
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) { resolve(); return; }
    const script = document.createElement("script");
    script.src = src;
    script.setAttribute("data-client-key", clientKey);
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("SNAP_SCRIPT_FAILED"));
    document.body.appendChild(script);
  });
  return snapPromise;
}

export async function payWithSnap(params: {
  token: string;
  clientKey: string;
  isProduction: boolean;
}): Promise<"success" | "pending" | "closed"> {
  await loadSnap(params.clientKey, params.isProduction);
  const holder = window as unknown as { snap?: { pay: (t: string, cb: Record<string, () => void>) => void } };
  if (!holder.snap?.pay) throw new Error("SNAP_UNAVAILABLE");
  return new Promise((resolve, reject) => {
    holder.snap!.pay(params.token, {
      onSuccess: () => { resolve("success"); },
      onPending: () => { resolve("pending"); },
      onError: () => reject(new Error("SNAP_ERROR")),
      onClose: () => { resolve("closed"); },
    });
  });
}