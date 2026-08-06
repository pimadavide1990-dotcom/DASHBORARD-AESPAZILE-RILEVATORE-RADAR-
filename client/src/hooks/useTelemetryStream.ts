import { useEffect, useRef, useState, useCallback } from "react";
import type { ThreatAlert, RfSpectrum } from "../types/telemetry";

export interface TrackedThreat extends ThreatAlert {
  lastSeen: number;
}

export function useTelemetryStream(url: string) {
  const [isConnected, setIsConnected] = useState(false);
  const [threats, setThreats] = useState<TrackedThreat[]>([]);
  const latestSpectrumRef = useRef<RfSpectrum | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => setIsConnected(true);
    ws.onclose = () => setIsConnected(false);

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);

        if (message.type === "SPECTRUM_DATA") {
          latestSpectrumRef.current = message.payload;
        } else if (message.type === "THREAT_ALERT") {
          const newThreat: TrackedThreat = { ...message.payload, lastSeen: Date.now() };
          setThreats((prev) => {
            const index = prev.findIndex((t) => t.id === newThreat.id);
            if (index !== -1) {
              const updated = [...prev];
              updated[index] = newThreat;
              return updated;
            }
            return [newThreat, ...prev];
          });
        } else if (message.type === "THREAT_NEUTRALIZED") {
          setThreats((prev) => prev.filter((t) => t.id !== message.payload.id));
        }
      } catch (err) {
        console.error("Errore parsing WebSocket:", err);
      }
    };

    const cleanupInterval = setInterval(() => {
      const now = Date.now();
      setThreats((prev) => prev.filter((threat) => now - threat.lastSeen < 10000));
    }, 1000);

    return () => {
      ws.close();
      clearInterval(cleanupInterval);
    };
  }, [url]);

  // Rimozione immediata locale (Optimistic Update) + Invio comando al server
  const sendJammingCommand = useCallback((id: string) => {
    setThreats((prev) => prev.filter((t) => t.id !== id));

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "JAM_THREAT", payload: { id } }));
    }
  }, []);

  return { latestSpectrumRef, threats, isConnected, sendJammingCommand };
}