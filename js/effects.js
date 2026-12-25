// Canvas particles: petals, hearts, butterflies, sparkles, balloons, confetti, fireworks
const FX = (() => {
  const c = document.getElementById("fx"), x = c.getContext("2d");
  const colors = ["#c2386b", "#f48fb1", "#e8b75d", "#b39ddb", "#fff"];
  let parts = [], calm = false, tick = 0;
  const size = () => { c.width = innerWidth; c.height = innerHeight; };
  addEventListener("resize", size); size();
  const pick = a => a[Math.random() * a.length | 0];
  function ambient() {
    const type = pick(["🌸", "♥", "✦", "🦋", "🎈"]);
    const up = type === "🎈" || type === "♥";
    parts.push({ x: Math.random() * c.width, y: up ? c.height + 20 : -20, vx: Math.random() - .5,
      vy: (up ? -1 : 1) * (.5 + Math.random()), g: 0, life: 900, t: type, s: 12 + Math.random() * 14, color: pick(colors) });
  }
  function burst(px, py, n = 70) {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = 2 + Math.random() * 5;
      parts.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .07, life: 90, s: 5, color: pick(colors) });
    }
  }
  const confetti = () => { burst(c.width * .1, c.height * .7); burst(c.width * .9, c.height * .7); burst(c.width / 2, c.height * .35); };
  const fireworks = (n = 8) => { for (let i = 0; i < n; i++) setTimeout(() => burst(Math.random() * c.width, Math.random() * c.height * .5), i * 450); };
  (function loop() {
    x.clearRect(0, 0, c.width, c.height);
    if (!calm && ++tick % 25 === 0) ambient();
    parts = parts.filter(p => p.life-- > 0 && p.y < c.height + 60 && p.y > -60);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.vy += p.g;
      x.fillStyle = p.color; x.globalAlpha = Math.min(1, p.life / 40) * (p.t ? .75 : 1);
      if (p.t) { x.font = p.s + "px serif"; x.fillText(p.t, p.x, p.y); } else x.fillRect(p.x, p.y, p.s, p.s * 1.4);
    }
    requestAnimationFrame(loop);
  })();
  return { confetti, fireworks, setCalm: v => { calm = v; if (v) parts = []; } };
})();
