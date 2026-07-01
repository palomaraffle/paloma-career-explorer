# Career Compass

A living, visionary web app for exploring your next career direction — and seeing
exactly who in your network can help you get there.

Built for an open, exploratory phase: it helps you **discover, compare, and refine**
possible directions rather than validate a predetermined goal. Everything persists in
your browser, so it remembers you and grows with you between visits.

## Run it

```bash
npm install
npm run dev        # → http://localhost:5173
```

`npm run build` produces a static site in `dist/` you can host anywhere.

## The five spaces

1. **Discover** — a warm, conversational intake that builds a self model across five
   dimensions (what you enjoy, what you're good at, where you create value, who you
   serve, your North Star). Answers are reflected back in your own words, saved, and
   editable. A short North Star statement is quietly synthesized into the header —
   always yours to edit.
2. **Directions** — possible futures as cards: a vivid title and one-line vision, a
   visual fit read across your five dimensions with an *honest* note about where the
   fit is strong and where it's thin, who you'd serve, and a first glance at the
   people who could open the door. React (love / curious / not for me), add your own,
   and merge two into a hybrid. Reactions feed the next round of suggestions.
3. **Network** — import LinkedIn `Connections.csv` exports from multiple sources,
   each labeled by owner and reach type (**direct** or **introduced**, and through
   whom). Sources merge into one deduped graph (by profile URL, else name+company)
   while every path to a person is preserved. The map clusters by industry, sizes by
   seniority, and draws introduced-reach people as dashed rings. Latent-leverage
   callouts surface surprising density; bridge people connect separate worlds.
4. **Bridges** — for any direction you're weighing: the ranked people who can move
   you toward it, why each is relevant in one sentence, whether they're direct or
   intro reach (and through whom), and a low-pressure way to reach out. A serendipity
   pass surfaces non-obvious people who connect sideways.
5. **Momentum** — a handful of concrete moves at a time (max 5 open), each tied to a
   person or a small experiment. Mark them done; the app celebrates progress and
   suggests what's next when you return.

## Privacy

- **By default nothing leaves the browser.** All data — answers, directions, the
  full network with names and emails — lives in `localStorage` only.
- **Optional Claude enrichment** (Settings → *Intelligence & privacy*): when you
  explicitly enable it and provide your own Anthropic API key, the app can classify
  connections' industry/function/seniority (sending **company + title only**, never
  names or emails) and distill a warmer North Star from your answers. Every send is
  user-initiated and clearly labeled; heuristics cover everything when it's off.

## Stack

Vite · React 18 · TypeScript · Zustand (persisted store) · PapaParse (CSV) ·
d3-force (cluster layout) · `@anthropic-ai/sdk` (optional enrichment).

Cluster colors are a CVD-validated categorical palette; direct vs. introduced reach
is always encoded by shape (solid vs. dashed ring), never color alone.
