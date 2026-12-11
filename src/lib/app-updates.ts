import { useEffect, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { useApp } from "./store";

export function useAppUpdates() {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
  const [reloadReady, setReloadReady] = useState(false);
  const {
    needRefresh: [updateReady],
    offlineReady: [offlineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, worker) {
      setRegistration(worker);
    },
    // Workbox can otherwise reload before the app has finished an edit.
    onNeedReload() {},
    onRegisterError(error) {
      console.warn("Offline setup unavailable", error);
    },
  });

  useEffect(() => {
    if (!registration) return;
    let controller = navigator.serviceWorker.controller;
    function onControllerChange() {
      const next = navigator.serviceWorker.controller;
      if (controller && next && next !== controller) setReloadReady(true);
      controller = next;
    }
    navigator.serviceWorker.addEventListener(
      "controllerchange",
      onControllerChange,
    );
    let checking = false;
    const checkForUpdate = async () => {
      if (
        checking ||
        !navigator.onLine ||
        document.visibilityState !== "visible"
      )
        return;
      checking = true;
      try {
        await registration.update();
      } catch {
        // Keep the cached app usable if the connection drops during a check.
      } finally {
        checking = false;
      }
    };
    void checkForUpdate();
    document.addEventListener("visibilitychange", checkForUpdate);
    window.addEventListener("pageshow", checkForUpdate);
    window.addEventListener("focus", checkForUpdate);
    window.addEventListener("online", checkForUpdate);
    return () => {
      document.removeEventListener("visibilitychange", checkForUpdate);
      window.removeEventListener("pageshow", checkForUpdate);
      window.removeEventListener("focus", checkForUpdate);
      window.removeEventListener("online", checkForUpdate);
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange,
      );
    };
  }, [registration]);

  useEffect(() => {
    if (!updateReady && !reloadReady) return;
    let activating = false;
    function applyUpdate() {
      if (activating || document.visibilityState !== "visible") return;
      const { pending, error } = useApp.getState();
      const video = document.querySelector("video");
      const speech = window.speechSynthesis;
      if (
        pending ||
        error ||
        document.querySelector("dialog[open], .baby-scene.expanded") ||
        (video && !video.paused && !video.ended) ||
        (speech?.speaking && !speech.paused)
      )
        return;

      if (reloadReady) {
        activating = true;
        window.location.reload();
      } else if (registration?.waiting) {
        activating = true;
        void updateServiceWorker().catch(() => {
          activating = false;
        });
      }
    }
    applyUpdate();
    const retry = window.setInterval(applyUpdate, 750);
    document.addEventListener("visibilitychange", applyUpdate);
    return () => {
      window.clearInterval(retry);
      document.removeEventListener("visibilitychange", applyUpdate);
    };
  }, [registration, reloadReady, updateReady, updateServiceWorker]);

  return offlineReady;
}
