// lib/audioEngine.ts
export type Note = { t: number; d: number; p?: number; v?: number; cutoff?: number; reso?: number };
export type TrackType =
  | 'kick'|'snare'|'hihat'|'perc'
  | 'bass'|'acid'|'pad'|'lead'|'arp'|'fx'|'drums';

export type Track = {
  id: string;
  type: TrackType;
  notes?: Note[];
  texture?: string;
  patch?: { engine: string; preset?: string; params?: Record<string, number> };
  renderHints?: { sidechain?: 'auto'|'on'|'off'; fx?: string[]; intensity?: 'dry'|'moderate'|'immersive' };
};

export type Score = {
  bpm: number; bars: number; totalSteps: number;
  plan?: { sections?: Array<{ name: string; fromBar: number; toBar: number }> };
  tracks: Track[];
};

let actx: AudioContext | null = null;
let masterPump: GainNode | null = null;
let currentSrc: AudioBufferSourceNode | null = null;

export async function ensureCtx() {
  if (!actx) {
    actx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const masterGain = actx.createGain(); masterGain.gain.value = 0.95;
    masterPump = actx.createGain(); masterPump.gain.value = 1.0;
    masterPump.connect(masterGain).connect(actx.destination);
  }
}

export function stop() {
  if (currentSrc) { try { currentSrc.stop(); } catch {} try { currentSrc.disconnect(); } catch {} currentSrc = null; }
}

export async function playBuffer(buffer: AudioBuffer) {
  await ensureCtx();
  stop();
  currentSrc = actx!.createBufferSource();
  currentSrc.buffer = buffer;
  currentSrc.connect(masterPump!);
  currentSrc.start();
}

/* =========================
   Utils
========================= */
function midiToHz(m: number) { return 440 * Math.pow(2, (m - 69) / 12); }
function clamp01(x: number) { return Math.max(0, Math.min(1, x)); }
const safeNum = (n: any, fallback=0) => (Number.isFinite(+n) ? +n : fallback);
const at = (oac: OfflineAudioContext, t: number) => Math.max(0, safeNum(t, 0));
const durSec = (oac: OfflineAudioContext, d: number, min=0.02) => Math.max(min, safeNum(d, min));

/* =========================
   Export WAV (optionnel)
========================= */
export function audioBufferToWav(abuffer: AudioBuffer): ArrayBuffer {
  const numOfChan = abuffer.numberOfChannels;
  const length = abuffer.length * numOfChan * 2 + 44;
  const buffer = new ArrayBuffer(length);
  const view = new DataView(buffer);
  let offset = 0;
  const writeString = (s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i)); offset += s.length; };
  const writeUint32 = (d: number) => { view.setUint32(offset, d, true); offset += 4; };
  const writeUint16 = (d: number) => { view.setUint16(offset, d, true); offset += 2; };

  writeString('RIFF'); writeUint32(length - 8); writeString('WAVE');
  writeString('fmt '); writeUint32(16); writeUint16(1); writeUint16(numOfChan);
  writeUint32(abuffer.sampleRate); writeUint32(abuffer.sampleRate * numOfChan * 2);
  writeUint16(numOfChan * 2); writeUint16(16);
  writeString('data'); writeUint32(length - 44);

  const channels: Float32Array[] = [];
  for (let i = 0; i < numOfChan; i++) channels.push(abuffer.getChannelData(i));
  for (let n = 0; n < abuffer.length; n++) {
    for (let ch = 0; ch < numOfChan; ch++) {
      let s = Math.max(-1, Math.min(1, channels[ch][n]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
    }
  }
  return buffer;
}

/* =========================
   Texture → oscillateur/filtre par défaut
========================= */
function pickOscType(texture?: string, acidish=false): OscillatorType {
  const t = (texture || '').toLowerCase();
  if (acidish) return 'sawtooth';
  if (t.includes('supersaw') || t.includes('analog')) return 'sawtooth';
  if (t.includes('squelch') || t.includes('303') || t.includes('square') || t.includes('pwm')) return 'square';
  if (t.includes('pluck') || t.includes('bell') || t.includes('kalimba') || t.includes('tines')) return 'triangle';
  if (t.includes('airy') || t.includes('choir') || t.includes('pad') || t.includes('strings')) return 'triangle';
  if (t.includes('fm') || t.includes('sine')) return 'sine';
  return 'sine';
}
function defaultFilter(texture?: string, acidish=false) {
  const t = (texture || '').toLowerCase();
  let cutoff = acidish ? 1600 : (t.includes('airy') || t.includes('pad') ? 9000 : 4500);
  let reso   = acidish ? 10 : (t.includes('supersaw') ? 0.9 : 0.7);
  cutoff = Math.max(120, Math.min(18000, safeNum(cutoff, 4000)));
  reso   = Math.max(0.1, Math.min(20, safeNum(reso, 0.7)));
  return { cutoff, reso };
}

/* =========================
   Rendu principal
========================= */
export async function renderScoreToBuffer(score: Score): Promise<AudioBuffer> {
  const bpm = Math.max(40, Math.min(250, Math.round(score.bpm || 120)));
  const stepDur = (60 / bpm) / 4; // 1/16

  // durée cible calculée + petite queue pour éviter de couper la reverb
  let maxEndStep = 0;
  for (const tr of (score.tracks || [])) {
    for (const n of (tr.notes || [])) {
      const end = (safeNum(n.t, 0)) + Math.max(1, safeNum(n.d, 1));
      if (end > maxEndStep) maxEndStep = end;
    }
  }
  const minSteps = score.totalSteps || Math.max(64, (score.bars || 8) * 16);
  const targetSteps = Math.max(minSteps, maxEndStep + 16);
  const tail = 1.0;
  const totalSec = Math.max(25, targetSteps * stepDur + tail);

  const sr = 48000;
  const oac = new OfflineAudioContext(2, Math.ceil(sr * totalSec), sr);

  /* ---------- Master / Busses ---------- */
  const masterOut = oac.createGain(); masterOut.gain.value = 0.95;

  // Limiter
  const limiter = oac.createDynamicsCompressor();
  limiter.threshold.value = -2; limiter.knee.value = 0; limiter.ratio.value = 20;
  limiter.attack.value = 0.003; limiter.release.value = 0.15;
  limiter.connect(masterOut);
  masterOut.connect(oac.destination);

  // Sidechain bus (comp -> pump) + Dry bus
  const sideComp = oac.createDynamicsCompressor();
  sideComp.threshold.value = -8; sideComp.knee.value = 6; sideComp.ratio.value = 6;
  sideComp.attack.value = 0.003; sideComp.release.value = 0.22;
  const pump = oac.createGain(); pump.gain.value = 1.0;
  sideComp.connect(pump);
  pump.connect(limiter);

  const dryBus = oac.createGain(); dryBus.gain.value = 1.0;
  dryBus.connect(limiter);

  // Pompage noir = 1/4
  const quarter = 60 / bpm;
  for (let tb = 0; tb < totalSec; tb += quarter) {
    const t = at(oac, tb);
    pump.gain.cancelScheduledValues(t);
    pump.gain.setValueAtTime(1.0, t);
    pump.gain.linearRampToValueAtTime(0.65, at(oac, t + 0.03));
    pump.gain.linearRampToValueAtTime(1.0, at(oac, t + quarter * 0.6));
  }

  /* ---------- FX Keywords → préconfig ---------- */
  // Choix du timing de delay via "delay_1/x"
  let delayDiv = 8; // défaut 1/8
  for (const tr of (score.tracks || [])) {
    for (const fx of (tr.renderHints?.fx || [])) {
      const m = /delay_1\/(\d+)/i.exec(fx);
      if (m) { delayDiv = parseInt(m[1], 10) || 8; break; }
    }
  }

  /* ---------- FX Sends: Delay + Reverb ---------- */
  // Delay simple : 1/delayDiv note
  const delay = oac.createDelay();
  delay.delayTime.value = Math.max(0.06, (60 / bpm) * (4 / delayDiv));
  const delayFB = oac.createGain(); delayFB.gain.value = 0.28;
  const delayIn = oac.createGain(); delayIn.gain.value = 1.0;
  const delayOut = oac.createGain(); delayOut.gain.value = 1.0;
  delayIn.connect(delay);
  delay.connect(delayFB);
  delayFB.connect(delay);
  delay.connect(delayOut);
  // petite stéréo (LR split)
  const delayPanL = oac.createStereoPanner(); delayPanL.pan.value = -0.25;
  const delayPanR = oac.createStereoPanner(); delayPanR.pan.value = 0.25;
  delayOut.connect(delayPanL); delayPanL.connect(limiter);
  delayOut.connect(delayPanR); delayPanR.connect(limiter);

  // Reverb principale (impulse bruit court)
  const reverb = oac.createConvolver();
  reverb.buffer = (function mkImpulse(seconds=1.2, decay=2.5){
    const len = Math.floor(sr * seconds);
    const ir = oac.createBuffer(2, len, sr);
    for (let ch=0; ch<2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i=0; i<len; i++) {
        d[i] = (Math.random()*2-1) * Math.pow(1 - i/len, decay);
      }
    }
    return ir;
  })();
  const revIn = oac.createGain(); revIn.gain.value = 1.0;
  const revOut = oac.createGain(); revOut.gain.value = 0.9;
  revIn.connect(reverb);
  reverb.connect(revOut);
  revOut.connect(limiter);

  // Rooms courtes (pour room_short / spring_room)
  const tinyIR = (time=0.18) => {
    const len = Math.floor(sr * time);
    const ir = oac.createBuffer(2, len, sr);
    for (let ch=0; ch<2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i=0; i<len; i++) {
        const a = Math.pow(1 - i/len, 2.2);
        d[i] = (Math.random()*2-1) * a;
      }
    }
    return ir;
  };
  const roomIR = tinyIR(0.22);
  const springIR = tinyIR(0.35);

  /* ---------- Helpers ---------- */
  const mkNoise = (lenSec: number) => {
    const L = Math.max(1, Math.floor(sr * durSec(oac, lenSec)));
    const buffer = oac.createBuffer(1, L, sr);
    const d = buffer.getChannelData(0);
    for (let i=0;i<d.length;i++) d[i] = (Math.random()*2 - 1) * 0.6;
    return buffer;
  };
  const envADRS = (g: GainNode, t0: number, a=0.003, d=0.02, s=0.85, r=0.05) => {
    const t = at(oac, t0);
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(1, at(oac, t + a));
    g.gain.linearRampToValueAtTime(s, at(oac, t + a + d));
    g.gain.setTargetAtTime(0.0001, at(oac, t + a + d + r), 0.05);
  };
  const stepsToSec = (st: number) => at(oac, st * stepDur);

  const makeDrive = (ctx: BaseAudioContext, amount=0.0) => {
    const ws = ctx.createWaveShaper();
    const k = Math.max(0, amount) * 50;
    const n = 2048; const curve = new Float32Array(n);
    for (let i=0; i<n; i++) {
      const x = (i / (n-1)) * 2 - 1;
      curve[i] = (1 + k) * x / (1 + k * Math.abs(x));
    }
    ws.curve = curve; ws.oversample = '2x';
    return ws;
  };

  const makeChorus = (ctx: BaseAudioContext, rate=0.9, depth=0.004) => {
    const dl = ctx.createDelay(); dl.delayTime.value = 0.015;
    const lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = rate;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = depth;
    lfo.connect(lfoGain); lfoGain.connect(dl.delayTime);
    lfo.start();
    return dl;
  };

  // Connecte les sends (réutilisé y compris pour drums)
  const connectSends = (src: AudioNode, params: Record<string, number>|undefined, mult=1) => {
    const d = clamp01(safeNum(params?.delaySend, 0)) * mult;
    const r = clamp01(safeNum(params?.reverbSend, 0)) * mult;
    if (d > 0.001) { const g = oac.createGain(); g.gain.value = d; src.connect(g); g.connect(delayIn); }
    if (r > 0.001) { const g = oac.createGain(); g.gain.value = r; src.connect(g); g.connect(revIn); }
  };

  // Percus avec velocity + sends
  const kickAt = (t0: number, len=0.22, tone=120, vel=1, params?: Record<string, number>, mult=1) => {
    const t = at(oac, t0);
    const osc = oac.createOscillator(); osc.type='sine';
    const g = oac.createGain(); g.gain.value = 0.0005;
    const v = clamp01(vel);
    const f0 = Math.max(30, Math.min(220, safeNum(tone, 120)));
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(45, at(oac, t + 0.08));
    g.gain.exponentialRampToValueAtTime(0.9 + 0.5*v, at(oac, t + 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, at(oac, t + durSec(oac, len, 0.05)));
    osc.connect(g); g.connect(sideComp);
    connectSends(g, params, mult);
    osc.start(t); osc.stop(at(oac, t + len + 0.05));
  };
  const snareAt = (t0: number, len=0.18, vel=1, params?: Record<string, number>, mult=1) => {
    const t = at(oac, t0);
    const noise = oac.createBufferSource(); noise.buffer = mkNoise(len);
    const bp = oac.createBiquadFilter(); bp.type='bandpass'; bp.Q.value=2.8; bp.frequency.value=2000;
    const g = oac.createGain(); g.gain.value = 0.18 + 0.22*clamp01(vel);
    noise.connect(bp); bp.connect(g); g.connect(sideComp);
    connectSends(g, params, mult);
    noise.start(t); noise.stop(at(oac, t + len + 0.05));
  };
  const hatAt = (t0: number, len=0.07, vel=1, open=false, params?: Record<string, number>, mult=1) => {
    const t = at(oac, t0);
    const L = open ? Math.max(0.1, len*1.8) : len;
    const noise = oac.createBufferSource(); noise.buffer = mkNoise(L);
    const hp = oac.createBiquadFilter(); hp.type='highpass'; hp.frequency.value = open ? 6000 : 7000;
    const g = oac.createGain(); g.gain.value = (open ? 0.12 : 0.16) + 0.1*clamp01(vel);
    noise.connect(hp); hp.connect(g); g.connect(sideComp);
    connectSends(g, params, mult);
    noise.start(t); noise.stop(at(oac, t + L + 0.04));
  };
  const percAt = (t0: number, len=0.1, vel=1, params?: Record<string, number>, mult=1) => {
    const t = at(oac, t0);
    const osc = oac.createOscillator(); osc.type='square';
    const g = oac.createGain(); g.gain.value = 0.08 + 0.12*clamp01(vel);
    envADRS(g, t, 0.0015, 0.02, 0.5, 0.02);
    osc.frequency.setValueAtTime(600, t);
    osc.connect(g); g.connect(sideComp);
    connectSends(g, params, mult);
    osc.start(t); osc.stop(at(oac, t + len + 0.05));
  };

  // Tonal (pad/lead/bass/acid/arp)
  const tonalAt = (
    t0: number, dur: number, midi: number, vol=0.2, texture?: string, acidish=false,
    cutoff?: number, reso?: number, sidechain: boolean = true, params?: Record<string, number>,
    envMult: number = 1, fxList: string[] = []
  ) => {
    const t = at(oac, t0);
    const d = durSec(oac, dur, 0.03);

    // oscillateur
    const osc = oac.createOscillator();
    osc.type = pickOscType(texture, acidish);

    // drive / saturation
    const sat = Math.max(0, Math.min(1, safeNum(params?.saturation, 0)));
    const asksDrive = sat > 0.01 || acidish || fxList.some(f => /(distortion|tape_saturation|soft_saturation)/i.test(f)) || (texture||'').toLowerCase().includes('overdrive');
    const drive = asksDrive ? makeDrive(oac, sat || 0.35) : null;

    // filtre
    const defF = defaultFilter(texture, acidish);
    const lp = oac.createBiquadFilter(); lp.type='lowpass';
    let cf = Math.max(120, Math.min(18000, safeNum(cutoff ?? params?.cutoff ?? defF.cutoff, defF.cutoff)));
    let rq = Math.max(0.1, Math.min(20, safeNum( reso   ?? params?.resonance ?? defF.reso, defF.reso )));
    if (fxList.some(f => /resonant_filter/i.test(f))) rq = Math.min(20, rq * 1.2);
    lp.frequency.setValueAtTime(cf, t);
    lp.Q.value = rq;

    // pan/width valeurs (pas de nodes ici)
    const panValue = Math.max(-1, Math.min(1, safeNum(params?.pan, 0)));
    const width = Math.max(0, Math.min(1, safeNum(params?.width, 0)));

    // enveloppe
    const g = oac.createGain();
    g.gain.value = clamp01(vol) * (params?.brightness ? (0.9 + 0.2*clamp01(params.brightness)) : 1);

    if (texture?.includes('pluck')) envADRS(g, t, 0.002, 0.015, 0.35, 0.05);
    else if (texture?.includes('supersaw') || texture?.includes('pad') || texture?.includes('airy') || texture?.includes('strings')) envADRS(g, t, 0.012, 0.08, 0.9, 0.12);
    else if (acidish) envADRS(g, t, 0.0015, 0.02, 0.6, 0.05);
    else envADRS(g, t, 0.004, 0.03, 0.8, 0.06);

    const freq = midiToHz(Math.max(21, Math.min(108, safeNum(midi, 60))));
    osc.frequency.setValueAtTime(freq, t);

    // destination selon sidechain
    const bus = sidechain ? sideComp : dryBus;

    // Sends: delay/reverb (avec intensité)
    const delaySend = clamp01(safeNum(params?.delaySend, 0)) * envMult;
    const reverbSend = clamp01(safeNum(params?.reverbSend, 0)) * envMult;

    // chaîne: osc -> (drive?) -> lp -> g -> (FX optionnels) -> pan -> width -> bus
    if (drive) { osc.connect(drive); drive.connect(lp); } else { osc.connect(lp); }
    lp.connect(g);

    // FX post (chorus)
    let post: AudioNode = g;
    if (fxList.some(f => /tape_chorus/i.test(f))) {
      const ch = makeChorus(oac, 0.85, 0.0045);
      post.connect(ch);
      post = ch;
    }

    // panner + split
    const panNode = oac.createStereoPanner(); panNode.pan.value = panValue;
    post.connect(panNode);
    const splitL = oac.createGain(); const splitR = oac.createGain();
    panNode.connect(splitL); panNode.connect(splitR);

    // width gains (unique déclaration)
    const widthGainL = oac.createGain(); widthGainL.gain.value = 1 - width * 0.15;
    const widthGainR = oac.createGain(); widthGainR.gain.value = 1 + width * 0.15;
    splitL.connect(widthGainL); widthGainL.connect(bus);
    splitR.connect(widthGainR); widthGainR.connect(bus);

    // rooms courtes dédiées si demandées
    if (fxList.some(f => /room_short/i.test(f))) {
      const roomSend = oac.createGain(); roomSend.gain.value = 0.5 * reverbSend;
      const room = oac.createConvolver(); room.buffer = roomIR;
      g.connect(roomSend); roomSend.connect(room); room.connect(limiter);
    }
    if (fxList.some(f => /spring_room/i.test(f))) {
      const spSend = oac.createGain(); spSend.gain.value = 0.4 * reverbSend;
      const sp = oac.createConvolver(); sp.buffer = springIR;
      g.connect(spSend); spSend.connect(sp); sp.connect(limiter);
    }

    // sends globaux
    if (delaySend > 0.001) { const send = oac.createGain(); send.gain.value = delaySend * 0.8; g.connect(send); send.connect(delayIn); }
    if (reverbSend > 0.001) { const send = oac.createGain(); send.gain.value = reverbSend * 0.9; g.connect(send); send.connect(revIn); }

    osc.start(t); osc.stop(at(oac, t + d + 0.05));
  };

  // FX riser
  const fxRiser = (t0: number, len=1.2, sidechain=true, level=0.25) => {
    const t = at(oac, t0);
    const L = durSec(oac, len, 0.4);
    const noise = oac.createBufferSource(); noise.buffer = mkNoise(L);
    const lp = oac.createBiquadFilter(); lp.type='lowpass';
    lp.frequency.setValueAtTime(300, t);
    lp.frequency.linearRampToValueAtTime(12000, at(oac, t + L));
    const g = oac.createGain();
    g.gain.setValueAtTime(0.035*level, t);
    g.gain.linearRampToValueAtTime(0.22*level, at(oac, t + L));
    const bus = sidechain ? sideComp : dryBus;
    noise.connect(lp); lp.connect(g); g.connect(bus);
    noise.start(t); noise.stop(at(oac, t + L + 0.05));
  };

  // Risers au début des sections (bar 0 inclus)
  if (score.plan?.sections?.length) {
    const stepPerBar = 16;
    for (const s of score.plan.sections) {
      const tStart = Math.max(0, s.fromBar * stepPerBar * stepDur);
      fxRiser(tStart, 1.1, true, 0.8);
    }
  }

  /* ---------- Lecture des pistes ---------- */
  for (const tr of (score.tracks || [])) {
    const notes = Array.isArray(tr.notes) ? tr.notes : [];
    const sidePref = (tr.renderHints?.sidechain ?? 'auto'); // auto/on/off
    const sideDefault = (tr.type === 'bass' || tr.type === 'lead' || tr.type === 'acid' || tr.type === 'pad' || tr.type === 'arp');
    const sidechain = sidePref === 'on' ? true : sidePref === 'off' ? false : sideDefault;

    const intensity = tr.renderHints?.intensity || 'moderate';
    const ambiMult = intensity === 'dry' ? 0.4 : intensity === 'immersive' ? 1.2 : 0.8;

    const fxList = tr.renderHints?.fx || [];
    const params = { ...(tr.patch?.params || {}) };

    // FX keywords → params
    if (fxList.some(f => /stereo_widen/i.test(f))) {
      params.width = Math.min(1, safeNum(params.width ?? 0, 0) + 0.2);
    }
    if (fxList.some(f => /(tape_saturation|soft_saturation|distortion)/i.test(f))) {
      params.saturation = Math.min(1, Math.max(safeNum(params.saturation ?? 0, 0), 0.25));
    }
    if (fxList.some(f => /(plate_reverb|big_reverb)/i.test(f))) {
      params.reverbSend = Math.min(1, (params.reverbSend ?? 0.2) * 1.3);
    }
    if (fxList.some(f => /(reverb_short|short_room)/i.test(f))) {
      params.reverbSend = Math.min(1, (params.reverbSend ?? 0.12) * 1.1);
    }
    if ((tr.patch?.engine || '').toLowerCase() === 'pa80') {
      params.width = Math.max(safeNum(params.width ?? 0, 0), 0.1);
    }

    // humanisation légère (hats/perc/snare)
    const isHat = tr.type === 'hihat';
    const isPerc = tr.type === 'perc';
    const isSnr = tr.type === 'snare';

    const tex = (tr.texture || '').toLowerCase();
    const isOpenHatTexture = tex.includes('ohh') || tex.includes('open');

    for (const n of notes) {
      const jitter = (isHat || isPerc || isSnr) ? (Math.random() - 0.5) * (stepDur * 0.07) : 0;
      const t0 = stepsToSec(safeNum(n.t, 0)) + jitter;
      const d  = Math.max(1, safeNum(n.d, 1)) * stepDur * 0.98;
      const v  = clamp01(typeof n.v === 'number' ? n.v : 0.22);

      switch (tr.type) {
        case 'kick':   kickAt(t0, 0.22, 120, v, params, ambiMult); break;
        case 'snare':  snareAt(t0, 0.18, v, params, ambiMult); break;
        case 'hihat':  hatAt(t0, 0.06 + (Math.random()*0.03), v, isOpenHatTexture || (n.d ?? 1) >= 2, params, ambiMult); break;
        case 'perc':   percAt(t0, 0.09, v, params, ambiMult); break;

        case 'bass': {
          const baseVol = tex.includes('sub_clean') ? Math.max(0.14, v*0.22) : Math.max(0.18, v*0.26);
          tonalAt(t0, d, n.p ?? 36, baseVol, tr.texture, false, n.cutoff, n.reso, sidechain, params, ambiMult, fxList);
          break;
        }
        case 'acid':
          tonalAt(t0, d, n.p ?? 48, Math.max(0.16, v*0.24), tr.texture ?? 'squelch', true,  n.cutoff, n.reso, sidechain, params, ambiMult, fxList);
          break;

        case 'pad':
          tonalAt(t0, Math.max(d, 0.2), n.p ?? 60, v*0.16, tr.texture ?? 'airy', false, n.cutoff, n.reso, sidechain, params, ambiMult, fxList);
          break;

        case 'lead':
          tonalAt(t0, d, n.p ?? 72, v*0.18, tr.texture ?? 'supersaw', false, n.cutoff, n.reso, sidechain, params, ambiMult, fxList);
          break;

        case 'arp':
          tonalAt(t0, Math.max(0.05, d*0.8), n.p ?? 76, v*0.15, tr.texture ?? 'pluck', false, n.cutoff, n.reso, sidechain, params, ambiMult, fxList);
          break;

        case 'fx': {
          const len = Math.min(1.6, Math.max(0.5, d));
          fxRiser(t0, len, sidechain, 0.7 + v*0.6);
          break;
        }

        case 'drums':
          console.warn('Track type "drums" should be expanded to kick/snare/hihat by the generator.');
          break;
      }
    }
  }

  return oac.startRendering();
}
