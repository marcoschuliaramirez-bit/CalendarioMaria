import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

const calendar = new URL("https://marcoschuliaramirez-bit.github.io/CalendarioMaria/index.html");
const { appId } = JSON.parse(await readFile(new URL("./config.json", import.meta.url), "utf8"));
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const configuredGifts = new Map(
  [...html.matchAll(/\bgifts\[(\d+)\]\s*=\s*\{\s*"title"\s*:\s*("(?:[^"\\]|\\.)*")/g)]
    .map(([, index, title]) => [Number(index) + 1, JSON.parse(title)])
);
const previews = new Map([
  [1, "Doce canciones para cuando nos echemos de menos."],
  [2, "Un recuerdo de lo bonito que es elegirnos."],
  [3, "Hoy tenemos un menú muy especial… ❤️"]
]);
const madridDate = new Intl.DateTimeFormat("es-ES", {
  timeZone: "Europe/Madrid", year: "numeric", month: "numeric",
  day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
});
const dryRun = process.argv.includes("--dry-run");
const apiKey = process.env.ONESIGNAL_REST_API_KEY;

if (!dryRun && (!/^[\da-f-]{36}$/i.test(appId) || !apiKey)) {
  throw new Error("Configura el App ID y el secreto ONESIGNAL_REST_API_KEY.");
}

const requestedDay = process.env.ADVENT_DAY;
if (requestedDay && !/^(?:[1-9]|1\d|2[0-4])$/.test(requestedDay)) {
  throw new Error("Indica un día entre el 1 y el 24.");
}
const now = Date.now();
for (let day = 1; day <= 24; day++) {
  if (requestedDay && day !== Number(requestedDay)) continue;
  // December 2026 in Madrid is UTC+1.
  const midnight = new Date(Date.UTC(2026, 11, day) - 3_600_000);
  const local = Object.fromEntries(madridDate.formatToParts(midnight).map(({ type, value }) => [type, value]));
  if (+local.day !== day || +local.month !== 12 || +local.year !== 2026 || local.hour !== "00" || local.minute !== "00") {
    throw new Error("La fecha no coincide con la medianoche en Madrid.");
  }

  const url = new URL(calendar);
  url.searchParams.set("dia", day);
  const title = configuredGifts.get(day);
  const contents = day === 1 && title === "Nuestra playlist"
    ? previews.get(day)
    : day === 2 && title === "Sernos"
      ? previews.get(day)
      : day === 3 && title === "El menú de hoy: yo" ? previews.get(day)
      : title ? `El recuerdo de hoy: ${title}.` : "Abre la casilla de hoy en Adviento juntos.";
  if (dryRun) {
    console.log(midnight.toISOString(), url.href, contents);
    continue;
  }
  if (+midnight <= now || +midnight - now > 30 * 86_400_000) {
    if (requestedDay) throw new Error("La medianoche del día elegido queda fuera del plazo de programación.");
    continue;
  }

  // A stable RFC 9562 UUID keeps repeat runs from creating duplicate sends.
  const hash = createHash("sha256").update(`${calendar.href}:${appId}:${day}`).digest();
  hash[6] = (hash[6] & 15) | 64;
  hash[8] = (hash[8] & 63) | 128;
  const idempotencyKey = hash.subarray(0, 16).toString("hex")
    .replace(/^(........)(....)(....)(....)(............)$/, "$1-$2-$3-$4-$5");
  const response = await fetch("https://api.onesignal.com/notifications", {
    method: "POST",
    headers: { Authorization: `Key ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      app_id: appId,
      target_channel: "push",
      included_segments: ["Subscribed Users"],
      isAnyWeb: true,
      url: url.href,
      headings: { en: `Adviento juntos · Día ${day}` },
      contents: { en: contents },
      chrome_web_icon: new URL("push/icon-192.png", calendar).href,
      send_after: midnight.toISOString(),
      ttl: 43_200,
      idempotency_key: idempotencyKey
    }),
    signal: AbortSignal.timeout(15_000)
  });
  const result = await response.json();
  if (!response.ok || !result.id) {
    throw new Error(`Día ${day}: OneSignal no confirmó la programación (HTTP ${response.status}). Comprueba la clave y que exista al menos una suscripción activa.`);
  }
  console.log(`Día ${day} programado para ${midnight.toISOString()} · ${result.id}`);
}

