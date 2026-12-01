(async () => {
  const button = document.getElementById("advent-push-button");
  const status = document.getElementById("advent-push-status");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (appleMobile && !standalone) {
    status.textContent = "En el iPhone, abre el calendario en Safari, toca Compartir y elige Añadir a pantalla de inicio. Después abre el icono del calendario.";
    return;
  }
  if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) {
    status.textContent = "Este navegador no admite los avisos del calendario.";
    return;
  }

  status.textContent = "Cargando avisos…";
  try {
    const response = await fetch("./push/config.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Configuración inaccesible");
    const { appId } = await response.json();
    if (!appId) {
      status.textContent = "Los avisos estarán disponibles cuando se active el servicio.";
      return;
    }

    window.OneSignalDeferred = window.OneSignalDeferred || [];
    const sdk = new Promise((resolve, reject) => {
      window.OneSignalDeferred.push(resolve);
      const script = document.createElement("script");
      script.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
      script.onerror = reject;
      document.head.append(script);
    });
    const OneSignal = await sdk;
    await OneSignal.init({
      appId,
      serviceWorkerPath: "CalendarioMaria/push/OneSignalSDKWorker.js",
      serviceWorkerParam: { scope: "/CalendarioMaria/push/" },
      welcomeNotification: { disable: true }
    });
    if (!OneSignal.Notifications.isPushSupported()) {
      status.textContent = "Este navegador no admite los avisos del calendario.";
      return;
    }

    const subscription = OneSignal.User.PushSubscription;
    function render() {
      const active = subscription.optedIn && Boolean(subscription.id);
      status.textContent = active
        ? "Avisos activados en este dispositivo."
        : Notification.permission === "denied"
          ? "El permiso está bloqueado. Puedes cambiarlo en los ajustes de notificaciones."
          : "";
      button.textContent = active ? "Desactivar avisos" : "Activar avisos";
      button.disabled = Notification.permission === "denied";
    }
    subscription.addEventListener("change", render);
    OneSignal.Notifications.addEventListener("permissionChange", render);
    button.addEventListener("click", async () => {
      button.disabled = true;
      let failed = false;
      try {
        if (subscription.optedIn && subscription.id) await subscription.optOut();
        else await subscription.optIn();
      } catch {
        failed = true;
      } finally {
        render();
        if (failed) status.textContent = "No se pudo cambiar el estado de los avisos. Inténtalo otra vez.";
      }
    });
    render();
  } catch {
    status.textContent = "No se pudo conectar con el servicio de avisos. Vuelve a abrir el calendario para reintentar.";
  }
})();
