# AI Music Orchestrator — Starter v2

Compose des morceaux de 25–30 secondes avec GPT (JSON jouable ou texte). UI simple, Play/Stop sans reconsommer l’API.

## 1) Installation

```bash
npm install
```

## 2) Configurer l'API OpenAI

- Dupliquez `.env.example` en `.env.local`
- Renseignez `OPENAI_API_KEY` (et `OPENAI_ORG` / `OPENAI_PROJECT` si votre accès est “scopé”)
- Optionnel: changez `COMPOSE_MODEL` (ex: `gpt-4o`)

## 3) Lancer

```bash
npm run dev
# puis ouvrez http://localhost:3000
```

## 4) Utilisation

- Choisissez un **grand style** puis un **sous-style**
- Un **mood** (pastille)
- Ajustez **BPM**
- (Dé)cochez des **instruments**
- Sélectionnez un **modèle GPT** et un **type de réponse** (JSON / Texte / Auto)
- Cliquez **Générer**
- Ensuite **Play** / **Stop** (lecture locale)

## 5) Dépannage

- 500 sur `/api/compose` :
  - Assurez `openai@latest` (déjà listé dans package).
  - Si `gpt-5` échoue → essayez `gpt-4o` ou mettez `OPENAI_ORG/PROJECT` si accès scopé.
- Mode **Auto** : si le JSON échoue, le backend renvoie une **réponse texte**.

## 6) Arborescence

```
app/
  api/compose/route.ts     # API OpenAI (JSON/Texte/Auto, GPT-5 friendly)
  layout.tsx
  page.tsx                 # UI 3 colonnes
  globals.css
lib/
  audioEngine.ts           # Rendu OfflineAudioContext (~25–30 s, Play/Stop)
tailwind.config.ts
postcss.config.mjs
next.config.mjs
package.json
tsconfig.json
.env.example
```

Bonnes compos ✨
