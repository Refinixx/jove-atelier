"use client";

/* eslint-disable react-hooks/set-state-in-effect -- PWA install prompt, service worker and online state hydrate after mount */

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, Download, Monitor, Share, Smartphone, WifiOff, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaContextValue {
  canInstall: boolean;
  isInstalled: boolean;
  isOnline: boolean;
  swReady: boolean;
  promptInstall: () => Promise<"accepted" | "dismissed" | "unavailable">;
  openHelp: () => void;
  closeHelp: () => void;
}

const PwaContext = createContext<PwaContextValue | null>(null);

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function usePwa(): PwaContextValue {
  const context = useContext(PwaContext);
  if (!context) throw new Error("usePwa must be used inside <PwaProvider>");
  return context;
}

export default function PwaProvider({ children }: { children: ReactNode }) {
  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [swReady, setSwReady] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    setIsInstalled(isStandaloneMode());
    setIsOnline(window.navigator.onLine);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setCanInstall(true);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setCanInstall(false);
      setIsInstalled(true);
      setHelpOpen(false);
    };
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    let cancelled = false;
    let interval: number | undefined;
    let reloaded = false;
    const hadController = Boolean(navigator.serviceWorker.controller);
    const onControllerChange = () => {
      // A new build's service worker took control — refresh the open app once so
      // installed Jové Atelier apps immediately show the latest version.
      if (!hadController || reloaded) return;
      reloaded = true;
      window.location.reload();
    };
    const checkForUpdate = (registration?: ServiceWorkerRegistration) => {
      if (registration) void registration.update().catch(() => undefined);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void navigator.serviceWorker.getRegistration("/").then(checkForUpdate);
    };
    const onOnline = () => void navigator.serviceWorker.getRegistration("/").then(checkForUpdate);

    navigator.serviceWorker.ready
      .then(() => {
        if (!cancelled) setSwReady(true);
      })
      .catch(() => undefined);
    if (process.env.NODE_ENV !== "production") {
      return () => {
        cancelled = true;
      };
    }
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onOnline);
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((registration) => {
        if (cancelled) return registration;
        setSwReady(true);
        checkForUpdate(registration);
        interval = window.setInterval(() => checkForUpdate(registration), 60 * 60 * 1000);
        return registration;
      })
      .catch(() => {
        // Registration can be blocked in private browsing; the site still works online.
      });
    return () => {
      cancelled = true;
      if (interval) window.clearInterval(interval);
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  const openHelp = useCallback(() => setHelpOpen(true), []);
  const closeHelp = useCallback(() => setHelpOpen(false), []);

  const promptInstall = useCallback(async (): Promise<"accepted" | "dismissed" | "unavailable"> => {
    if (isStandaloneMode()) {
      setIsInstalled(true);
      return "unavailable";
    }
    if (!deferredPrompt) {
      setHelpOpen(true);
      return "unavailable";
    }
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setCanInstall(false);
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
        return "accepted";
      }
      return "dismissed";
    } catch {
      setDeferredPrompt(null);
      setCanInstall(false);
      setHelpOpen(true);
      return "unavailable";
    }
  }, [deferredPrompt]);

  const value = useMemo<PwaContextValue>(
    () => ({ canInstall, isInstalled, isOnline, swReady, promptInstall, openHelp, closeHelp }),
    [canInstall, isInstalled, isOnline, swReady, promptInstall, openHelp, closeHelp],
  );

  return (
    <PwaContext.Provider value={value}>
      {children}
      <InstallHelpModal open={helpOpen} onClose={closeHelp} />
      {!isOnline ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[84px] left-1/2 z-[260] inline-flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-espresso px-4 py-2 text-[11px] font-bold text-cream md:bottom-5"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0 text-sun" />
          <span className="truncate">You&apos;re offline — showing your saved Jové Atelier pages</span>
        </div>
      ) : null}
    </PwaContext.Provider>
  );
}

function InstallHelpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const steps = [
    { icon: Monitor, title: "Chrome / Edge desktop", copy: "Click the install icon in the address bar, or open Menu → Cast, save and share → Install page as app." },
    { icon: Smartphone, title: "Android", copy: "Open the browser menu and choose Install app or Add to Home screen." },
    { icon: Share, title: "iPhone / iPad", copy: "In Safari tap Share, scroll down and choose Add to Home Screen." },
  ];

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-night/55 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Install the Jové Atelier app">
      <div className="w-full max-w-md rounded-[28px] border border-line bg-paper p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.14em] text-brand">
              <Download className="h-3 w-3" /> Jové Atelier app
            </span>
            <h2 className="mt-3 font-serif text-2xl font-semibold tracking-[-0.02em] text-ink">Install Jové Atelier on this device</h2>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
              Jové Atelier installs straight from your browser — no app store needed. It opens in its own window and updates automatically when new versions are released.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close install help" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-muted hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5 space-y-2.5">
          {steps.map((step) => (
            <div key={step.title} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cream text-brand">
                <step.icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[12px] font-extrabold text-ink">{step.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{step.copy}</p>
              </div>
            </div>
          ))}
        </div>
        <button type="button" onClick={onClose} className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-brand text-[12px] font-extrabold text-cream hover:bg-brand-deep">
          <Check className="h-4 w-4" /> Got it
        </button>
      </div>
    </div>
  );
}
