import { z } from "zod";

// 1. Schema per lo Spettro RF (Flusso ad alta frequenza)
export const RfSpectrumSchema = z.object({
  timestamp: z.number(),
  centerFreqMHz: z.number(),
  bandwidthMHz: z.number(),
  // Array di ampiezze in dBm (es. 256 o 512 punti per sweep)
  bins: z.array(z.number()),
});

// 2. Schema per le Minacce / Radar Lock (Eventi discreti)
export const ThreatEventSchema = z.object({
  id: z.string(),
  type: z.enum(["RADAR_LOCK", "JAMMER", "MISSILE_WARNING"]),
  freqMHz: z.number(),
  bearingDeg: z.number(), // Azimuth/Direzione
  powerDbm: z.number(),
});

// 3. Envelope WebSocket (il pacchetto principale che arriva dal server)
export const WsEnvelopeSchema = z.object({
  type: z.enum(["SPECTRUM_DATA", "THREAT_ALERT"]),
  payload: z.union([RfSpectrumSchema, ThreatEventSchema]),
});

// Esportazione dei tipi TypeScript inferiti da Zod
export type RfSpectrum = z.infer<typeof RfSpectrumSchema>;
export type ThreatEvent = z.infer<typeof ThreatEventSchema>;
export type WsEnvelope = z.infer<typeof WsEnvelopeSchema>;