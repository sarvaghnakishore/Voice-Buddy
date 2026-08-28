"use client";
import { useEffect, useRef } from "react";
import { useAudio } from "../../context/AudioContext";

export default function Waveform() {
  const canvasRef = useRef(null);
  const { analyserRef, dataArrayRef, recording } = useAudio();

  useEffect(() => {
    if (!recording) return;
    if (!canvasRef.current) return;
    if (!analyserRef.current || !dataArrayRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let animationId;

    const draw = () => {
      if (!analyserRef.current || !dataArrayRef.current) return;

      analyserRef.current.getByteTimeDomainData(
        dataArrayRef.current
      );

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
      gradient.addColorStop(0, "#6366f1");
      gradient.addColorStop(0.5, "#a855f7");
      gradient.addColorStop(1, "#ec4899");

      ctx.lineWidth = 4;
      ctx.strokeStyle = gradient;
      ctx.beginPath();

      const sliceWidth = canvas.width / dataArrayRef.current.length;
      let x = 0;

      for (let i = 0; i < dataArrayRef.current.length; i++) {
        const v = dataArrayRef.current[i] / 128.0;
        const y = (v * canvas.height) / 2;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);

        x += sliceWidth;
      }

      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => cancelAnimationFrame(animationId);
  }, [recording]);

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={160}
      className="mt-8 rounded-xl bg-slate-100 shadow-inner"
    />
  );
}
