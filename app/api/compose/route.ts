// app/api/compose/route.ts
import { NextResponse } from 'next/server';
import { buildSystemJSON } from '../../../lib/prompt/systemJSON';
import { callOpenAIWithLogs } from '../../../lib/loggerOpenAI'; // ← logger centralisé

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/* =========================
   Types
========================= */
type Note = { t: number; d: number; p?: number; v?: number; cutoff?: number; reso?: number };
type TrackType =
  | 'drums' | 'kick' | 'snare' | 'hihat' | 'perc'
  | 'bass' | 'acid' | 'pad' | 'lead' | 'arp' | 'fx';
type Track = {
  id: string; type: TrackType; texture?: string;
  patch?: { engine: 'serum'|'vital'|'operator'|'pa80'|'sample'|'generic'; preset?: string; params?: Record<string, number> };
  renderHints?: { sidechain?: 'auto'|'on'|'off'; fx?: string[]; intensity?: 'dry'|'moderate'|'immersive' };
  notes?: Note[];
  steps?: number[]; // motif 16 pas (compat)
};
type Section = { name: string; fromBar: number; toBar: number };
type Score = {
  bpm: number;
  bars: number;
  totalSteps: number;
  plan?: { sections: Section[] };
  tracks: Track[];
};
type ResponseMode = 'json'|'text'|'auto';

/* =========================
   Constantes & utils
========================= */
const ATOMS: TrackType[] = ['kick','snare','hihat'];
const ALLOWED_INSTR: TrackType[] = ['drums', ...ATOMS, 'perc','bass','acid','pad','lead','arp','fx'];

// Modèles autorisés côté client/env
const ALLOWED_MODELS = ['gpt-5','gpt-5-mini','gpt-5-nano','gpt-4o','gpt-4o-mini','o4-mini'] as const;
type AllowedModel = typeof ALLOWED_MODELS[number];

// Capacités (clé: modèle)
// - allowTemperature=false => NE PAS envoyer `temperature` (sinon 400 sur gpt-5)
const MODEL_CAPS: Record<string, { supportsJsonFormat: boolean; allowTemperature: boolean }> = {
  'gpt-5':        { supportsJsonFormat: true, allowTemperature: false },
  'gpt-5-mini':   { supportsJsonFormat: true, allowTemperature: false },
  'gpt-5-nano':   { supportsJsonFormat: true, allowTemperature: false },
  'gpt-4o':       { supportsJsonFormat: true, allowTemperature: true  },
  'gpt-4o-mini':  { supportsJsonFormat: true, allowTemperature: true  },
  'o4-mini':      { supportsJsonFormat: true, allowTemperature: true  },
};

function ok<T>(data: T, status = 200) { return NextResponse.json(data, { status }); }
function fail(message: string, status = 500, details?: unknown) { return NextResponse.json({ error: message, details }, { status }); }

function expandDrums(arr: TrackType[]): TrackType[] {
  const set = new Set<TrackType>();
  for (const t of arr) t === 'drums' ? ATOMS.forEach(a => set.add(a)) : set.add(t);
  return Array.from(set);
}
function clampInt(v: any, min: number, max: number) {
  const n = Math.round(Number(v)); if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}
function clampFloat01(v: any) {
  const n = Number(v); if (!Number.isFinite(n)) return 0.85;
  return Math.max(0, Math.min(1, n));
}
function chooseBars(bpm: number, seconds: number) {
  const barsRaw = Math.round((seconds * bpm) / 240); // 60*4
  const clamped = Math.max(8, Math.min(32, barsRaw));
  return clamped % 2 === 0 ? clamped : clamped + 1;
}

/** normalise du JSON “presque bon” (True/False/None, quotes simples, texte autour). */
function tryNormalizeAlmostJson(s: string): string {
  let x = (s || '').trim();
  const firstBrace = x.indexOf('{');
  const lastBrace  = x.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    x = x.slice(firstBrace, lastBrace + 1);
  }
  x = x.replace(/\bTrue\b/g, 'true')
       .replace(/\bFalse\b/g, 'false')
       .replace(/\bNone\b/g, 'null');
  // Quotes simples → doubles (clé & valeur textuelle)
  x = x.replace(/'([^']*)'\s*:/g, (_m, g1) => `"${g1}":`)
       .replace(/:\s*'([^']*)'/g, (_m, g1) => `: "${g1}"`);
  return x;
}

/* =========================
   Helper: appel Chat + extraction (via logger)
========================= */
async function chatOnce({
  model,
  system,
  user,
  jsonWanted,
  temperature = 0.4,
}: {
  model: string;
  system: string;
  user: string;
  jsonWanted: boolean;
  temperature?: number;
}): Promise<string | undefined> {
  const messages = [
    { role: 'system', content: system },
    { role: 'user', content: user },
  ];

  const caps = MODEL_CAPS[model] ?? { supportsJsonFormat: true, allowTemperature: true };
  const options: any = { model, messages };

  // ✅ n’ajoute temperature que si le modèle le supporte
  if (caps.allowTemperature) {
    options.temperature = temperature;
  }

  if (jsonWanted && caps.supportsJsonFormat) {
    options.response_format = { type: 'json_object' as const };
  }

  // callOpenAIWithLogs LOG TOUT (messages, options, durée)
  const resp: any = await callOpenAIWithLogs(messages, options);

  // Extraction standard chat.completions
  const text =
    resp?.choices?.[0]?.message?.content ??
    resp?.choices?.[0]?.message?.content?.[0]?.text ??
    resp?.output_text; // garde-fou si wrapper renvoie un champ texte
  return typeof text === 'string' ? text.trim() : undefined;
}

/* =========================
   Handler
========================= */
export async function POST(req: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return fail('OPENAI_API_KEY manquant côté serveur. Ajoute-le dans .env.local puis redémarre.', 500);
  }

  let body: any;
  try { body = await req.json(); }
  catch { return fail('Payload JSON invalide', 400); }

  const {
    style, bpm, mood, key,
    durationSec = 30,
    instruments = [],
    profile, preferredTextures,
    model: modelFromClient,
    responseMode = 'json' as ResponseMode,
  } = body || {};

  const envDefault = process.env.COMPOSE_MODEL || 'gpt-4o';
  const chosenModel: AllowedModel | string =
    (ALLOWED_MODELS as readonly string[]).includes(modelFromClient)
      ? (modelFromClient as AllowedModel)
      : ((ALLOWED_MODELS as readonly string[]).includes(envDefault) ? (envDefault as AllowedModel) : 'gpt-4o');

  const bpmFinal = Math.max(40, Math.min(250, Math.round(bpm || 120)));
  const targetSec = Math.max(25, Math.min(32, Math.round(durationSec)));
  const bars = chooseBars(bpmFinal, targetSec);
  const totalSteps = bars * 16;

  const requested = Array.isArray(instruments) ? instruments as TrackType[] : [];
  const finalInstr = (expandDrums(requested).filter(t => ALLOWED_INSTR.includes(t)) || ['drums','bass','pad','lead','fx']);

  /* ========= Prompts via lib/prompt/systemJSON ========= */
  const systemJSON = buildSystemJSON({
    styleLabel: style,
    bpm: bpmFinal,
    targetSec,
    bars,
    totalSteps,
    instruments: finalInstr
  });

  const userJSON = [
    `Style: ${style ?? '--'}`,
    `Mood: ${mood ?? '--'}`,
    `Key: ${key ?? '--'}`,
    `Instruments finaux: ${JSON.stringify(finalInstr)}`,
    `Profil: ${JSON.stringify(profile || {}, null, 2)}`,
    `Textures préférées (hints): ${JSON.stringify(preferredTextures || {}, null, 2)}`,
  ].join('\n');

  const systemTEXT = `Tu es producteur. Décris en français un morceau (~30s) structuré (intro, drop, break/outro) pour ${style ?? 'un style'} à ${bpmFinal} BPM. Instruments: ${finalInstr.join(', ')}. Mood "${mood ?? 'libre'}". Variations toutes 2–4 mesures.`;
  const userTEXT   = `Profil: ${JSON.stringify(profile || {}, null, 2)}. Textures: ${JSON.stringify(preferredTextures || {}, null, 2)}.`;

  try {
    /* =======================
       MODE TEXTE DIRECT
    ======================= */
    if (responseMode === 'text') {
      const text = await chatOnce({
        model: chosenModel as string,
        system: systemTEXT,
        user: userTEXT,
        jsonWanted: false,
      });
      if (!text) return fail('Réponse modèle vide (texte)', 502, { modelUsed: chosenModel });
      return ok({ modeUsed: 'text', modelUsed: chosenModel, text });
    }

    /* =======================
       MODE JSON (ou AUTO → JSON d’abord)
    ======================= */
    let raw = await chatOnce({
      model: chosenModel as string,
      system: systemJSON,
      user: userJSON,
      jsonWanted: true,
    });

    if (raw) {
      const candidates = [raw, tryNormalizeAlmostJson(raw)];
      for (const text of candidates) {
        try {
          const parsed = JSON.parse(text);
          const score = normalizeScore(parsed.score ?? parsed, bpmFinal, bars, style);
          const fixed = applySectionGuards(score);
          const varied = enforceBasicVariations(fixed);
          return ok({ modeUsed: 'json', modelUsed: chosenModel, score: varied });
        } catch { /* continue */ }
      }
      if (responseMode === 'json') {
        return fail('JSON invalide renvoyé par le modèle', 502, { preview: (raw ?? '').slice(0, 300) });
      }
    }

    /* =======================
       AUTO → fallback TEXTE
    ======================= */
    const text2 = await chatOnce({
      model: chosenModel as string,
      system: systemTEXT,
      user: userTEXT,
      jsonWanted: false,
    });
    if (!text2) return fail('Réponse modèle vide (auto->texte)', 502, { modelUsed: chosenModel });
    return ok({ modeUsed: 'text', modelUsed: chosenModel, text: text2 });

  } catch (err: any) {
    const message = err?.message || 'Erreur inattendue';
    return fail('Erreur inattendue', 500, { message, modelUsed: chosenModel });
  }
}

/* =========================
   Normalisation & garde-fous
========================= */
function normalizeScore(raw: any, bpmFinal: number, barsDefault: number, styleLabel?: string): Score {
  const score: Score = {
    bpm: bpmFinal,
    bars: clampInt(raw?.bars ?? barsDefault, 4, 64),
    totalSteps: clampInt(raw?.totalSteps ?? (raw?.bars ? raw.bars * 16 : barsDefault * 16), 64, 4096),
    plan: raw?.plan,
    tracks: Array.isArray(raw?.tracks) ? raw.tracks : []
  };

  // Assure un plan minimal
  if (!score.plan || !Array.isArray(score.plan.sections) || score.plan.sections.length < 1) {
    score.plan = {
      sections: [
        { name: 'intro', fromBar: 1, toBar: Math.max(2, Math.min(4, Math.floor(score.bars/3))) },
        { name: 'drop',  fromBar: Math.max(2, Math.min(4, Math.floor(score.bars/3))), toBar: Math.max(6, Math.floor((score.bars*2)/3)) },
        { name: 'break', fromBar: Math.max(6, Math.floor((score.bars*2)/3)), toBar: score.bars }
      ]
    };
  }

  // Normalise pistes
  score.tracks = (score.tracks || []).map((t: any, idx: number) => {
    let id = (t?.id || '').toString().toLowerCase();
    if (!id) id = `track-${idx+1}`;

    // Force type cohérent avec id / contenu
    let type: TrackType = (ALLOWED_INSTR.includes(t?.type) ? t.type : undefined) as TrackType;
    if (['kick','snare','hihat','bass','pad','lead','acid','arp','fx','perc'].includes(id)) {
      type = id as TrackType;
    }
    if (!type) {
      if (/bass/i.test(id)) type = 'bass';
      else if (/kick|bd/i.test(id)) type = 'kick';
      else if (/snare|clap|rim/i.test(id)) type = 'snare';
      else if (/hat|hihat/i.test(id)) type = 'hihat';
      else if (/pad|chord/i.test(id)) type = 'pad';
      else if (/lead/i.test(id)) type = 'lead';
      else if (/acid|303/i.test(id)) type = 'acid';
      else if (/arp/i.test(id)) type = 'arp';
      else if (/fx|sweep|riser|impact/i.test(id)) type = 'fx';
      else type = 'pad';
    }

    // Engine par défaut selon type
    const engine =
      t?.patch?.engine ??
      (['kick','snare','hihat','perc'].includes(type) ? 'sample'
        : (type === 'bass' ? 'operator' : 'serum'));

    // Notes
    let notes: Note[] = Array.isArray(t?.notes) ? t.notes : [];

    // compat steps[16] -> notes
    if ((!notes || notes.length === 0) && Array.isArray(t?.steps)) {
      const patt = t.steps.map((v: any) => (v ? 1 : 0));
      const rep = Math.ceil(score.totalSteps / 16);
      const gen: Note[] = [];
      for (let r=0; r<rep; r++) for (let i=0; i<16; i++) if (patt[i]) gen.push({ t: r*16+i, d: 1 });
      notes = gen;
    }

    const cleaned = (notes || []).map(n => ({
      t: clampInt(n.t, 0, score.totalSteps - 1),
      d: clampInt(n.d ?? 1, 1, 64),
      p: (['kick','snare','hihat','perc'].includes(type)) ? undefined
         : (typeof n.p === 'number' ? clampInt(n.p, 21, 108) : undefined),
      v: clampFloat01(n.v ?? 0.9),
      cutoff: typeof n.cutoff === 'number' ? clampInt(n.cutoff, 100, 18000) : undefined,
      reso: typeof n.reso === 'number' ? Math.max(0.1, Math.min(20, n.reso)) : undefined,
    }));

    const renderHints = t?.renderHints || { sidechain: 'auto', fx: ['compressor'], intensity: 'moderate' };

    return {
      id,
      type,
      texture: t?.texture,
      patch: { engine, preset: t?.patch?.preset, params: t?.patch?.params },
      renderHints,
      notes: cleaned
    };
  });

  // Ajustements par style (ex: reggae → sidechain off sur basse/pad)
  const isReggaeFamily = /reggae|dancehall/i.test(String(styleLabel||''));
  if (isReggaeFamily) {
    score.tracks = score.tracks.map(tr => {
      if (tr.type === 'bass' || tr.type === 'pad') {
        tr.renderHints = tr.renderHints || {};
        tr.renderHints.sidechain = 'off';
      }
      return tr;
    });
  }

  return score;
}

/** Mute/contrast minimal par section si le modèle a oublié d’aérer intro/break. */
function applySectionGuards(score: Score): Score {
  const secs = score.plan?.sections || [];
  const intro = secs.find(s => /intro/i.test(s.name));
  const breakS = secs.find(s => /break|bridge/i.test(s.name));

  function barToStep(b: number) { return (b-1) * 16; }

  const muteRange: Array<[number, number, (t: Track) => boolean]> = [];
  if (intro) {
    // mute partiel (demi-mesure) kick & bass au début d’intro
    muteRange.push([barToStep(intro.fromBar), barToStep(intro.fromBar)+8, (t) => t.type === 'kick' || t.type === 'bass']);
  }
  if (breakS) {
    // allège break: mute kick complète sur 1 mesure, bass demi-mesure
    muteRange.push([barToStep(breakS.fromBar), barToStep(breakS.fromBar)+16, (t) => t.type === 'kick']);
    muteRange.push([barToStep(breakS.fromBar), barToStep(breakS.fromBar)+8,  (t) => t.type === 'bass']);
  }

  if (muteRange.length === 0) return score;

  score.tracks = score.tracks.map(tr => {
    const notes = tr.notes || [];
    const kept = notes.filter(n => {
      for (const [a,b, pred] of muteRange) {
        if (pred(tr)) {
          const nEnd = n.t + n.d;
          if (!(nEnd <= a || n.t >= b)) {
            return false; // note dans zone à muter
          }
        }
      }
      return true;
    });
    return { ...tr, notes: kept };
  });

  return score;
}

/** Anti-boucle basique: impose au moins 1 petite variation toutes 2–4 mesures sur pistes longues. */
function enforceBasicVariations(score: Score): Score {
  const stepsPerBar = 16;
  const varyEveryBars = 4;
  const block = stepsPerBar * varyEveryBars;

  score.tracks = score.tracks.map(tr => {
    if (!tr.notes || tr.notes.length < 8) return tr;
    for (let s = block; s < score.totalSteps; s += block) {
      const idx = tr.notes.findIndex(n => n.t >= s && n.t < s + stepsPerBar);
      if (idx >= 0) {
        const n = tr.notes[idx];
        tr.notes[idx] = { ...n, v: clampFloat01((n.v ?? 0.9) * 0.85) };
      }
    }
    return tr;
  });

  return score;
}
