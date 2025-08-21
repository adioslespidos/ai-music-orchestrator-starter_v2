// lib/textures.ts

/* =========================
   Types
========================= */
export type TrackType =
  | 'kick' | 'snare' | 'hihat' | 'perc'
  | 'bass' | 'acid' | 'pad' | 'lead' | 'arp' | 'fx';

export type TexturePick = { primary: string; alt: string | null };

/* =========================
   Catalogue principal (variantes par instrument)
   -> noms simples pour que l'IA puisse les citer dans le JSON
========================= */
export const TEXTURES = {
  drums: {
    kick: [
      'deep_808', '808_short', '808_click', 'punch_909', 'tight_club', 'thumpy_acoustic',
      'clicky_hard', 'soft_sub', 'sub_round', 'boomy_room'
    ],
    snare: [
      'snare_tape', 'snare_808', 'snare_909', 'clap_layered', 'rimshot_reggae',
      'snare_body', 'snare_snap', 'snare_brush'
    ],
    hihat: [
      'hh_closed_909', 'hh_open_909', 'hat_bright', 'hat_crispy', 'hat_dusty',
      'shaker_organic', 'chh_short', 'ohh_light'
    ],
    perc: [
      'conga_soft', 'bongo_light', 'tom_short', 'clave_click', 'wood_block',
      'rim_tick', 'cowbell_clean', 'snap_pop'
    ],
  },
  bass: [
    'sub_clean', 'sub_round', 'round_warm', '808_long', '808_short',
    'fm_growl', 'reese_wide', 'analog_square', 'pluck_short', 'donk_log'
  ],
  pad: [
    'airy', 'warm', 'analog_chorus', 'analog_strings', 'lofi_tape',
    'organ_skank', 'choir_soft', 'glass_pad', 'noise_air', 'pad_gated'
  ],
  lead: [
    'supersaw', 'square_nasal', 'sine_glassy', 'pwm_vintage', 'digital_bell',
    'hollow_lead', 'brass_soft', 'lead_cut', 'screech'
  ],
  acid: [
    '303_saw', '303_square', 'acid_wet', 'acid_dry_reso', 'acid_overdrive',
    'squelch', 'acid_wide'
  ],
  arp: [
    'pluck_glass', 'bell_tines', 'saw_short', 'kalimba_soft', 'mallet_light',
    'arp_square', 'arp_pulse'
  ],
  fx: [
    'riser_noise', 'uplifter', 'downlifter', 'impact_sub', 'impact_metal',
    'whoosh_bandpass', 'sweep_lp', 'reverse_cym', 'vinyl_stop'
  ],
} as const;

/* =========================
   Fallbacks par style (clé = label du style en lower-case)
   -> ce que l’IA choisira par défaut si non précisé
========================= */
export const STYLE_TEXTURE_FALLBACKS: Record<string, Partial<Record<TrackType, string[]>>> = {
  /* ===== Tekno / Hard Dance — compléments ===== */
  'tekno': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    perc: ['wood_block', 'rim_tick'],
    bass: ['analog_square', 'reese_wide'],
    lead: ['square_nasal'],
    acid: ['303_saw', 'acid_overdrive'],
    fx: ['impact_sub', 'riser_noise'],
  },

  'gabber': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['fm_growl', 'reese_wide'],
    lead: ['lead_cut'],
    fx: ['impact_sub', 'impact_metal'],
  },

  'frenchcore': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['fm_growl', 'analog_square'],
    lead: ['supersaw'],
    pad: ['analog_chorus'],
    acid: ['acid_overdrive'],
    fx: ['uplifter', 'downlifter'],
  },

  'hardstyle': {
    kick: ['punch_909'],
    snare: ['snare_909', 'clap_layered'],
    hihat: ['hh_closed_909', 'ohh_light'],
    bass: ['analog_square', 'sub_clean'],
    lead: ['supersaw', 'screech'],
    pad: ['analog_chorus'],
    fx: ['uplifter', 'impact_sub'],
  },

  'schranz': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    perc: ['rim_tick', 'impact_metal'],
    bass: ['sub_clean'],
    lead: ['square_nasal'],
    fx: ['impact_metal', 'riser_noise'],
  },

  'makina': {
    kick: ['punch_909'],
    snare: ['snare_909', 'clap_layered'],
    hihat: ['hh_closed_909', 'hh_open_909'],
    bass: ['sub_clean'],
    pad: ['analog_chorus', 'airy'],
    lead: ['supersaw'],
    arp: ['pluck_glass'],
    fx: ['uplifter', 'downlifter'],
  },

  'hard trance': {
    kick: ['punch_909'],
    snare: ['snare_909', 'clap_layered'],
    hihat: ['hh_closed_909'],
    bass: ['sub_clean'],
    pad: ['analog_chorus', 'pad_gated'],
    lead: ['supersaw', 'sine_glassy'],
    arp: ['pluck_glass'],
    fx: ['riser_noise', 'downlifter'],
  },

  'uk hardcore': {
    kick: ['punch_909'],
    snare: ['clap_layered', 'snare_909'],
    hihat: ['hat_bright', 'hh_open_909'],
    bass: ['sub_clean'],
    pad: ['analog_chorus'],
    lead: ['supersaw'],
    arp: ['pluck_glass'],
    fx: ['uplifter', 'downlifter'],
  },
  'happy hardcore': { // alias
    kick: ['punch_909'],
    snare: ['clap_layered', 'snare_909'],
    hihat: ['hat_bright', 'hh_open_909'],
    bass: ['sub_clean'],
    pad: ['analog_chorus'],
    lead: ['supersaw'],
    arp: ['pluck_glass'],
    fx: ['uplifter', 'downlifter'],
  },

  /* ===== Tribe / Tek ===== */
  'tribecore': {
    kick:  ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    perc:  ['wood_block', 'rim_tick'],
    bass:  ['analog_square', 'reese_wide'],
    lead:  ['square_nasal'],
    acid:  ['303_saw', 'acid_overdrive'],
    fx:    ['impact_sub', 'riser_noise'],
  },
  'tribe mental': {
    kick:  ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    perc:  ['wood_block', 'clave_click'],
    bass:  ['sub_clean', 'round_warm'],
    pad:   ['airy'],
    acid:  ['303_square'],
    fx:    ['whoosh_bandpass', 'reverse_cym'],
  },
  'mental tribe': { // alias EN
    kick:  ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    perc:  ['wood_block', 'clave_click'],
    bass:  ['sub_clean', 'round_warm'],
    pad:   ['airy'],
    acid:  ['303_square'],
    fx:    ['whoosh_bandpass', 'reverse_cym'],
  },
  'raggatek': {
    kick:  ['punch_909'],
    snare: ['clap_layered', 'rimshot_reggae'],
    hihat: ['hat_bright', 'hh_closed_909'],
    perc:  ['conga_soft', 'wood_block'],
    bass:  ['sub_clean', '808_long'],
    lead:  ['square_nasal'],
    fx:    ['whoosh_bandpass', 'impact_sub'],
  },
  'reaggatek': { // tolère la faute
    kick:  ['punch_909'],
    snare: ['clap_layered', 'rimshot_reggae'],
    hihat: ['hat_bright', 'hh_closed_909'],
    perc:  ['conga_soft', 'wood_block'],
    bass:  ['sub_clean', '808_long'],
    lead:  ['square_nasal'],
    fx:    ['whoosh_bandpass', 'impact_sub'],
  },
  'tribe': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['analog_square', 'reese_wide'],
    lead: ['supersaw', 'square_nasal'],
    acid: ['303_saw', 'acid_overdrive'],
    fx: ['impact_sub', 'riser_noise'],
  },
  'hardtek': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['reese_wide'],
    acid: ['acid_overdrive', 'acid_dry_reso'],
    fx: ['impact_sub', 'uplifter'],
  },
  'hardcore': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['fm_growl', 'reese_wide'],
    lead: ['supersaw'],
    fx: ['impact_sub', 'downlifter'],
  },

  /* ===== Afro / Latino / Reggae ===== */
  'reggae': {
    kick: ['thumpy_acoustic', 'soft_sub'],
    snare: ['rimshot_reggae', 'snare_tape'],
    hihat: ['shaker_organic', 'hat_dusty'],
    bass: ['round_warm', 'sub_clean'],
    pad: ['organ_skank', 'warm'],
    fx: ['whoosh_bandpass', 'impact_sub'],
  },
  'dancehall': {
    kick: ['thumpy_acoustic', 'deep_808'],
    snare: ['rimshot_reggae', 'snare_808'],
    hihat: ['shaker_organic', 'hat_bright'],
    bass: ['808_long', 'round_warm'],
    pad: ['warm', 'analog_chorus'],
    fx: ['whoosh_bandpass'],
  },
  'reggaeton': {
    kick: ['deep_808', 'tight_club'],
    snare: ['snare_808', 'clap_layered'],
    hihat: ['hat_bright', 'hh_closed_909'],
    perc: ['conga_soft', 'clave_click'],
    bass: ['sub_clean', '808_long'],
    pad: ['warm', 'analog_chorus'],
    fx: ['impact_sub', 'downlifter'],
  },
  'moombahton': {
    kick: ['tight_club', 'punch_909'],
    snare: ['clap_layered', 'snare_808'],
    hihat: ['hat_bright', 'ohh_light'],
    perc: ['conga_soft', 'bongo_light'],
    bass: ['sub_clean', 'round_warm'],
    fx: ['uplifter', 'impact_sub'],
  },
  'afrobeats': {
    kick: ['tight_club', 'thumpy_acoustic'],
    snare: ['clap_layered', 'snare_tape'],
    hihat: ['hat_bright', 'shaker_organic'],
    perc: ['conga_soft', 'bongo_light'],
    bass: ['round_warm', 'sub_clean'],
    pad: ['warm', 'analog_chorus'],
  },
  'amapiano': {
    kick: ['tight_club'],
    snare: ['clap_layered'],
    hihat: ['hat_bright'],
    perc: ['conga_soft', 'wood_block'],
    bass: ['round_warm', 'sub_clean'],
    pad: ['warm', 'analog_chorus'],
    fx: ['whoosh_bandpass'],
  },

  /* ===== Hip-Hop / Rap ===== */
  'hip-hop boom bap': {
    kick: ['thumpy_acoustic', 'soft_sub'],
    snare: ['snare_tape', 'rimshot_reggae'],
    hihat: ['hat_dusty', 'shaker_organic'],
    bass: ['round_warm', 'sub_clean'],
    pad: ['lofi_tape', 'warm'],
    fx: ['vinyl_stop'],
  },
  'trap (hip-hop)': {
    kick: ['deep_808', '808_short'],
    snare: ['snare_808', 'clap_layered'],
    hihat: ['hat_bright', 'chh_short'],
    bass: ['808_long', 'sub_clean'],
    lead: ['square_nasal', 'digital_bell'],
    fx: ['impact_sub'],
  },
  'drill': {
    kick: ['deep_808'],
    snare: ['snare_808'],
    hihat: ['hat_bright', 'chh_short'],
    bass: ['808_long', 'sub_clean'],
    pad: ['warm', 'glass_pad'],
    lead: ['digital_bell'],
    fx: ['downlifter'],
  },
  'r&b': {
    kick: ['soft_sub', 'thumpy_acoustic'],
    snare: ['snare_tape'],
    hihat: ['hat_dusty'],
    bass: ['round_warm', 'sub_clean'],
    pad: ['warm', 'lofi_tape'],
    fx: ['whoosh_bandpass'],
  },
  'lo-fi hip-hop': {
    kick: ['thumpy_acoustic', 'soft_sub'],
    snare: ['snare_tape'],
    hihat: ['hat_dusty', 'shaker_organic'],
    bass: ['round_warm'],
    pad: ['lofi_tape', 'warm'],
    fx: ['vinyl_stop'],
  },

  /* ===== Électronique 4x4 ===== */
  'house': {
    kick: ['punch_909', 'tight_club'],
    snare: ['snare_909', 'clap_layered'],
    hihat: ['hh_closed_909', 'hh_open_909'],
    bass: ['sub_clean', 'analog_square'],
    pad: ['warm', 'analog_chorus'],
    lead: ['supersaw'],
    fx: ['riser_noise', 'impact_sub'],
  },
  'deep house': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['round_warm', 'sub_clean'],
    pad: ['warm', 'airy'],
    lead: ['sine_glassy'],
  },
  'tech house': {
    kick: ['punch_909', 'tight_club'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['sub_clean'],
    lead: ['square_nasal'],
    fx: ['riser_noise'],
  },
  'electro house': {
    kick: ['punch_909'],
    snare: ['snare_909', 'clap_layered'],
    hihat: ['hh_closed_909', 'hh_open_909'],
    bass: ['reese_wide', 'fm_growl'],
    lead: ['supersaw'],
    fx: ['impact_sub', 'riser_noise'],
  },
  'progressive house': {
    kick: ['punch_909'],
    snare: ['snare_909', 'clap_layered'],
    hihat: ['hh_closed_909'],
    bass: ['sub_clean', 'round_warm'],
    pad: ['analog_chorus', 'airy'],
    lead: ['supersaw'],
  },
  'techno': {
    kick: ['punch_909', 'tight_club'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['reese_wide', 'sub_clean'],
    lead: ['square_nasal'],
    acid: ['303_saw', 'acid_overdrive'],
    fx: ['impact_sub'],
  },
  'melodic techno': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['sub_clean'],
    pad: ['analog_chorus', 'airy'],
    lead: ['supersaw', 'sine_glassy'],
  },
  'acid techno': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    acid: ['303_saw', '303_square'],
    bass: ['sub_clean'],
    fx: ['riser_noise'],
  },
  'industrial techno': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['reese_wide'],
    fx: ['impact_sub', 'impact_metal'],
  },

  /* ===== Trance ===== */
  'trance': {
    kick: ['punch_909'],
    snare: ['snare_909', 'clap_layered'],
    hihat: ['hh_closed_909', 'hh_open_909'],
    bass: ['sub_clean'],
    pad: ['airy', 'analog_chorus'],
    lead: ['supersaw'],
    arp: ['pluck_glass'],
    fx: ['riser_noise', 'downlifter'],
  },
  'psytrance': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['analog_square', 'sub_clean'],
    lead: ['square_nasal'],
    fx: ['riser_noise', 'uplifter'],
  },
  'progressive trance': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['sub_clean'],
    pad: ['analog_chorus'],
    lead: ['supersaw'],
  },

  /* ===== DnB / Jungle ===== */
  'drum & bass': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['reese_wide', 'fm_growl', 'sub_clean'],
    pad: ['airy'],
    fx: ['riser_noise'],
  },
  'dnb': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['reese_wide', 'fm_growl'],
  },
  'liquid dnb': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['sub_clean', 'round_warm'],
    pad: ['airy', 'analog_chorus'],
    fx: ['riser_noise'],
  },
  'liquid': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['sub_clean', 'round_warm'],
    pad: ['airy', 'analog_chorus'],
  },
  'jungle': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['reese_wide', 'sub_clean'],
    fx: ['riser_noise'],
  },
  'neurofunk': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['fm_growl', 'reese_wide'],
    fx: ['impact_sub'],
  },

  /* ===== Bass music / UKG / Breaks ===== */
  'dubstep': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['fm_growl', 'reese_wide', 'sub_clean'],
    lead: ['square_nasal'],
    fx: ['impact_sub', 'downlifter'],
  },
  'riddim': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['sub_clean', 'fm_growl'],
    fx: ['impact_sub'],
  },
  'trap (edm)': {
    kick: ['deep_808', 'tight_club'],
    snare: ['clap_layered', 'snare_808'],
    hihat: ['hat_bright', 'ohh_light'],
    bass: ['sub_clean', 'fm_growl'],
    lead: ['supersaw'],
    fx: ['uplifter', 'impact_sub'],
  },
  'future bass': {
    kick: ['tight_club'],
    snare: ['clap_layered'],
    hihat: ['hat_bright'],
    bass: ['sub_clean', 'round_warm'],
    pad: ['airy', 'analog_chorus'],
    lead: ['supersaw'],
    arp: ['pluck_glass'],
    fx: ['riser_noise', 'downlifter'],
  },
  'uk garage': {
    kick: ['tight_club'],
    snare: ['snare_909', 'clap_layered'],
    hihat: ['hh_closed_909'],
    bass: ['sub_clean', 'donk_log'],
    lead: ['square_nasal'],
  },
  'breakbeat': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['reese_wide', 'sub_clean'],
    fx: ['riser_noise'],
  },
  'acid breaks': {
    kick: ['punch_909'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    acid: ['303_saw', '303_square'],
    bass: ['sub_clean'],
  },

  /* ===== Pop / Rock / Synth ===== */
  'dance pop': {
    kick: ['tight_club'],
    snare: ['clap_layered'],
    hihat: ['hat_bright'],
    bass: ['sub_clean'],
    pad: ['analog_chorus'],
    lead: ['supersaw'],
    arp: ['pluck_glass'],
    fx: ['uplifter', 'downlifter'],
  },
  'electro pop': {
    kick: ['tight_club'],
    snare: ['clap_layered'],
    hihat: ['hat_bright'],
    bass: ['sub_clean', 'analog_square'],
    pad: ['analog_chorus'],
    lead: ['square_nasal', 'digital_bell'],
  },
  'pop rock (électronique light)': {
    kick: ['thumpy_acoustic', 'tight_club'],
    snare: ['snare_tape', 'clap_layered'],
    hihat: ['hat_bright'],
    bass: ['round_warm'],
    pad: ['warm'],
    lead: ['hollow_lead'],
  },
  'synthwave': {
    kick: ['tight_club'],
    snare: ['snare_909'],
    hihat: ['hh_closed_909'],
    bass: ['analog_square', 'sub_clean'],
    pad: ['analog_chorus', 'airy'],
    lead: ['supersaw', 'pwm_vintage'],
    arp: ['pluck_glass'],
    fx: ['reverse_cym'],
  },

  /* ===== Lo-Fi / Ambient ===== */
  'ambient': {
    kick: ['soft_sub'],
    snare: ['snare_tape'],
    hihat: ['hat_dusty'],
    bass: ['round_warm'],
    pad: ['airy', 'choir_soft'],
    arp: ['bell_tines'],
    fx: ['whoosh_bandpass'],
  },
  'chillhop': {
    kick: ['thumpy_acoustic', 'soft_sub'],
    snare: ['snare_tape'],
    hihat: ['hat_dusty', 'shaker_organic'],
    bass: ['round_warm', 'sub_clean'],
    pad: ['lofi_tape', 'warm'],
    fx: ['vinyl_stop'],
  },
  'downtempo': {
    kick: ['thumpy_acoustic', 'soft_sub'],
    snare: ['snare_tape'],
    hihat: ['hat_dusty'],
    bass: ['round_warm'],
    pad: ['warm', 'airy'],
    fx: ['whoosh_bandpass'],
  },
} as const;

/* =========================
   Choix texture (primary + alt) selon style/type/mood
========================= */
export function chooseTexture(
  styleLabel: string | undefined,
  type: TrackType,
  mood?: string
): TexturePick {
  const styleKey = String(styleLabel || '').toLowerCase();
  const fallback = STYLE_TEXTURE_FALLBACKS[styleKey]?.[type];

  // pool global par type
  const poolGlobal =
    type === 'kick'  ? TEXTURES.drums.kick :
    type === 'snare' ? TEXTURES.drums.snare :
    type === 'hihat' ? TEXTURES.drums.hihat :
    type === 'perc'  ? TEXTURES.drums.perc :
    (TEXTURES as any)[type];

  // heuristique mood (facultative)
  const wantSoft = /warm|smooth|lofi|emotional|ambient|roots|chill|laidback/i.test(String(mood || ''));
  const wantAgg  = /aggressive|festival|dark|industrial|raw|wobble|growl|cold/i.test(String(mood || ''));

  let primary = (fallback && fallback.length) ? fallback[0] : poolGlobal[0];
  let alt = (fallback && fallback.length > 1) ? fallback[1] : (poolGlobal[1] || null);

  // petit tweak mood
  if (wantSoft) {
    if (type === 'kick')  primary = 'soft_sub';
    if (type === 'snare') primary = 'snare_tape';
    if (type === 'hihat') primary = 'shaker_organic';
    if (type === 'bass')  primary = 'round_warm';
    if (type === 'pad')   primary = 'warm';
    if (type === 'lead')  primary = 'sine_glassy';
  } else if (wantAgg) {
    if (type === 'kick')  primary = 'punch_909';
    if (type === 'snare') primary = 'snare_909';
    if (type === 'hihat') primary = 'hh_closed_909';
    if (type === 'bass')  primary = 'fm_growl';
    if (type === 'lead')  primary = 'supersaw';
    if (type === 'acid')  primary = 'acid_overdrive';
  }

  // garde-fous
  if (!poolGlobal.includes(primary)) primary = poolGlobal[0];
  if (alt && !poolGlobal.includes(alt)) alt = poolGlobal[1] || null;

  return { primary, alt };
}

/* =========================
   Rendu par défaut (sidechain/FX) par type & style
========================= */
export function getDefaultRenderHints(type: TrackType, styleLabel?: string): {
  sidechain: 'auto' | 'on' | 'off',
  fx: string[],
  intensity: 'dry' | 'moderate' | 'immersive'
} {
  const style = String(styleLabel || '').toLowerCase();
  const isFourOnFloor = /(house|techno|trance|progressive|melodic|future bass|electro pop|dance pop|synthwave)/i.test(style);
  const isReggaeFamily = /(reggae|dancehall)/i.test(style);
  const isLoFiAmbient = /(lo[- ]?fi|chillhop|ambient|downtempo)/i.test(style);
  const isBassMusic = /(dubstep|riddim|dnb|drum ?& ?bass|neurofunk|jungle)/i.test(style);

  // Defaults
  let sidechain: 'auto' | 'on' | 'off' = 'auto';
  let intensity: 'dry' | 'moderate' | 'immersive' = 'moderate';
  const fx: string[] = ['compressor'];

  if (isFourOnFloor) {
    if (type === 'pad' || type === 'lead' || type === 'bass' || type === 'arp' || type === 'acid') {
      sidechain = 'on';
      fx.push('riser_noise');
    }
  }
  if (isReggaeFamily) {
    if (type === 'bass' || type === 'pad') sidechain = 'off';
    if (type === 'pad') fx.push('spring_room');
  }
  if (isLoFiAmbient) {
    intensity = 'dry';
    if (type === 'pad' || type === 'lead' || type === 'arp') {
      fx.push('tape_chorus', 'room_short');
      intensity = 'immersive';
    }
  }
  if (isBassMusic) {
    if (type === 'bass') fx.push('sub_clean_bus');
    if (type === 'fx') fx.push('impact_sub');
  }

  return { sidechain, fx: Array.from(new Set(fx)), intensity };
}
