"use client";

import { useEffect, useState } from "react";
import { RefreshCw, X } from "lucide-react";

export function ServiceWorkerRegistration() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [registration, setRegistration] =
    useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    const registerSW = async () => {
      try {
        const reg = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });

        setRegistration(reg);

        // Check for updates periodically
        setInterval(() => {
          reg.update();
        }, 60 * 60 * 1000); // Every hour

        reg.addEventListener("updatefound", () => {
          const newWorker = reg.installing;
          if (!newWorker) return;

          newWorker.addEventListener("statechange", () => {
            if (
              newWorker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              // New version available
              setUpdateAvailable(true);
            }
          });
        });

        console.log("[App] Service Worker registered");
      } catch (error) {
        console.error("[App] Service Worker registration failed:", error);
      }
    };

    registerSW();

    // Handle controller change (new SW activated)
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      window.location.reload();
    });
  }, []);

  const handleUpdate = () => {
    if (!registration?.waiting) return;

    registration.waiting.postMessage("skipWaiting");
    setUpdateAvailable(false);
  };

  if (!updateAvailable) return null;

  return (
    <div className="fixed top-4 left-4 right-4 z-50 animate-in slide-in-from-top duration-300">
      <div className="max-w-lg mx-auto bg-accent text-background rounded-xl p-3 shadow-xl">
        <div className="flex items-center gap-3">
          <RefreshCw className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium flex-1">
            Une nouvelle version est disponible
          </p>
          <button
            onClick={handleUpdate}
            className="px-3 py-1 bg-background text-accent text-sm font-medium
              rounded-lg hover:bg-background/90 transition-colors"
          >
            Mettre à jour
          </button>
          <button
            onClick={() => setUpdateAvailable(false)}
            className="p-1 hover:bg-accent-muted rounded-full transition-colors"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
