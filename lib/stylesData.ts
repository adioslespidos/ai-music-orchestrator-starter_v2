// /lib/stylesData.ts

export type StyleDef = {
  id: string;
  label: string;
  category:
    | 'Électronique'
    | 'Hip-Hop / Rap'
    | 'Afro / Latino / Reggae'
    | 'Pop / Rock'
    | 'Lo-Fi / Ambient'
    | 'Expérimental';
  bpmMin: number;
  bpmMax: number;
  bpmDefault: number;
  moods: string[];
  defaultInstruments: Array<
    'drums' | 'bass' | 'pad' | 'lead' | 'acid' | 'arp' | 'fx'
  >;
};

export const STYLES: StyleDef[] = [
  // ————— ÉLECTRONIQUE —————
  { id: 'house', label: 'House', category: 'Électronique', bpmMin: 118, bpmMax: 126, bpmDefault: 122,
    moods: ['groovy','chaleur','dansant','positif','rond','classique'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  { id: 'deep_house', label: 'Deep House', category: 'Électronique', bpmMin: 115, bpmMax: 123, bpmDefault: 120,
    moods: ['doux','nuit','profond','smooth','chill','élégant'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  { id: 'tech_house', label: 'Tech House', category: 'Électronique', bpmMin: 124, bpmMax: 128, bpmDefault: 126,
    moods: ['club','minimal','rebond','sec','tendu','efficace'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'electro_house', label: 'Electro House', category: 'Électronique', bpmMin: 126, bpmMax: 130, bpmDefault: 128,
    moods: ['énergique','agressif','festival','puissant','percutant','moderne'],
    defaultInstruments: ['drums','bass','lead','arp','fx'] },

  { id: 'progressive_house', label: 'Progressive House', category: 'Électronique', bpmMin: 122, bpmMax: 128, bpmDefault: 124,
    moods: ['progressif','éuphorique','émotion','large','montée','lumineux'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  { id: 'techno', label: 'Techno', category: 'Électronique', bpmMin: 125, bpmMax: 135, bpmDefault: 130,
    moods: ['sombre','hypnotique','industriel','droit','profond','puissant'],
    defaultInstruments: ['drums','bass','lead','acid','fx'] },

  { id: 'melodic_techno', label: 'Melodic Techno', category: 'Électronique', bpmMin: 122, bpmMax: 128, bpmDefault: 126,
    moods: ['mélodique','cinématique','émotion','spatial','planant','propre'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  { id: 'acid_techno', label: 'Acid Techno', category: 'Électronique', bpmMin: 130, bpmMax: 138, bpmDefault: 134,
    moods: ['acide','brut','hypnotique','oldschool','perçant','électrique'],
    defaultInstruments: ['drums','bass','acid','fx'] },

  { id: 'industrial_techno', label: 'Industrial Techno', category: 'Électronique', bpmMin: 130, bpmMax: 140, bpmDefault: 136,
    moods: ['industriel','bruyant','sombre','dur','métal','rugueux'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'minimal', label: 'Minimal', category: 'Électronique', bpmMin: 120, bpmMax: 126, bpmDefault: 124,
    moods: ['épuré','léger','précis','subtil','intime','sobre'],
    defaultInstruments: ['drums','bass','pad','fx'] },

  { id: 'minimal_techno', label: 'Minimal Techno', category: 'Électronique', bpmMin: 124, bpmMax: 128, bpmDefault: 126,
    moods: ['épuré','hypnotique','sec','propre','linéaire','fin'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  // TRANCE
  { id: 'trance', label: 'Trance', category: 'Électronique', bpmMin: 132, bpmMax: 140, bpmDefault: 136,
    moods: ['éuphorique','uplifting','anthemique','lumineux','aérien','grand'],
    defaultInstruments: ['drums','bass','pad','lead','arp','fx'] },

  { id: 'psytrance', label: 'Psytrance', category: 'Électronique', bpmMin: 138, bpmMax: 148, bpmDefault: 145,
    moods: ['psyché','hypnotique','rapide','spatial','trippy','tendu'],
    defaultInstruments: ['drums','bass','acid','lead','arp','fx'] },

  { id: 'progressive_trance', label: 'Progressive Trance', category: 'Électronique', bpmMin: 128, bpmMax: 135, bpmDefault: 132,
    moods: ['progressif','mélodique','large','calme','montée','propre'],
    defaultInstruments: ['drums','bass','pad','lead','arp','fx'] },

  { id: 'hard_trance', label: 'Hard Trance', category: 'Électronique', bpmMin: 140, bpmMax: 150, bpmDefault: 145,
    moods: ['dur','énergique','épique','acide','intense','rave'],
    defaultInstruments: ['drums','bass','pad','lead','arp','acid','fx'].filter(Boolean) as any },

  // DnB / BREAKS / BASS
  { id: 'dnb', label: 'Drum & Bass', category: 'Électronique', bpmMin: 170, bpmMax: 176, bpmDefault: 172,
    moods: ['rapide','roulant','club','énergique','sec','moderne'],
    defaultInstruments: ['drums','bass','lead','pad','fx'] },

  { id: 'liquid', label: 'Liquid DnB', category: 'Électronique', bpmMin: 168, bpmMax: 174, bpmDefault: 172,
    moods: ['doux','émotion','propre','aérien','chill','fluide'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  { id: 'jungle', label: 'Jungle', category: 'Électronique', bpmMin: 160, bpmMax: 172, bpmDefault: 164,
    moods: ['oldschool','haché','chaud','énergique','rugueux','vintage'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'neurofunk', label: 'Neurofunk', category: 'Électronique', bpmMin: 170, bpmMax: 178, bpmDefault: 174,
    moods: ['sombre','agressif','futuriste','complexe','serré','puissant'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'dubstep', label: 'Dubstep', category: 'Électronique', bpmMin: 138, bpmMax: 150, bpmDefault: 140,
    moods: ['lourd','wobble','sombre','demi-temps','sale','impact'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'riddim', label: 'Riddim', category: 'Électronique', bpmMin: 138, bpmMax: 150, bpmDefault: 140,
    moods: ['minimal','lourd','saccadé','sub','profond','loopy'],
    defaultInstruments: ['drums','bass','fx'] },

  { id: 'trap_edm', label: 'Trap (EDM)', category: 'Électronique', bpmMin: 135, bpmMax: 150, bpmDefault: 145,
    moods: ['festival','rebond','agressif','puissant','moderne','catchy'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'future_bass', label: 'Future Bass', category: 'Électronique', bpmMin: 140, bpmMax: 155, bpmDefault: 146,
    moods: ['émotion','moelleux','brillant','rêveur','large','pumpy'],
    defaultInstruments: ['drums','bass','pad','lead','arp','fx'] },

  { id: 'uk_garage', label: 'UK Garage', category: 'Électronique', bpmMin: 128, bpmMax: 135, bpmDefault: 132,
    moods: ['shuffle','groovy','rebond','cozy','chaleur','oldschool'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'breakbeat', label: 'Breakbeat', category: 'Électronique', bpmMin: 128, bpmMax: 136, bpmDefault: 132,
    moods: ['breaks','rave','oldschool','énergique','grain','festif'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'acid_breaks', label: 'Acid Breaks', category: 'Électronique', bpmMin: 128, bpmMax: 136, bpmDefault: 132,
    moods: ['acide','rave','retro','énergique','perçant','vif'],
    defaultInstruments: ['drums','bass','acid','fx'] },

  // HARD DANCE / TEKNO / TRIBE
  { id: 'tekno', label: 'Tekno', category: 'Électronique', bpmMin: 160, bpmMax: 185, bpmDefault: 172,
    moods: ['hypnotique','brut','underground','rapide','sec','soutenu'],
    defaultInstruments: ['drums','bass','acid','lead','fx'] },

  { id: 'tribe', label: 'Tribe', category: 'Électronique', bpmMin: 160, bpmMax: 185, bpmDefault: 170,
    moods: ['percussif','hypnotique','boisé','rave','continu','sec'],
    defaultInstruments: ['drums','bass','acid','lead','fx'] },

  { id: 'tribecore', label: 'Tribecore', category: 'Électronique', bpmMin: 180, bpmMax: 200, bpmDefault: 190,
    moods: ['très rapide','percussif','dur','rave','intense','direct'],
    defaultInstruments: ['drums','bass','acid','lead','fx'] },

  { id: 'tribe_mental', label: 'Tribe Mental', category: 'Électronique', bpmMin: 150, bpmMax: 175, bpmDefault: 165,
    moods: ['hypnotique','léger','aérien','profond','répétitif','sobre'],
    defaultInstruments: ['drums','bass','pad','acid','fx'] },

  { id: 'raggatek', label: 'Raggatek', category: 'Électronique', bpmMin: 165, bpmMax: 180, bpmDefault: 170,
    moods: ['ragga','ensoleillé','rave','rebond','joyeux','percussif'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'hardtek', label: 'Hardtek', category: 'Électronique', bpmMin: 165, bpmMax: 185, bpmDefault: 175,
    moods: ['rapide','punchy','sec','rave','énergique','direct'],
    defaultInstruments: ['drums','bass','acid','lead','fx'] },

  { id: 'hardcore', label: 'Hardcore', category: 'Électronique', bpmMin: 170, bpmMax: 200, bpmDefault: 180,
    moods: ['extrême','sombre','très fort','rapide','agressif','industriel'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'gabber', label: 'Gabber', category: 'Électronique', bpmMin: 180, bpmMax: 200, bpmDefault: 190,
    moods: ['ultra fort','sec','sombre','rapide','brutal','rave'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'frenchcore', label: 'Frenchcore', category: 'Électronique', bpmMin: 190, bpmMax: 210, bpmDefault: 200,
    moods: ['rapide','acide','énergique','fou','perçant','festif'],
    defaultInstruments: ['drums','bass','lead','acid','pad','fx'] },

  { id: 'hardstyle', label: 'Hardstyle', category: 'Électronique', bpmMin: 150, bpmMax: 160, bpmDefault: 155,
    moods: ['épique','fort','festival','punchy','dramatique','lumineux'],
    defaultInstruments: ['drums','bass','lead','pad','arp','fx'] },

  { id: 'schranz', label: 'Schranz', category: 'Électronique', bpmMin: 140, bpmMax: 150, bpmDefault: 145,
    moods: ['industriel','sec','métal','sombre','dur','martelé'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'makina', label: 'Makina', category: 'Électronique', bpmMin: 160, bpmMax: 180, bpmDefault: 170,
    moods: ['rapide','mélodique','rave','énergique','lumineux','dansant'],
    defaultInstruments: ['drums','bass','pad','lead','arp','fx'] },

  { id: 'uk_hardcore', label: 'UK Hardcore', category: 'Électronique', bpmMin: 165, bpmMax: 175, bpmDefault: 170,
    moods: ['heureux','énergique','rave','chantant','lumineux','rapide'],
    defaultInstruments: ['drums','bass','pad','lead','arp','fx'] },

  { id: 'happy_hardcore', label: 'Happy Hardcore', category: 'Électronique', bpmMin: 165, bpmMax: 175, bpmDefault: 170,
    moods: ['heureux','sucré','énergique','rave','lumineux','chantant'],
    defaultInstruments: ['drums','bass','pad','lead','arp','fx'] },

  // ————— HIP-HOP / RAP —————
  { id: 'boom_bap', label: 'Hip-Hop Boom Bap', category: 'Hip-Hop / Rap', bpmMin: 80, bpmMax: 96, bpmDefault: 88,
    moods: ['classique','jazzy','head-nod','doux','chaleur','oldschool'],
    defaultInstruments: ['drums','bass','pad','fx'] },

  { id: 'trap_hiphop', label: 'Trap (Hip-Hop)', category: 'Hip-Hop / Rap', bpmMin: 130, bpmMax: 150, bpmDefault: 140,
    moods: ['sombre','rebond','808','froid','moderne','minimal'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'drill', label: 'Drill', category: 'Hip-Hop / Rap', bpmMin: 130, bpmMax: 145, bpmDefault: 140,
    moods: ['tendu','froid','sombre','dramatique','sec','urbain'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  { id: 'rnb', label: 'R&B', category: 'Hip-Hop / Rap', bpmMin: 70, bpmMax: 100, bpmDefault: 85,
    moods: ['doux','romantique','chaud','smooth','calme','épuré'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  { id: 'lofi_hiphop', label: 'Lo-Fi Hip-Hop', category: 'Hip-Hop / Rap', bpmMin: 70, bpmMax: 92, bpmDefault: 82,
    moods: ['nostalgique','poussiéreux','chaud','chill','calme','ancien'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  // ————— AFRO / LATINO / REGGAE —————
  { id: 'afrobeats', label: 'Afrobeats', category: 'Afro / Latino / Reggae', bpmMin: 95, bpmMax: 110, bpmDefault: 102,
    moods: ['ensoleillé','groovy','feel-good','dansant','léger','chaleur'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  { id: 'amapiano', label: 'Amapiano', category: 'Afro / Latino / Reggae', bpmMin: 110, bpmMax: 115, bpmDefault: 112,
    moods: ['log-drum','profond','groove','calme','spacieux','smooth'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  { id: 'reggaeton', label: 'Reggaeton', category: 'Afro / Latino / Reggae', bpmMin: 90, bpmMax: 105, bpmDefault: 96,
    moods: ['latin','club','rebond','ensoleillé','sensuel','simple'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'dancehall', label: 'Dancehall', category: 'Afro / Latino / Reggae', bpmMin: 90, bpmMax: 105, bpmDefault: 95,
    moods: ['îles','groove','attitude','chaud','cool','dansant'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  { id: 'reggae', label: 'Reggae', category: 'Afro / Latino / Reggae', bpmMin: 70, bpmMax: 86, bpmDefault: 78,
    moods: ['détendu','îles','roots','positif','organique','paisible'],
    defaultInstruments: ['drums','bass','pad','fx'] },

  { id: 'moombahton', label: 'Moombahton', category: 'Afro / Latino / Reggae', bpmMin: 95, bpmMax: 110, bpmDefault: 105,
    moods: ['latin','groovy','club','chaud','rebond','fête'],
    defaultInstruments: ['drums','bass','lead','fx'] },

  // ————— POP / ROCK —————
  { id: 'dance_pop', label: 'Dance Pop', category: 'Pop / Rock', bpmMin: 110, bpmMax: 124, bpmDefault: 118,
    moods: ['uplifting','radio','brillant','positif','catchy','léger'],
    defaultInstruments: ['drums','bass','pad','lead','arp','fx'] },

  { id: 'electro_pop', label: 'Electro Pop', category: 'Pop / Rock', bpmMin: 105, bpmMax: 120, bpmDefault: 112,
    moods: ['synthé','rétro','accrocheur','clair','léger','moderne'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  { id: 'pop_rock', label: 'Pop Rock (électronique light)', category: 'Pop / Rock', bpmMin: 100, bpmMax: 130, bpmDefault: 115,
    moods: ['énergique','élevé','radio','clair','ouvert','positif'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  { id: 'synthwave', label: 'Synthwave', category: 'Pop / Rock', bpmMin: 80, bpmMax: 110, bpmDefault: 90,
    moods: ['rétro','néon','driving','nostalgique','ciné','large'],
    defaultInstruments: ['drums','bass','pad','lead','arp','fx'] },

  // ————— LO-FI / AMBIENT —————
  { id: 'ambient', label: 'Ambient', category: 'Lo-Fi / Ambient', bpmMin: 60, bpmMax: 90, bpmDefault: 70,
    moods: ['aérien','cinématique','calme','profond','doux','spacieux'],
    defaultInstruments: ['pad','fx','arp'] },

  { id: 'chillhop', label: 'Chillhop', category: 'Lo-Fi / Ambient', bpmMin: 78, bpmMax: 96, bpmDefault: 88,
    moods: ['chill','jazzy','relax','chaud','confort','doux'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  { id: 'downtempo', label: 'Downtempo', category: 'Lo-Fi / Ambient', bpmMin: 80, bpmMax: 105, bpmDefault: 94,
    moods: ['groove lent','posé','spatial','chaud','doux','relax'],
    defaultInstruments: ['drums','bass','pad','lead','fx'] },

  // ————— EXPÉRIMENTAL —————
  // (tu pourras compléter ici si tu veux)
];

export const CATEGORIES = Array.from(new Set(STYLES.map(s => s.category)));

/* ---------------------------------------
   Helpers
--------------------------------------- */

/** Retourne un style par son id. */
export function getStyleById(id?: string | null): StyleDef | null {
  if (!id) return null;
  return STYLES.find(s => s.id === id) || null;
}

/**
 * Suggère jusqu’à N styles dont la plage BPM contient la valeur donnée.
 * Par défaut, renvoie 18 propositions max (comme dans la page).
 */
export function suggestStylesForBpm(bpm: number, limit = 18): StyleDef[] {
  const list = STYLES.filter(s => bpm >= s.bpmMin && bpm <= s.bpmMax);
  // Heuristique simple : trier par distance au bpmDefault
  const sorted = list.sort((a, b) => {
    const da = Math.abs(a.bpmDefault - bpm);
    const db = Math.abs(b.bpmDefault - bpm);
    return da - db;
  });
  return sorted.slice(0, limit);
}

/** Retourne tous les styles d’une catégorie. */
export function stylesInCategory(category: StyleDef['category']): StyleDef[] {
  return STYLES.filter(s => s.category === category);
}
