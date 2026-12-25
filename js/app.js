const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const screens = $$("section");
let current = 0;

function show(n) {
  stopMic(); stopSlides();
  screens[current].classList.remove("on");
  current = n; screens[n].classList.add("on"); scrollTo(0, 0);
  if (n === 1) FX.confetti();
  if (n === 6) { FX.fireworks(); FX.confetti(); }
}
$$("[data-next]").forEach(b => b.onclick = () => {
  if (b.classList.contains("env")) { b.classList.add("open"); setTimeout(() => current === 0 && show(1), 800); }
  else if (current === 0) show(1);
  else show(current + 1);
});

// Cake and microphone
let micStream, micCtx, timer, micRun = 0, out = false;
function stopMic() {
  micRun++; clearInterval(timer);
  micStream?.getTracks().forEach(t => t.stop()); micStream = null;
  micCtx?.close(); micCtx = null;
  $("#micBtn").disabled = false;
}
const say = t => $("#micMsg").textContent = t;
function blowOut() {
  if (out) return;
  out = true; stopMic();
  $(".candles").classList.add("out");
  $("#cakeTitle").textContent = "Happy Birthday, Ansh!";
  say(CONFIG.wish);
  $("#micBtn").hidden = $("#blowBtn").hidden = true; $("#cakeNext").hidden = false;
  FX.confetti();
}
async function listen(run) {
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
    const s = await navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: false, echoCancellation: false, autoGainControl: false } });
    if (run !== micRun) return s.getTracks().forEach(t => t.stop());
    micStream = s; micCtx = new AudioContext(); await micCtx.resume();
    const an = micCtx.createAnalyser(); an.fftSize = 1024;
    micCtx.createMediaStreamSource(s).connect(an);
    const wave = new Float32Array(an.fftSize), freq = new Uint8Array(an.frequencyBinCount);
    let base = 0, frames = 0, hits = 0;
    say("Now blow gently and steadily into the microphone.");
    (function check() {
      if (run !== micRun) return;
      an.getFloatTimeDomainData(wave); an.getByteFrequencyData(freq);
      const rms = Math.sqrt(wave.reduce((a, v) => a + v * v, 0) / wave.length);
      const low = freq.slice(1, 12).reduce((a, v) => a + v, 0) / 11;
      if (frames++ < 30) base += rms / 30;               // measure room noise
      else hits = rms > Math.max(.09, base * 3) && low > 140 ? hits + 1 : Math.max(0, hits - 2);
      if (hits > 18) return blowOut();
      requestAnimationFrame(check);
    })();
  } catch {
    if (run !== micRun) return;
    stopMic();
    say("The microphone is unavailable or was not allowed. The candles are still lit, so tap Blow Out Candles.");
  }
}
$("#micBtn").onclick = () => {
  stopMic(); const run = micRun; let n = 3;
  $("#micBtn").disabled = true; say("Make your wish… 3");
  timer = setInterval(() => { if (--n) say("Make your wish… " + n); else { clearInterval(timer); say("Please allow the microphone."); listen(run); } }, 1000);
};
$("#blowBtn").onclick = blowOut;

// Gallery
let photo = 0, slides;
const stopSlides = () => clearInterval(slides);
function view(i) {
  photo = (i + 5) % 5;
  const img = $("#viewer img");
  img.src = `assets/images/photo${photo + 1}.jpg`; img.alt = CONFIG.captions[photo];
  img.style.animation = "none"; img.offsetWidth; img.style.animation = "";
  $("#viewer p").textContent = CONFIG.captions[photo];
  $("#viewer").hidden = false;
}
CONFIG.captions.forEach((cap, i) => {
  const b = document.createElement("button"); b.className = "polaroid";
  b.innerHTML = `<img src="assets/images/photo${i + 1}.jpg" alt="">`;
  b.append(cap); b.onclick = () => view(i); $("#gallery").append(b);
});
$("#prev").onclick = () => { stopSlides(); view(photo - 1); };
$("#next").onclick = () => { stopSlides(); view(photo + 1); };
$("#close").onclick = () => { stopSlides(); $("#viewer").hidden = true; };
$("#slideBtn").onclick = () => { stopSlides(); view(0); slides = setInterval(() => view(photo + 1), 3000); };

// Letter
let typing;
$("#letterEnv").onclick = () => {
  $("#letterEnv").classList.add("open"); clearInterval(typing);
  const el = $("#letter"); el.hidden = false; el.textContent = ""; let i = 0;
  typing = setInterval(() => { el.textContent = CONFIG.letter.slice(0, ++i); if (i >= CONFIG.letter.length) clearInterval(typing); }, 30);
};

// Surprises
$$("#boxes button").forEach((b, i) => b.onclick = () => { b.textContent = "💝"; $("#secret").textContent = CONFIG.secrets[i]; FX.confetti(); });
let last = -1;
$("#wishBtn").onclick = () => { let i; do i = Math.random() * CONFIG.wishes.length | 0; while (i === last); $("#wish").textContent = CONFIG.wishes[last = i]; };
$("#scratchText").textContent = CONFIG.scratch;
const sc = $("#scratch"), g = sc.getContext("2d");
function cover() { g.globalCompositeOperation = "source-over"; g.fillStyle = "#e8b75d"; g.fillRect(0, 0, 300, 120); g.fillStyle = "#4a1e35"; g.font = "22px serif"; g.textAlign = "center"; g.fillText("Scratch here", 150, 68); g.globalCompositeOperation = "destination-out"; }
cover();
const scratch = e => { const r = sc.getBoundingClientRect(); g.beginPath(); g.arc((e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 120 / r.height, 20, 0, 7); g.fill(); };
sc.onpointerdown = e => { sc.setPointerCapture(e.pointerId); scratch(e); };
sc.onpointermove = e => e.buttons && scratch(e);

// Finale
$("#final").textContent = CONFIG.final;
$("#replay").onclick = () => { FX.fireworks(); FX.confetti(); };
$("#home").onclick = () => {
  out = false; $(".candles").classList.remove("out"); $$(".env").forEach(e => e.classList.remove("open"));
  clearInterval(typing); $("#letter").hidden = true; $("#cakeTitle").textContent = "Make a Wish!";
  say("To blow out the candles, allow the microphone. Sound is checked on this device only and never recorded.");
  $("#micBtn").hidden = $("#blowBtn").hidden = false; $("#cakeNext").hidden = true;
  $$("#boxes button").forEach(b => b.textContent = "🎁"); $("#secret").textContent = $("#wish").textContent = ""; cover(); show(0);
};

// Music: assets/music/song.mp3 if present, otherwise a built-in Happy Birthday tune
const song = new Audio("assets/music/song.mp3"); song.loop = true;
let playing = false, synth, gain, loop, muted = store.get("muted") === "1";
const vol = $("#vol"); vol.value = store.get("vol") ?? .5;
function setVol() {
  const v = muted ? 0 : +vol.value; song.volume = v; if (gain) gain.gain.value = v * .3;
  $("#mute").textContent = muted ? "Unmute" : "Mute"; store.set("vol", vol.value); store.set("muted", muted ? "1" : "0");
}
function tune() {
  const notes = [[392,.75],[392,.25],[440,1],[392,1],[523,1],[494,2],[392,.75],[392,.25],[440,1],[392,1],[587,1],[523,2],[392,.75],[392,.25],[784,1],[659,1],[523,1],[494,1],[440,2],[698,.75],[698,.25],[659,1],[523,1],[587,1],[523,2]];
  synth = new AudioContext(); gain = synth.createGain(); gain.connect(synth.destination); setVol();
  let t = synth.currentTime + .1; const start = t;
  for (const [f, d] of notes) {
    const o = synth.createOscillator(), e = synth.createGain(); o.type = "triangle"; o.frequency.value = f;
    e.gain.setValueAtTime(1, t); e.gain.exponentialRampToValueAtTime(.01, t + d * .5);
    o.connect(e); e.connect(gain); o.start(t); o.stop(t + d * .5); t += d * .5;
  }
  loop = setTimeout(() => { synth.close(); tune(); }, (t - start + 1.5) * 1000);
}
$("#music").onclick = async () => {
  playing = !playing; $("#music").textContent = playing ? "Pause music" : "Play music";
  if (!playing) { song.pause(); clearTimeout(loop); synth?.close(); synth = gain = null; return; }
  setVol();
  try { await song.play(); } catch { if (playing && !synth) tune(); }
};
vol.oninput = () => { muted = false; setVol(); };
$("#mute").onclick = () => { muted = !muted; setVol(); };
setVol();

// Preferences
function calm(v) { document.documentElement.classList.toggle("calm", v); FX.setCalm(v); $("#motion").textContent = v ? "Full motion" : "Calm mode"; store.set("calm", v ? "1" : "0"); }
calm(store.get("calm") ? store.get("calm") === "1" : matchMedia("(prefers-reduced-motion: reduce)").matches);
$("#motion").onclick = () => calm(!document.documentElement.classList.contains("calm"));
$("#full").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
const ready = () => $("#loader").classList.add("done");
addEventListener("load", ready); setTimeout(ready, 4000);
