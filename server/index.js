import { WebSocketServer } from "ws";

const PORT = 8080;
const wss = new WebSocketServer({ port: PORT });

console.log(`Server in ascolto su ws://localhost:${PORT}`);

const state = { altitude: 8000, speed: 250, temperature: -15 };

function step(value, delta, min, max) {
  const next = value + (Math.random() - 0.5) * delta;
  return Math.min(max, Math.max(min, next));
}

function tick() {
  // 1. Aggiorna i dati della nave (Altezza, Velocità, Temperatura)
  state.altitude = step(state.altitude, 40, 0, 15000);
  state.speed = step(state.speed, 5, 0, 400);
  state.temperature = step(state.temperature, 1, -60, 40);

  // 2. Calcola lo stato di salute a caso
  const roll = Math.random();
  const status = roll < 0.03 ? "critical" : roll < 0.1 ? "warning" : "nominal";

  // 3. Impacchetta i dati con l'orario attuale
  const payload = {
    type: "telemetry",
    payload: { ...state, status, timestamp: Date.now() },
  };

  // 4. Trasforma in testo
  const msg = JSON.stringify(payload);

  // 5. Invia il messaggio a chiunque sia connesso
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(msg);
    }
  });
}

// Fai partire la funzione ogni 500ms (mezzo secondo)
setInterval(tick, 500);