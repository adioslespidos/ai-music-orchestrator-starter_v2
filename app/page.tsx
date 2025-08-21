'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { renderScoreToBuffer, playBuffer, stop, type Score } from '../lib/audioEngine';
import { STYLES, CATEGORIES, getStyleById, suggestStylesForBpm } from '../lib/stylesData';


/* =========================
   Modèles GPT & Types de réponse
========================= */
const MODEL_OPTIONS = [
  { id: 'gpt-5',       label: 'GPT-5 (si dispo)' },
  { id: 'gpt-5-mini',  label: 'GPT-5 Mini (si dispo)' },
  { id: 'gpt-5-nano',  label: 'GPT-5 Nano (si dispo)' },
  { id: 'gpt-4o',      label: 'GPT-4o' },
  { id: 'gpt-4o-mini', label: 'GPT-4o-mini' },
  { id: 'o4-mini',     label: 'o4-mini' },
] as const;
type ModelId = typeof MODEL_OPTIONS[number]['id'];

/* =========================
   Page
========================= */
export default function Page() {
  // Sélection style unique
  const [styleId, setStyleId] = useState<string>('');
  const style = useMemo(() => getStyleById(styleId), [styleId]);

  // BPM & plage (dépend du style choisi ou plage globale)
  const [bpm, setBpm] = useState<number>(120);
  const [bpmRange, setBpmRange] = useState<[number, number]>([60, 200]);

  // Moods / instruments
  const [mood, setMood] = useState<string>('');
  const [instruments, setInstruments] = useState<Record<'drums'|'bass'|'pad'|'lead'|'acid'|'arp'|'fx', boolean>>({
    drums: true, bass: true, pad: true, lead: true, acid: false, arp: false, fx: true
  });

  // Modèle & type réponse
  const [model, setModel] = useState<ModelId>('gpt-4o');
  const [responseMode, setResponseMode] = useState<'json'|'text'|'auto'>('json');

  // Rendu / erreurs
  const [renderedBuffer, setRenderedBuffer] = useState<AudioBuffer | null>(null);
  const [score, setScore] = useState<Score | null>(null);
  const [brief, setBrief] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [modelUsed, setModelUsed] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [apiDetails, setApiDetails] = useState<any | null>(null);

  // Quand on choisit un style : on calque BPM + moods + instruments par défaut
  useEffect(() => {
    if (!style) return;
    setBpm(style.bpmDefault);
    setBpmRange([style.bpmMin, style.bpmMax]);
    setMood(style.moods[0] || '');
    setInstruments(prev => {
      const all: Array<'drums'|'bass'|'pad'|'lead'|'acid'|'arp'|'fx'> = ['drums','bass','pad','lead','acid','arp','fx'];
      const next: Record<'drums'|'bass'|'pad'|'lead'|'acid'|'arp'|'fx', boolean> = {
        drums: false, bass: false, pad: false, lead: false, acid: false, arp: false, fx: false
      };
      all.forEach(k => { next[k] = style.defaultInstruments.includes(k); });
      return next;
    });
  }, [styleId, style]);

  // Si l’utilisateur bouge d’abord le BPM (sans style défini), on garde plage globale.
  // Suggestions de styles compatibles avec le BPM actuel :
  const suggested = useMemo(() => {
    return suggestStylesForBpm(bpm, 18);
  }, [bpm]);

  function instrumentsArray() {
    return (Object.keys(instruments) as Array<keyof typeof instruments>).filter(k => instruments[k]) as any[];
  }
  function toggleInstrument(k: keyof typeof instruments) { setInstruments(prev => ({ ...prev, [k]: !prev[k] })); }

  async function handleGenerate() {
    if (!style) return;
    setLoading(true);
    setRenderedBuffer(null);
    setScore(null);
    setBrief(null);
    setApiError(null);
    setApiDetails(null);
    setModelUsed(null);

    try {
      const res = await fetch('/api/compose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          style: style.label,
          bpm,
          mood,
          durationSec: 30,
          instruments: instrumentsArray(),
          model,
          responseMode,
          profile: { daw: 'Ableton Live 11 Suite', plugins: ['Serum','Operator'], hardware: ['Korg PA-80'], level: 'debutant' },
          preferredTextures: { bass: ['fm_growl','sub_clean'], acid: ['303','squelch'], pad: ['airy','warm'], lead: ['supersaw','squelch'], arp: ['pluck'] }
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        console.error('Compose error details:', data?.details);
        setApiError(data?.error || 'Erreur API');
        setApiDetails(data?.details || null);
        return;
      }

      setModelUsed(data.modelUsed || model);

      if (data.modeUsed === 'text') {
        setBrief(data.text || '(pas de texte)');
        return;
      }

      const sc: Score = data.score;
      setScore(sc);
      const buf = await renderScoreToBuffer(sc);
      setRenderedBuffer(buf);
    } catch (e: any) {
      setApiError(e?.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh p-4 md:p-6 lg:p-8 text-neutral-200">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[380px_1fr_280px] gap-4">
        {/* Rail gauche — Sélection & réglages */}
        <aside className="space-y-4 border border-neutral-800 rounded-2xl p-4 bg-neutral-950/60">
          <h2 className="font-semibold text-lg">Générateur</h2>

          {/* Résumé compact */}
          <div className="rounded-xl border border-neutral-800 p-3 bg-neutral-950/70 text-sm">
            <div><span className="text-neutral-400">Style :</span> <b>{style ? `${style.category} › ${style.label}` : '—'}</b></div>
            <div><span className="text-neutral-400">BPM :</span> <b>{bpm}</b> {style ? <span className="text-neutral-500">({style.bpmMin}–{style.bpmMax})</span> : null}</div>
            <div><span className="text-neutral-400">Mood :</span> <b>{mood || '—'}</b></div>
            <div className="text-neutral-400">Instruments : <b>{
              (Object.keys(instruments) as Array<keyof typeof instruments>)
                .filter(k => instruments[k]).join(', ') || '—'
            }</b></div>
          </div>

          {/* Bouton / Select unique de styles (groupé par catégorie) */}
          <div>
            <div className="text-sm text-neutral-400 mb-2">Style</div>
            <select
              value={styleId}
              onChange={(e) => setStyleId(e.target.value)}
              className="w-full rounded-xl bg-neutral-950 border border-neutral-800 p-2"
              size={12}
            >
              <option value="">— Choisir un style —</option>
              {CATEGORIES.map(cat => (
                <optgroup key={cat} label={cat}>
                  {STYLES.filter(s => s.category === cat).map(s => (
                    <option key={s.id} value={s.id}>
                      {s.label} ({s.bpmMin}–{s.bpmMax} BPM)
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            {!style && (
              <p className="text-xs text-neutral-500 mt-1">
                Astuce : tu peux aussi régler le BPM d’abord — on te suggérera des styles compatibles dessous.
              </p>
            )}
          </div>

          {/* BPM (si style sélectionné : plage adaptée ; sinon plage globale) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="text-sm text-neutral-400">BPM</div>
              <div className="text-xs text-neutral-500">
                Plage {style ? `${style.bpmMin}–${style.bpmMax}` : `${bpmRange[0]}–${bpmRange[1]}`}
              </div>
            </div>
            <input
              type="range"
              min={style ? style.bpmMin : bpmRange[0]}
              max={style ? style.bpmMax : bpmRange[1]}
              step={1}
              value={bpm}
              onChange={(e) => setBpm(parseInt(e.target.value, 10))}
              className="w-full"
            />
            <div className="text-sm mt-1">BPM: <b>{bpm}</b></div>
          </div>

          {/* Suggestions par BPM si aucun style sélectionné */}
          {!style && (
            <div>
              <div className="text-sm text-neutral-400 mb-2">Styles compatibles avec {bpm} BPM</div>
              <div className="flex flex-wrap gap-2">
                {suggestStylesForBpm(bpm, 18).map(s => (
                  <button
                    key={s.id}
                    onClick={() => setStyleId(s.id)}
                    className="px-3 py-1 rounded-xl border border-neutral-800 hover:border-amber-400 text-sm"
                    title={`${s.category} • ${s.bpmMin}–${s.bpmMax} BPM`}
                  >
                    {s.label}
                  </button>
                ))}
                {suggestStylesForBpm(bpm, 18).length === 0 && (
                  <span className="text-xs text-neutral-500">Aucun style strictement dans cette plage — bouge un peu le BPM.</span>
                )}
              </div>
            </div>
          )}

          {/* Moods (du style) */}
          <div>
            <div className="text-sm text-neutral-400 mb-2">Moods suggérés</div>
            <div className="flex flex-wrap gap-2">
              {(style?.moods ?? []).map(m => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  className={"px-3 py-1 rounded-xl border text-sm " + (mood === m ? "bg-amber-500/20 border-amber-400" : "border-neutral-800")}
                >
                  {m}
                </button>
              ))}
              {!style && <span className="text-xs text-neutral-500">Choisis un style pour voir des moods.</span>}
            </div>
          </div>

          {/* Instruments */}
          <div>
            <div className="text-sm text-neutral-400 mb-2">Instruments</div>
            {(['drums','bass','pad','lead','acid','arp','fx'] as const).map(k => (
              <label key={k} className="flex items-center gap-2 mb-2">
                <input type="checkbox" checked={!!instruments[k]} onChange={() => toggleInstrument(k)} />
                <span className="capitalize">{k}</span>
              </label>
            ))}
            <div className="text-xs text-neutral-400 mt-1">Pré-coché selon le style. Laisse par défaut si tu débutes.</div>
          </div>

          {/* Modèle & type de réponse */}
          <div>
            <div className="text-sm text-neutral-400 mb-1">Modèle GPT</div>
            <select value={model} onChange={(e) => setModel(e.target.value as ModelId)} className="w-full rounded-xl bg-neutral-950 border border-neutral-800 p-2">
              {MODEL_OPTIONS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
          </div>
          <div>
            <div className="text-sm text-neutral-400 mb-1">Type de réponse</div>
            <div className="flex gap-2">
              {(['json','text','auto'] as const).map(mode => (
                <button
                  key={mode}
                  className={"px-3 py-1 rounded-xl border " + (responseMode === mode ? "bg-neutral-800 border-amber-400" : "border-neutral-800")}
                  onClick={() => setResponseMode(mode)}
                >
                  {mode.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="text-xs text-neutral-400 mt-1">
              JSON = jouable • TEXTE = brief • AUTO = essaie JSON puis texte
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button disabled={loading || !style} onClick={handleGenerate} className="px-4 py-2 rounded-xl border border-amber-500 bg-amber-600/20 font-semibold">
              {loading ? 'Génération…' : 'Générer'}
            </button>
            <button disabled={!renderedBuffer} onClick={() => renderedBuffer && playBuffer(renderedBuffer)} className="px-4 py-2 rounded-xl border border-neutral-700">
              Play
            </button>
            <button onClick={() => stop()} className="px-4 py-2 rounded-xl border border-neutral-700">
              Stop
            </button>
          </div>
          {!style && <div className="text-xs text-amber-300">Choisis un style ou sélectionne un BPM pour voir des styles.</div>}
        </aside>

        {/* Zone centrale — Écoute & rendu */}
        <section className="space-y-4">
          <div className="border border-neutral-800 rounded-2xl p-4 bg-neutral-950/60">
            <div className="flex items-center justify-between">
              <div className="font-semibold">Écoute</div>
              <div className="text-xs text-neutral-400">Modèle : <b>{modelUsed ?? model}</b></div>
            </div>

            {!score && !brief && (
              <ul className="mt-3 text-sm text-neutral-400 list-disc pl-5">
                <li>Choisis un <b>style</b> (ou règle d’abord le <b>BPM</b> pour voir des styles compatibles).</li>
                <li>Clique <b>Générer</b> : l’IA compose et rend ~25–30 s, avec variations.</li>
                <li>Utilise <b>Play / Stop</b> pour réécouter sans reconsommer l’API.</li>
              </ul>
            )}

            {brief && (
              <div className="mt-3 whitespace-pre-wrap text-neutral-200">{brief}</div>
            )}

            {score && (
              <div className="mt-3 space-y-2">
                <div className="text-sm text-neutral-300">
                  Durée cible ~25–30 s • BPM {score.bpm} • Mesures {score.bars} • Pistes {score.tracks?.length ?? 0}
                </div>
                <details className="mt-2">
                  <summary className="cursor-pointer">Détails de la composition (JSON)</summary>
                  <pre className="mt-2 max-h-72 overflow-auto text-xs bg-neutral-950 p-2 rounded-lg border border-neutral-800">
{JSON.stringify(score, null, 2)}
                  </pre>
                </details>
              </div>
            )}
          </div>

          {apiError && (
            <div className="border border-red-700 rounded-2xl p-4 bg-red-950/30">
              <div className="font-bold text-red-300">Erreur API : {apiError}</div>
              {apiDetails && (
                <details className="mt-2">
                  <summary>Détails techniques</summary>
                  <pre className="mt-2 max-h-64 overflow-auto text-xs">
{JSON.stringify(apiDetails, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          )}
        </section>

        {/* Rail droit — Contexte */}
        <aside className="hidden lg:block space-y-4">
          <div className="border border-neutral-800 rounded-2xl p-4 bg-neutral-950/60">
            <div className="font-semibold mb-1">Astuces</div>
            <ul className="text-sm text-neutral-400 list-disc pl-5 space-y-1">
              <li>Le <b>BPM</b> filtre les styles si aucun style n’est choisi.</li>
              <li>Les <b>moods</b> changent l’ambiance, laisse par défaut si tu débutes.</li>
              <li>Tu peux décocher des <b>instruments</b> pour épurer le rendu.</li>
            </ul>
          </div>
          <div className="border border-neutral-800 rounded-2xl p-4 bg-neutral-950/60">
            <div className="font-semibold mb-1">Profil actif</div>
            <div className="text-sm text-neutral-300">Niveau : <b>Débutant</b></div>
            <div className="text-sm text-neutral-300">DAW : <b>Ableton Live 11 Suite</b></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
