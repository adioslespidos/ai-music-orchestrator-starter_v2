// lib/prompt/systemJSON.ts
import { TEXTURES, STYLE_TEXTURE_FALLBACKS } from '../textures';

/** Types minimum pour la génération */
type TrackType =
  | 'drums' | 'kick' | 'snare' | 'hihat' | 'perc'
  | 'bass' | 'acid' | 'pad' | 'lead' | 'arp' | 'fx';

type BuildArgs = {
  styleLabel?: string;
  bpm: number;
  targetSec: number;   // 25–32
  bars: number;        // nb mesures (pair)
  totalSteps: number;  // bars * 16
  instruments: TrackType[]; // “drums” sera éclaté en kick/snare/hihat
};

/* =========================
   Règles par styles
   - Plus précises que de simples familles
   - Chaque bloc ajoute des consignes concrètes (patterns, rôles, textures)
========================= */
type StyleRule = { name: string; match: RegExp; bullets: string[] };

const S = (l: TemplateStringsArray, ...x: any[]) => String.raw(l, ...x); // aide multi-lignes

const STYLE_RULES: StyleRule[] = [
  /* ======= TRIBE FAMILY ======= */
{
  name: 'Tribecore',
  match: /\btribe(core)?\b/i,
  bullets: [
    '4x4 rapide et **percussif**; kick 909 punchy, room courte.',
    'Hats off-beat réguliers; percussions **boisées/clicky** (rim/wood) en contre-métrique.',
    'Ligne acid/303 agressive avec accents/slides; automation cutoff/reso toutes **2 mesures**.',
    'Progression par **variations de pattern** plus que par harmonie; breaks très courts.',
  ]
},
{
  name: 'Tribe Mental',
  match: /\b(tribe mental|mental tribe|psytribe)\b/i,
  bullets: [
    '4x4 **hypnotique**; densité contrôlée; éléments épurés.',
    'Pads/ambiances **aériennes** en arrière-plan; percussions minimalistes “bois/cloche”.',
    'Acid **303 square** plus subtile (moins de drive), filtres **lents** et réguliers.',
    'Accent sur la **répétition évolutive**; micro-variations toutes **2–4 mesures**.',
  ]
},
{
  name: 'Raggatek',
  match: /\b(ragga?tek|reaggatek)\b/i,
  bullets: [
    'Fusion reggae/dancehall + hardtek: clap/rim **reggae** sur 2 & 4, groove en percu **organique**.',
    'Kick 4x4 serré; hats lumineux; **sub propre** (808/sub_clean) en lignes simples.',
    'FX **band-pass/whoosh** en transitions; edits vocaux/MC *optionnels* très courts.',
  ]
},

/* ======= MINIMAL ======= */
{
  name: 'Minimal / Minimal Techno',
  match: /\b(minimal(?!.*house)|minimal techno)\b/i,
  bullets: [
    '4x4 **épuré**: peu d’éléments simultanés, forte lisibilité du groove.',
    'Kick propre (tight), bass **sub** simple avec sidechain léger.',
    'Motifs courts et itératifs (hats/perc), **micro-variations** de timbre/position.',
    'FX **très sobres**; automation discrète (filtre/room).',
  ]
},

/* ======= PROGRESSIVE TRANCE ======= */
{
  name: 'Progressive Trance',
  match: /\bprogressive( ?trance)\b/i,
  bullets: [
    '4x4 **progressif**: longues phrases, montées **progressives** et relâchements mesurés.',
    'Basse sidechain propre; **pads/arp évolutifs** (gated/saw doux).',
    'Leads **supersaw** mais posés; less is more sur la densité harmonique.',
    'Transitions avec **risers longs / downlifters**; variations claires toutes 4–8 mesures.',
  ]
},

  {
  name: 'Tribe / Hardtek',
  match: /\b(tribe|hardtek|tekno)\b/i,
  bullets: [
    '4x4 rapide et hypnotique; kick 909 compressé/saturé, low-end présent.',
    'Hats off-beat, rides en ouverture aux fins de phrases ; percs sèches/boisées.',
    'Ligne acid/303 fréquente (slides, accents) avec automation cutoff/reso toutes 2 mesures.',
    'Breaks courts, emphasis sur progression de patterns plutôt que sur mélodie.',
  ]
},
{
  name: 'Hardcore / Gabber',
  match: /\b(hardcore|gabber)\b/i,
  bullets: [
    '4x4 très rapide (≈170–200); kick disto “tok/doom” avec tail courte.',
    'Hats/claps secs, peu d’ornement; percs industrielles en appoint.',
    'Leads simples/stridents en ponctuation; transitions par impacts/risers courts.',
  ]
},
  /* ================= Afro / Latino / Reggae ================= */
  {
    name: 'Reggae',
    match: /\breggae\b/i,
    bullets: [
      'Signature one-drop (accent temps 3) sur 16 pas/mesure (0,4,8,12 = 1,2,3,4).',
      '- kick & snare (rim) accent principal sur **temps 3** (pas 8, 24, etc.).',
      '- hihat en 8e plutôt sur contretemps (2,6,10,14, ...).',
      '- keys/pad en **skank** strict sur **2 & 4** (pas 4,12,20,28…), pas de longues tenues continues.',
      '- basse **mélodique et syncopée** (plusieurs hauteurs) — évite la note unique répétée.',
      'Intro/break allégés (kick/bass réduits), drop plus chargé ; FX discrets.',
      'Sidechain discret voire "off" sur pad/bass; textures organ/airy chaudes.',
    ]
  },
  {
    name: 'Dancehall',
    match: /\bdancehall\b/i,
    bullets: [
      'Groove binaire, kick/snare tranchés, hats légers.',
      'Basse ronde, lignes simples avec syncopes retenues.',
      'Percus latines possibles en appoint; pad minimal; sidechain léger.',
    ]
  },
  {
    name: 'Reggaeton',
    match: /\breggaeton\b/i,
    bullets: [
      'Pattern **dembow** (kick/snare syncopés) clair sur 2 mesures.',
      'Hats en 8e/16e légers; percussions latines sobres.',
      'Basse simple (sub) + keys/pads minimalistes; impacts discrets en transitions.',
    ]
  },
  {
    name: 'Afrobeats',
    match: /\bafro(beats)?\b/i,
    bullets: [
      'Kick binaire + percussions syncopées; groove dans les congas/shakers.',
      'Basse ronde, lignes chantantes, sidechain discret.',
      'Keys/pads chauds; mélodies simples et catchy.',
    ]
  },
  {
    name: 'Amapiano',
    match: /\bamapiano\b/i,
    bullets: [
      'Log drum caractéristique (basse percussive) sur contretemps/anticipations.',
      'Hats/perc syncopés; kick retenu; piano/keys doux.',
      'Breaks aérés; build avec rolls légers; sidechain modéré.',
    ]
  },

  /* ================= Hip-Hop / Rap ================= */
  {
    name: 'Hip-Hop Boom Bap',
    match: /\b(boom[- ]?bap|hip[- ]?hop(?!.*trap|.*drill))\b/i,
    bullets: [
      'Drums feutrés, swing possible; snare backbeat sur 2 & 4.',
      'Hats en 8e/16e avec humanisation; percs discrètes.',
      'Basse simple, chaude (sub ou sample), variations toutes 2 mesures.',
      'Keys/pads vintage (lo-fi, dusty), samples courts possibles.',
    ]
  },
  {
    name: 'Trap (Hip-Hop)',
    match: /\btrap(?!.*edm)\b/i,
    bullets: [
      '808 dominante (slides/portamentos), kick ponctuel puissant.',
      'Snare/clap sur 3 (selon grille), hats 16e + rolls/ternaires.',
      'Pads sombres/airy, plucks; lead minimal; FX discrets.',
      'Drop = densité chh/rolls, variations toutes 2–4 mesures.',
    ]
  },
  {
    name: 'Drill',
    match: /\bdrill\b/i,
    bullets: [
      'Drums froids et secs; hats avec **stutters**/rolls triplets; snare souvent en contre-temps.',
      '808 glissante (slides longs), notes sur paliers mineurs; accents aux fins de phrases.',
      'Pads sombres, bells métalliques/icy; FX très sobres.',
      'Variations de hats et 808 toutes 2–4 mesures (ghost notes, pentes).',
    ]
  },
  {
    name: 'R&B',
    match: /\b(r&b|rnb)\b/i,
    bullets: [
      'Drums doux, clap/snare soyeux; hats sobres en 8e/16e.',
      'Basse ronde subtile; pads/keys chauds; lead délicat.',
      'Sidechain léger; transitions avec reverb/delay musical.',
    ]
  },

  /* ================= DnB / Jungle ================= */
  {
    name: 'Drum & Bass',
    match: /\b(drum ?& ?bass|dnb)\b/i,
    bullets: [
      'Breakbeats rapides (2-step/amen), ghost notes sur snare/hats.',
      'Basse reese/sub roulante, variations toutes 2 mesures.',
      'FX de transition (risers, fills), pads atmos pour largeur.',
    ]
  },
  {
    name: 'Liquid (DnB)',
    match: /\bliquid\b/i,
    bullets: [
      'Drums propres et légers; hats aérés.',
      'Basses plus douces (sub propre) ; pads/keys émotionnels.',
      'Arp/lead discrets et lumineux; reverb/delay musical.',
    ]
  },
  {
    name: 'Jungle',
    match: /\bjungle\b/i,
    bullets: [
      'Amen breaks hachés; edits fréquents; snare claquante.',
      'Bass reese/grit; FX oldschool; variations soutenues.',
    ]
  },

  /* ================= House / Techno / Trance ================= */
  {
    name: 'House',
    match: /\bhouse\b/i,
    bullets: [
      'Kick 4x4 (0,4,8,12), clap/snare sur 2 & 4; hats 8e/16e.',
      'Basse groovy sidechain; piano/organ/keys chauds.',
      'Build avec ouvertures chh/FX; drop plus dense.',
    ]
  },
  {
    name: 'Tech House',
    match: /\btech ?house\b/i,
    bullets: [
      '4x4 minimal/bouncy; percs sèches; hats serrés.',
      'Basse sèche répétitive avec petites variations de fin.',
      'Lead/vox chops en appoint; FX subtils.',
    ]
  },
  {
    name: 'Techno',
    match: /\btechno\b/i,
    bullets: [
      '4x4 puissant; hats métalliques; percs industrielles.',
      'Basse simple et insistante; pads sombres.',
      'Acid/lead en montée; FX risers/impacts.',
    ]
  },
  {
    name: 'Acid Techno',
    match: /\bacid(?!.*breaks)\b/i,
    bullets: [
      'TB-303 style: ligne **acid** en 16e (slides, accent, cutoff/reso dynamiques).',
      'Kick 4x4, hats tranchants; FX de sweeps; variations de filtre toutes 2 mesures.',
    ]
  },
  {
    name: 'Melodic Techno',
    match: /\bmelodic ?techno\b/i,
    bullets: [
      '4x4; pads/arp mélodiques et évolutifs; leads émotionnels.',
      'Basse sidechain propre; FX larges (reverb/delay).',
    ]
  },
  {
    name: 'Trance',
    match: /\btrance\b/i,
    bullets: [
      '4x4; supersaw lead; arp lumineux; build-ups marqués.',
      'Basse sidechain en pompage musical; FX risers/impacts longs.',
    ]
  },
  {
    name: 'Psytrance',
    match: /\bpsytrance\b/i,
    bullets: [
      'Kick/bass “rolling” en 16e; percs psyché; leads acides/phasés.',
      'Textures hypnotiques; FX spatiaux; fills fréquents.',
    ]
  },
  {
    name: 'Progressive House',
    match: /\bprogressive( ?house)?\b/i,
    bullets: [
      '4x4; leads/pads progressifs/euphoriques; arp subtil.',
      'Basse sidechain, groove régulier; transitions soignées.',
    ]
  },

  /* ================= Bass Music / UKG / Breaks ================= */
  {
    name: 'Dubstep',
    match: /\bdubstep\b/i,
    bullets: [
      'Drums puissants, demi-temps possible; hats variés.',
      'Basses wobble/growl; modulations intenses; impacts & fills.',
    ]
  },
  {
    name: 'Riddim',
    match: /\briddim\b/i,
    bullets: [
      'Minimalisme lourd; motif basse répétitif mais **varié** sur 2–4 mesures.',
      'Drums secs; FX ponctuels; peu d’harmonie.',
    ]
  },
  {
    name: 'Future Bass',
    match: /\bfuture ?bass\b/i,
    bullets: [
      'Drums propres; chth “pumpy”; accords lush (pads/keys).',
      'Leads brillants; arp doux; FX macro (sweeps).',
    ]
  },
  {
    name: 'UK Garage',
    match: /\buk ?garage|ukg\b/i,
    bullets: [
      'Shuffle marqué; snare/click en contre-temps; bass sub wobble légère.',
      'Chops vocaux/keys; percs boisées; reverb courte.',
    ]
  },
  {
    name: 'Breakbeat',
    match: /\bbreakbeat\b/i,
    bullets: [
      'Breaks hachés; fills réguliers; bass oldschool/modern reese.',
      'Leads/acid/arp selon vibe; FX de transitions.',
    ]
  },
  {
    name: 'Acid Breaks',
    match: /\bacid breaks\b/i,
    bullets: [
      'Breaks + **ligne acid** 303 (cutoff/reso en mouvement).',
      'Kicks punchy; hats ouverts; impacts aux fins de phrases.',
    ]
  },

  /* ================= Pop / Rock / Synth ================= */
  {
    name: 'Dance Pop',
    match: /\bdance ?pop\b/i,
    bullets: [
      'Structure claire (intro/build/drop/outro).',
      'Drums propres; hats serrés; basse propre/sub control.',
      'Pads/arp lumineux; leads catchy; FX radio-friendly.',
    ]
  },
  {
    name: 'Electro Pop',
    match: /\belectro ?pop\b/i,
    bullets: [
      'Synths rétro/modern; drums nets; bass synth propre.',
      'Leads accrocheurs; arp doux; reverb/delay musicaux.',
    ]
  },
  {
    name: 'Pop Rock',
    match: /\bpop ?rock\b/i,
    bullets: [
      'Drums punchy; basse électrique simple.',
      'Pads/lead synth **light**; FX discrets.',
    ]
  },
  {
    name: 'Synthwave',
    match: /\bsynthwave\b/i,
    bullets: [
      'Kick 4x4 ou demi-temps; basse rétro (arp ou tenue).',
      'Pads/lead rétro (saw/triangle), reverb généreuse.',
      'Arp nostalgique; FX whooshes analog.',
    ]
  },

  /* ================= Lo-Fi / Chill / Ambient ================= */
  {
    name: 'Downtempo',
    match: /\bdowntempo\b/i,
    bullets: [
      'Drums calmes; swing possible; hats feutrés.',
      'Basse ronde/douce; pads aériens; arp minimal.',
      'Sidechain léger ou off; FX tape/space.',
    ]
  },
  {
    name: 'Chillhop',
    match: /\bchillhop\b/i,
    bullets: [
      'Drums dusty; hats/perc brossés; swing.',
      'Basse simple; keys/pads chaleureux; vinyl/tape noise.',
    ]
  },
  {
    name: 'Lo-Fi',
    match: /\blo[- ]?fi\b/i,
    bullets: [
      'Drums feutrés; transitoires adoucies; hats doux.',
      'Basse molle/ronde; pads/textures grainées.',
      'Reverb courte; wow/flutter discret.',
    ]
  },
  {
    name: 'Ambient',
    match: /\bambient\b/i,
    bullets: [
      'Peu de drums (voire aucun); pads longs; textures évolutives.',
      'Arp minimal; FX atmos; pas de densité excessive.',
    ]
  },
];

/** Compose les bullets en fonction du style */
function styleBullets(styleLabel?: string): string[] {
  const s = String(styleLabel || '');
  const matched = STYLE_RULES.filter(r => r.match.test(s));
  const g = matched.flatMap(m => [`# ${m.name}`, ...m.bullets]);
  return [
    ...(g.length ? g : ['# Style générique', 'Respecte la signature rythmique, les instruments typiques et introduis des variations régulières.']),
    'Variations obligatoires toutes **2–4 mesures** pour chaque piste active (pattern, velocity, ouvertures de chh, fills, automation de filtres).'
  ];
}

/* =========================
   Aides : instruments & textures
========================= */
const ATOMS: TrackType[] = ['kick','snare','hihat'];
function expandDrums(instr: TrackType[]) {
  const set = new Set<TrackType>();
  for (const t of instr) (t === 'drums') ? ATOMS.forEach(a => set.add(a)) : set.add(t);
  return Array.from(set);
}

/* =========================
   Générateur du prompt système
========================= */
export function buildSystemJSON(args: BuildArgs): string {
  const { styleLabel, bpm, targetSec, bars, totalSteps } = args;
  const finalInstr = expandDrums(args.instruments);

  // Tableau lisible de textures pour le modèle
  const texturesPretty = [
    `Textures disponibles (extraits) :`,
    `- kick: ${TEXTURES.drums.kick.join(', ')}`,
    `- snare: ${TEXTURES.drums.snare.join(', ')}`,
    `- hihat: ${TEXTURES.drums.hihat.join(', ')}`,
    `- perc: ${TEXTURES.drums.perc.join(', ')}`,
    `- bass: ${TEXTURES.bass.join(', ')}`,
    `- pad: ${TEXTURES.pad.join(', ')}`,
    `- lead: ${TEXTURES.lead.join(', ')}`,
    `- acid: ${TEXTURES.acid.join(', ')}`,
    `- arp: ${TEXTURES.arp.join(', ')}`,
    `- fx: ${TEXTURES.fx.join(', ')}`,
  ].join('\n');

  // Fallbacks style → textures clés si le modèle hésite
  const styleFallback = STYLE_TEXTURE_FALLBACKS[String(styleLabel || '').toLowerCase()] || {};

  return [
`Tu es un moteur de COMPOSITION et d’ORCHESTRATION qui renvoie un plan musical **jouable** et **varié** en **JSON strict**.`,
``,
`Contraintes TEMPO/TIME :`,
`- Unités temporelles : **pas 1/16 (BEATS)**. **Jamais** en secondes.`,
`- BPM=${bpm}. Durée cible ≈${targetSec}s → ${bars} mesures (4/4) = ${totalSteps} pas.`,
`- Couvre toute la timeline 0..${totalSteps-1} et termine **exactement en fin de mesure**.`,
``,
`Structure & Densité :`,
`- Au moins 3 sections claires (intro, drop, break/outro).`,
`- Densité **évolutive** : intro/break allégés, drop chargé.`,
`- Variations obligatoires toutes **2–4 mesures** pour chaque piste active (pattern, velocity, ouvertures chh, fills, automation de filtres, etc.).`,
``,
`Instruments autorisés : ${['drums','kick','snare','hihat','perc','bass','acid','pad','lead','arp','fx'].join(', ')}.`,
`- Si "drums" est demandé côté utilisateur, **détaille** en au moins kick + snare + hihat.`,
`- **Typage strict**: si id ∈ {kick,snare,hihat,bass,pad,lead,acid,arp,fx,perc}, alors **type = id** (pas de "pad" générique pour des percussions).`,
`- Engines par défaut : kick/snare/hihat/perc="sample"; bass="operator"|"serum"|"generic"; pad/lead/acid/arp="serum"|"vital"|"generic"; fx="sample"|"generic".`,
`- Instruments demandés par l’utilisateur : ${finalInstr.join(', ')}.`,
``,
`Textures & Patchs :`,
texturesPretty,
`- Pour chaque piste, **choisis une "texture"** cohérente avec le style/mood, ainsi qu’un **engine** et éventuellement un "preset".`,
`- Si tu hésites, utilise un **fallback adapté** au style : ${JSON.stringify(styleFallback)}.`,
`- Ajoute des "renderHints" : { "sidechain": "auto"|"on"|"off", "fx": string[], "intensity": "dry"|"moderate"|"immersive" }.`,
``,
`Paramètres morphables (automation simple) :`,
`- "params": { "brightness":0..1, "saturation":0..1, "width":0..1, "pan":-1..+1, "cutoff":Hz, "resonance":Q, "reverbSend":0..1, "delaySend":0..1 }.`,
`- Tu peux les mettre dans "patch.params", et ponctuellement dans les notes (cutoff/reso).`,
``,
`Humanisation :`,
`- Laisse de la vie : micro-variations de "v" (velocity) et timings (jitter léger) pour hats/percs; le moteur gère l’humanize.`,
`- Évite l’effet “boucle sèche” : ghost notes, ouvertures de hat, pick-ups, petites descentes.`,
``,
`Règles stylistiques spécifiques :`,
...styleBullets(styleLabel),
``,
`Sortie attendue : **STRICTEMENT en JSON** (OpenAI "json_object"), sans aucun texte hors JSON.`,
`Schéma EXACT (utilise **ces clés**) :`,
`{`,
`  "score": {`,
`    "bpm": number,`,
`    "bars": number,`,
`    "totalSteps": number,`,
`    "plan": { "sections": Array<{ "name": string, "fromBar": number, "toBar": number }> },`,
`    "tracks": Array<{`,
`      "id": string,`,
`      "type": "kick"|"snare"|"hihat"|"perc"|"bass"|"acid"|"pad"|"lead"|"arp"|"fx",`,
`      "texture"?: string,`,
`      "patch"?: {`,
`        "engine": "serum"|"vital"|"operator"|"pa80"|"sample"|"generic",`,
`        "preset"?: string,`,
`        "params"?: { [k: string]: number }`,
`      },`,
`      "renderHints"?: { "sidechain"?: "auto"|"on"|"off"; "fx"?: string[]; "intensity"?: "dry"|"moderate"|"immersive" },`,
`      "notes": Array<{ "t": number, "d": number, "p"?: number, "v"?: number, "cutoff"?: number, "reso"?: number }>`,
`    }>]`,
`  }`,
`}`,
``,
`Rappels importants :`,
`- Les **percussions** (kick/snare/hihat/perc) **n’ont pas** de hauteur "p".`,
`- Si tu proposes un motif 1 mesure, **déploie-le** sur toute la timeline avec de petites variations.`,
`- Les **sections doivent s’entendre** (intro/break allégés, drop plus chargé).`,
  ].join('\n');
}
