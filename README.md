# BOSS AI

A chat assistant demo for [BOSS LIVE AGENCY](https://bossliveagency.com/). It is built mainly for TikTok LIVE creators, with a smaller path for brands, in English, Roman Urdu and Arabic.

## Run it

Needs Node 22 or newer. There is nothing to install.

```bash
npm start        # http://localhost:8766
npm test
```

- `/` is the full chat
- `/widget.html` shows the chat as a bubble on a sample page

## Turn on AI answers

Main topics have written answers. Anything else goes to an AI model if a key is set; without one, the bot says it doesn't know and points to the contact form.

1. Create a free key at [console.groq.com/keys](https://console.groq.com/keys)
2. Copy `.env.example` to `.env` and set `AI_KEY`
3. Restart with `npm start`

`.env` is ignored by git. Free limits are small (about 100 requests a day when checked in December 2026).

## Put it online

The main version runs on Vercel at https://boss-live-ai.vercel.app, with AI answers. `AI_KEY` is stored in the Vercel project settings. To publish changes:

```bash
npx vercel deploy --prod
```

GitHub Pages also serves a copy whenever `main` is pushed. Pages cannot hold a secret key, so that copy has no AI answers unless the handler runs separately, for example on Cloudflare Workers:

```bash
cd server
npx wrangler secret put AI_KEY
npx wrangler deploy
```

Set the Worker's address in the `boss-ai-endpoint` tag in `index.html`, and the site's address in `server/wrangler.toml`.

## Add it to a website

```html
<script src="https://boss-live-ai.vercel.app/embed.js" defer></script>
```

## Where things are

| File | Purpose |
|---|---|
| `assets/knowledge.js` | Facts, regions, links and the AI's brief |
| `assets/answers.js` | Every written answer, in three languages |
| `assets/engine.js` | Works out what a message is asking |
| `assets/ui.js` | Chat page and guided forms |
| `assets/avatar.js` | The 3D character (Three.js, MIT licence) |
| `server/`, `api/` | AI handler, local server and Vercel entry point |

When the agency changes a fee, link or policy, update `knowledge.js` and `answers.js`.
