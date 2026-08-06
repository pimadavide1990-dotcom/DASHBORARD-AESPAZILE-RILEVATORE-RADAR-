import React, { useState } from "react";
import { useTelemetryStream } from "./hooks/useTelemetryStream";
import { SpectrumChart } from "./components/SpectrumChart";
import { RadarPPI } from "./components/RadarPPI";

export function App() {
  const { latestSpectrumRef, threats, isConnected, sendJammingCommand } = useTelemetryStream("ws://localhost:8080");
  const [notification, setNotification] = useState<string | null>(null);

  const handleJamming = (id: string) => {
    sendJammingCommand(id);
    setNotification(`⚡ CONTROMISURA INVIATA: MINACCIA [${id}] NEUTRALIZZATA!`);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div style={{ padding: "24px", backgroundColor: "#020617", color: "#f8fafc", minHeight: "100vh", fontFamily: "monospace" }}>
      
      {/* Banner di Notifica Immediato */}
      {notification && (
        <div style={{
          backgroundColor: "#065f46",
          color: "#6ee7b7",
          border: "1px solid #059669",
          padding: "10px 16px",
          borderRadius: "8px",
          marginBottom: "16px",
          textAlign: "center",
          fontWeight: "bold",
          fontSize: "12px"
        }}>
          {notification}
        </div>
      )}

      {/* Header */}
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", borderBottom: "1px solid #1e293b", paddingBottom: "12px" }}>
        <h1 style={{ fontSize: "18px", fontWeight: "bold", color: "#38bdf8" }}>
          EW-SENSORS // MONITORAGGIO TATTICO INTEGRATO
        </h1>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ 
            height: "10px", width: "10px", borderRadius: "50%", 
            backgroundColor: isConnected ? "#22c55e" : "#ef4444",
            display: "inline-block"
          }} />
          <span style={{ fontSize: "12px", color: "#94a3b8" }}>
            {isConnected ? "SISTEMA ONLINE" : "DISCONNESSO"}
          </span>
        </div>
      </header>

      {/* Layout a 3 colonne */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr", gap: "20px", alignItems: "start" }}>
        <div style={{ backgroundColor: "#0f172a", padding: "16px", borderRadius: "12px", border: "1px solid #1e293b" }}>
          <h2 style={{ fontSize: "13px", marginBottom: "12px", color: "#94a3b8" }}>
            ANALISI SPETTRO RF (60 FPS)
          </h2>
          <SpectrumChart spectrumRef={latestSpectrumRef} />
        </div>

        <div style={{ backgroundColor: "#0f172a", padding: "16px", borderRadius: "12px", border: "1px solid #1e293b" }}>
          <h2 style={{ fontSize: "13px", marginBottom: "12px", color: "#34d399", textAlign: "center" }}>
            RADAR POLARE 360° (PPI)
          </h2>
          <RadarPPI threats={threats} />
        </div>

        <div style={{ backgroundColor: "#0f172a", padding: "16px", borderRadius: "12px", border: "1px solid #1e293b", maxHeight: "380px", overflowY: "auto" }}>
          <h2 style={{ fontSize: "13px", marginBottom: "12px", color: "#f87171" }}>
            MINACCE ATTIVE ({threats.length})
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {threats.length === 0 ? (
              <p style={{ fontSize: "12px", color: "#64748b" }}>Nessuna minaccia nel settore.</p>
            ) : (
              threats.map((threat) => (
                <div key={threat.id} style={{ padding: "10px", backgroundColor: "#450a0a55", border: "1px solid #7f1d1d", borderRadius: "6px", fontSize: "11px" }}>
                  <div style={{ fontWeight: "bold", color: "#fca5a5", marginBottom: "4px" }}>
                    {threat.type} [{threat.id}]
                  </div>
                  <div>Freq: {threat.freqMHz} MHz</div>
                  <div>Azimuth: {threat.bearingDeg}° | Potenza: {threat.powerDbm} dBm</div>
                  <button
                    onClick={() => handleJamming(threat.id)}
                    style={{
                      marginTop: "8px",
                      width: "100%",
                      backgroundColor: "#991b1b",
                      color: "#fecaca",
                      border: "none",
                      padding: "6px 8px",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "10px",
                      fontFamily: "monospace",
                      fontWeight: "bold"
                    }}
                  >
                    ⚡ INGAGGIA JAMMING
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;