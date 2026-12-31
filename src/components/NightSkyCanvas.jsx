import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

const NightSkyCanvas = forwardRef(function NightSkyCanvas(_, ref) {
  const canvasRef = useRef(null);
  const particlesRef = useRef({ stars: [], snow: [], sparks: [], lanterns: [] });

  useImperativeHandle(ref, () => ({
    spawnSparks(count = 20, wide = false) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      const cx = wide ? rect.width * (0.2 + Math.random() * 0.6) : rect.width * 0.52;
      const cy = wide ? rect.height * (0.2 + Math.random() * 0.28) : rect.height * 0.44;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (wide ? 1.2 : 0.8) + Math.random() * (wide ? 3.2 : 2.2);
        particlesRef.current.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          life: 1,
          decay: 0.012 + Math.random() * 0.015,
          r: 1.2 + Math.random() * 1.8,
        });
      }
    },
    spawnLantern(text) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      particlesRef.current.lanterns.push({
        x: rect.width * (0.18 + Math.random() * 0.64),
        y: rect.height - 28,
        vy: 0.55 + Math.random() * 0.28,
        swayPhase: Math.random() * Math.PI * 2,
        text: text.trim(),
        alpha: 0.96,
      });
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = 0;

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particlesRef.current.stars = Array.from({ length: 72 }, () => ({
        x: Math.random() * rect.width,
        y: Math.random() * rect.height * 0.72,
        r: Math.random() * 1.4 + 0.3,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.6,
      }));
      particlesRef.current.snow = Array.from({ length: 36 }, () => ({
        x: Math.random() * rect.width,
        y: Math.random() * rect.height,
        r: Math.random() * 1.7 + 0.5,
        vy: 0.25 + Math.random() * 0.45,
        vx: -0.18 + Math.random() * 0.36,
        alpha: 0.18 + Math.random() * 0.42,
      }));
    };

    const draw = (nowMs) => {
      const rect = canvas.parentElement.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const t = nowMs * 0.001;
      const p = particlesRef.current;

      ctx.clearRect(0, 0, w, h);

      const glow = ctx.createRadialGradient(w * 0.5, h * 0.95, 20, w * 0.5, h * 0.95, w * 0.55);
      glow.addColorStop(0, 'rgba(218, 152, 64, 0.14)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      p.stars.forEach((s) => {
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = `rgba(255, 244, 214, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      p.snow.forEach((f) => {
        f.y += f.vy;
        f.x += f.vx + Math.sin(t + f.y * 0.02) * 0.14;
        if (f.y > h + 4) {
          f.y = -4;
          f.x = Math.random() * w;
        }
        if (f.x > w + 4) f.x = -4;
        if (f.x < -4) f.x = w + 4;
        ctx.fillStyle = `rgba(226, 232, 240, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });

      p.sparks = p.sparks.filter((s) => s.life > 0);
      p.sparks.forEach((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.035;
        s.life -= s.decay;
        ctx.fillStyle = `rgba(255, 216, 128, ${Math.max(0, s.life).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
        ctx.fill();
      });

      p.lanterns = p.lanterns.filter((l) => l.y > -60);
      p.lanterns.forEach((l) => {
        l.y -= l.vy;
        const swayX = l.x + Math.sin(t * 1.4 + l.swayPhase) * 14;
        if (l.y < 110) l.alpha = Math.max(0, l.y / 110);

        const lg = ctx.createRadialGradient(swayX, l.y, 2, swayX, l.y, 30);
        lg.addColorStop(0, `rgba(255, 214, 122, ${0.5 * l.alpha})`);
        lg.addColorStop(1, 'rgba(255, 160, 60, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(swayX, l.y, 30, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(249, 198, 99, ${0.9 * l.alpha})`;
        ctx.beginPath();
        ctx.roundRect(swayX - 9, l.y - 11, 18, 22, 5);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 250, 224, ${0.95 * l.alpha})`;
        ctx.beginPath();
        ctx.arc(swayX, l.y + 4, 3.2, 0, Math.PI * 2);
        ctx.fill();

        if (l.text) {
          ctx.font = '12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = `rgba(254, 243, 199, ${0.92 * l.alpha})`;
          ctx.fillText(l.text, swayX, l.y + 27);
        }
      });

      rafId = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize);
    resize();
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="sky-canvas" aria-hidden="true" />;
});

export default NightSkyCanvas;
