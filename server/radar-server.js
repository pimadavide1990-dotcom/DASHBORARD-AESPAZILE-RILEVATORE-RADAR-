import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 8080 });
let activeThreats = new Map();

console.log("📡 Server Radar (Simulatore EW) avviato sulla porta 8080...");

wss.on('connection', (ws) => {
  console.log("🟢 Frontend Dashboard connessa!");

  const spectrumInterval = setInterval(() => {
    const bins = [];
    const time = Date.now() / 1000;
    for (let i = 0; i < 256; i++) {
      let noise = -110 + Math.random() * 20;
      let peakPosition = 128 + Math.sin(time * 2) * 60; 
      if (Math.abs(i - peakPosition) < 5) noise += 60;
      bins.push(Math.max(-120, Math.min(0, noise)));
    }
    ws.send(JSON.stringify({
      type: "SPECTRUM_DATA",
      payload: { timestamp: Date.now(), centerFreqMHz: 1500, bandwidthMHz: 100, bins }
    }));
  }, 33);

  const threatInterval = setInterval(() => {
    const threatTypes = ["RADAR_LOCK", "JAMMER", "MISSILE_WARNING"];
    const id = `TRT-${Math.floor(Math.random() * 9000 + 1000)}`;
    const threat = {
      id,
      type: threatTypes[Math.floor(Math.random() * threatTypes.length)],
      freqMHz: Math.floor(1400 + Math.random() * 200),
      bearingDeg: Math.floor(Math.random() * 360),
      powerDbm: -70 + Math.floor(Math.random() * 50)
    };
    
    activeThreats.set(id, threat);
    ws.send(JSON.stringify({ type: "THREAT_ALERT", payload: threat }));
  }, 4000);

  // Ascolta le contromisure inviate dal client
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      if (data.type === "JAM_THREAT") {
        console.log(`⚡ Contromisura attivata contro minaccia ${data.payload.id}!`);
        activeThreats.delete(data.payload.id);
        ws.send(JSON.stringify({ type: "THREAT_NEUTRALIZED", payload: { id: data.payload.id } }));
      }
    } catch (err) {
      console.error("Errore parsing comando:", err);
    }
  });

  ws.on('close', () => {
    clearInterval(spectrumInterval);
    clearInterval(threatInterval);
  });
});