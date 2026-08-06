import React, { useEffect, useRef } from "react";
import type { TrackedThreat } from "../hooks/useTelemetryStream";

interface Props {
  threats: TrackedThreat[];
}

export const RadarPPI: React.FC<Props> = ({ threats }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let animationFrameId: number;
    let sweepAngle = 0;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(cx, cy) - 15;

      // Sfondo
      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, width, height);

      // Anelli di distanza
      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 1;
      for (let r = radius / 3; r <= radius; r += radius / 3) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Assi cartesiani
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy); ctx.lineTo(cx + radius, cy);
      ctx.moveTo(cx, cy - radius); ctx.lineTo(cx, cy + radius);
      ctx.strokeStyle = "#047857";
      ctx.stroke();

      // Spazzata ruotante
      sweepAngle = (sweepAngle + 0.03) % (Math.PI * 2);
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.sin(sweepAngle) * radius, cy - Math.cos(sweepAngle) * radius);
      ctx.stroke();

      // Disegno bersagli
      threats.forEach((threat) => {
        const rad = (threat.bearingDeg * Math.PI) / 180;
        const normDist = Math.max(0.2, Math.min(0.85, (threat.powerDbm + 100) / 100));
        const threatRadius = radius * normDist;

        const tx = cx + Math.sin(rad) * threatRadius;
        const ty = cy - Math.cos(rad) * threatRadius;

        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(tx, ty, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fca5a5";
        ctx.font = "10px monospace";
        ctx.fillText(threat.type, tx + 8, ty + 3);
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [threats]);

  return (
    <canvas
      ref={canvasRef}
      width={240}
      height={240}
      style={{
        borderRadius: "50%",
        border: "2px solid #059669",
        display: "block",
        margin: "0 auto",
        backgroundColor: "#020617"
      }}
    />
  );
};