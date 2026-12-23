import { useEffect, useRef } from 'react';
import { VideoAdjustments } from '../types';

interface DemoVideoCanvasProps {
  scene: 'highway' | 'test-card' | 'tach-promo';
  playing: boolean;
  speedKmh: number;
  rpm: number;
  adjustments: VideoAdjustments;
}

export function DemoVideoCanvas({
  scene,
  playing,
  speedKmh,
  rpm,
  adjustments,
}: DemoVideoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);
  const stateRef = useRef({ playing, speedKmh, rpm, scene });

  useEffect(() => {
    stateRef.current = { playing, speedKmh, rpm, scene };
  }, [playing, speedKmh, rpm, scene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();

    const drawHighway = (w: number, h: number, t: number, speed: number) => {
      // Sky gradient (night coastal Tamil Nadu highway)
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.52);
      sky.addColorStop(0, '#070b14');
      sky.addColorStop(0.65, '#111b33');
      sky.addColorStop(1, '#261a2e');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h * 0.52);

      // Stars
      for (let i = 0; i < 36; i++) {
        const sx = ((i * 197 + 40) % w);
        const sy = ((i * 73 + 12) % (h * 0.34));
        const alpha = 0.25 + 0.5 * Math.sin(t * 1.4 + i);
        ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
        ctx.fillRect(sx, sy, 2, 2);
      }

      // Distant glowing moon / horizon haze
      const moon = ctx.createRadialGradient(w * 0.72, h * 0.24, 6, w * 0.72, h * 0.24, 90);
      moon.addColorStop(0, 'rgba(241,245,249,0.92)');
      moon.addColorStop(0.25, 'rgba(225,29,72,0.18)');
      moon.addColorStop(1, 'rgba(225,29,72,0)');
      ctx.fillStyle = moon;
      ctx.fillRect(w * 0.5, 0, w * 0.45, h * 0.48);

      // Distant Western Ghats hills silhouette
      ctx.fillStyle = '#0c1220';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.52);
      for (let x = 0; x <= w; x += 28) {
        const ridge = Math.sin(x * 0.012 + 0.8) * 18 + Math.cos(x * 0.029) * 10;
        ctx.lineTo(x, h * 0.44 + ridge);
      }
      ctx.lineTo(w, h * 0.52);
      ctx.closePath();
      ctx.fill();

      // Ground plane
      const ground = ctx.createLinearGradient(0, h * 0.52, 0, h);
      ground.addColorStop(0, '#0f1726');
      ground.addColorStop(1, '#05070b');
      ctx.fillStyle = ground;
      ctx.fillRect(0, h * 0.52, w, h * 0.48);

      // Perspective asphalt highway
      const horizonY = h * 0.52;
      const centerX = w * 0.5;
      ctx.fillStyle = '#141923';
      ctx.beginPath();
      ctx.moveTo(centerX - w * 0.035, horizonY);
      ctx.lineTo(centerX + w * 0.035, horizonY);
      ctx.lineTo(w * 0.96, h);
      ctx.lineTo(w * 0.04, h);
      ctx.closePath();
      ctx.fill();

      // Road edge lines
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(centerX - w * 0.032, horizonY);
      ctx.lineTo(w * 0.075, h);
      ctx.moveTo(centerX + w * 0.032, horizonY);
      ctx.lineTo(w * 0.925, h);
      ctx.stroke();

      // Moving center dashes & roadside reflector poles
      const speedFactor = 1.6 + (speed / 35);
      for (let i = 0; i < 10; i++) {
        const p = ((i / 10) + t * 0.16 * speedFactor) % 1;
        const pz = p * p; // perspective depth
        const y1 = horizonY + pz * (h - horizonY);
        const y2 = horizonY + Math.min(1, (p + 0.045) ** 2) * (h - horizonY);
        const dashW = 2 + pz * 7;

        ctx.fillStyle = `rgba(251, 191, 36, ${0.35 + pz * 0.65})`;
        ctx.fillRect(centerX - dashW / 2, y1, dashW, Math.max(3, y2 - y1));

        // Left & right highway lights
        const spread = w * 0.04 + pz * w * 0.45;
        const poleH = 8 + pz * 62;
        const glow = 3 + pz * 14;
        ctx.fillStyle = `rgba(225, 29, 72, ${0.18 + pz * 0.65})`;
        ctx.beginPath();
        ctx.arc(centerX - spread, y1 - poleH * 0.4, glow * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(56, 189, 248, ${0.18 + pz * 0.65})`;
        ctx.beginPath();
        ctx.arc(centerX + spread, y1 - poleH * 0.4, glow * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle headlamp cone
      const beam = ctx.createRadialGradient(centerX, h * 0.98, 20, centerX, h * 0.7, w * 0.42);
      beam.addColorStop(0, 'rgba(226, 232, 240, 0.24)');
      beam.addColorStop(1, 'rgba(226, 232, 240, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Subtle corner cinematic badge
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText(`NH-83 NIGHT CRUISE  ·  ${Math.round(speed)} km/h`, 18, 28);
    };

    const drawTachPromo = (w: number, h: number, t: number, speed: number, liveRpm: number) => {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#090c11');
      bg.addColorStop(0.5, '#131722');
      bg.addColorStop(1, '#1d0d16');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle horizon grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const cx = w * 0.5;
      const cy = h * 0.54;
      const radius = Math.min(w, h) * 0.34;
      const animRpm = liveRpm > 1200 ? liveRpm : 2400 + Math.abs(Math.sin(t * 0.9)) * 6800;
      const norm = Math.min(1, animRpm / 10000);

      // Segmented outer arc
      const segments = 32;
      for (let i = 0; i < segments; i++) {
        const a0 = Math.PI * 0.78 + (i / segments) * Math.PI * 1.44;
        const a1 = a0 + 0.09;
        const active = i / segments <= norm;
        const isRed = i >= 25;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, a0, a1);
        ctx.lineWidth = active ? 16 : 12;
        ctx.strokeStyle = active
          ? isRed
            ? '#e11d48'
            : i >= 18
              ? '#f59e0b'
              : '#38bdf8'
          : 'rgba(148, 163, 184, 0.16)';
        ctx.stroke();
      }

      // Sweep needle glow
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 68px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SP125', cx, cy - 8);

      ctx.fillStyle = '#e11d48';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText(`${Math.round(animRpm)} RPM  ·  ${Math.round(speed)} km/h`, cx, cy + 32);

      ctx.fillStyle = 'rgba(203, 213, 225, 0.7)';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText('TFT DISPLAY STREAM  ·  BLUETOOTH LINK READY', cx, h - 22);
      ctx.textAlign = 'left';
    };

    const drawTestCard = (w: number, h: number, t: number) => {
      const bars = ['#e2e8f0', '#facc15', '#22d3ee', '#10b981', '#e879f9', '#ef4444', '#3b82f6'];
      const bw = w / bars.length;
      bars.forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.fillRect(idx * bw, 0, bw + 1, h * 0.68);
      });

      ctx.fillStyle = '#090c11';
      ctx.fillRect(0, h * 0.68, w, h * 0.32);

      // Moving sync pulse bar
      const scanX = ((t * 160) % (w + 120)) - 60;
      ctx.fillStyle = '#e11d48';
      ctx.fillRect(scanX, h * 0.68, 60, 8);

      ctx.fillStyle = '#f1f5f9';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SP125 TFT COLOR & FRAME SYNC TEST', w / 2, h * 0.82);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 13px "JetBrains Mono", monospace';
      ctx.fillText(`RES: ${w}x${h}  ·  60 FPS LOCK  ·  TIME ${t.toFixed(1)}s`, w / 2, h * 0.9);
      ctx.textAlign = 'left';
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (stateRef.current.playing) {
        phaseRef.current += dt;
      }

      const w = canvas.width;
      const h = canvas.height;
      const t = phaseRef.current;

      if (stateRef.current.scene === 'highway') {
        drawHighway(w, h, t, stateRef.current.speedKmh);
      } else if (stateRef.current.scene === 'tach-promo') {
        drawTachPromo(w, h, t, stateRef.current.speedKmh, stateRef.current.rpm);
      } else {
        drawTestCard(w, h, t);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={960}
      height={540}
      className="h-full w-full block"
      style={{
        objectFit: adjustments.fit,
        filter: `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturate}%)`,
      }}
    />
  );
}
