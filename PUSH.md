# Avisos de Adviento 2026

1. Crea una aplicación dedicada al calendario en OneSignal y configura **Web Push → Custom Code**. Usa `https://marcoschuliaramirez-bit.github.io` como origen y deja desactivados los avisos de bienvenida.
2. Guarda el **App ID** público en `push/config.json`. Espera a que Pages publique el cambio. Guarda la **App API Key** en **GitHub → Settings → Secrets and variables → Actions → New repository secret** con el nombre `ONESIGNAL_REST_API_KEY`.
3. En un iPhone con iOS 16.4 o posterior, abre el calendario en Safari, elige **Compartir → Añadir a pantalla de inicio**, abre su icono y toca **Activar avisos**. Comprueba en OneSignal que figura una suscripción web activa.
4. Envía un aviso de prueba a esa suscripción desde OneSignal, con la URL `https://marcoschuliaramirez-bit.github.io/CalendarioMaria/index.html?dia=1`. Comprueba que llega con el calendario cerrado y que al tocarlo abre el regalo del día.
5. En GitHub entra en **Actions → Programar avisos de Adviento → Run workflow** desde `main`. Comprueba en el registro que OneSignal aceptó cada fecha futura hasta el 24 de diciembre. OneSignal realiza los envíos a las 00:00 de Madrid sin depender de un cron de GitHub. Las 00:00 de Madrid corresponden a las 23:00 UTC del día anterior en diciembre de 2026.

`node push/schedule.mjs --dry-run` muestra las 24 fechas y sus textos sin contactar con OneSignal. Si no está disponible el flujo de GitHub, ejecuta `node push/schedule.mjs` desde una copia del repositorio con `ONESIGNAL_REST_API_KEY` ya cargada en el entorno. Repetir la ejecución conserva la misma clave de idempotencia para cada día. Si editas el contenido después de programar, revisa los mensajes pendientes en OneSignal.

Los avisos usan pistas de los regalos definidos. Para las casillas sin contenido personalizado usan un texto neutro. El aviso abre la edición normal del calendario, respetando la fecha de desbloqueo.

