import React, { useEffect, useRef } from "react";
import type { RfSpectrum } from "../types/telemetry";

interface Props {
  spectrumRef: React.MutableRefObject<RfSpectrum | null>;
}

export const SpectrumChart: React.FC<Props> = ({ spectrumRef }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let animationFrameId: number;

    const render = () => {
      const canvas = canvasRef.current;
      const spectrum = spectrumRef.current;

      if (canvas && spectrum) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const width = canvas.width;
          const height = canvas.height;

          ctx.fillStyle = "#020617";
          ctx.fillRect(0, 0, width, height);

          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 1;
          for (let x = 0; x < width; x += 50) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
          }

          const bins = spectrum.bins;
          const step = width / (bins.length - 1);

          ctx.beginPath();
          ctx.strokeStyle = "#38bdf8"; 
          ctx.lineWidth = 1.5;

          bins.forEach((dbm, index) => {
            const x = index * step;
            const y = height - ((dbm + 120) / 120) * height;
            if (index === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });

          ctx.stroke();
        }
      }
      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [spectrumRef]);

  return (
    <canvas
      ref={canvasRef}
      width={700}
      height={280}
      style={{ width: "100%", borderRadius: "8px", border: "1px solid #334155" }}
    />
  );
};