# Suufi Ai Responsive Site

Next-gen, mobile-first marketing + research experience for Suufi Ai focusing on AI-assisted EDA, cultural mental-health NLP, and cooperation workflows.

## Getting started

```bash
# Serve locally (any static server works)
npx serve .
# or
python3 -m http.server 4173
```

The site is framework-agnostic HTML/CSS/JS, deployable to GoDaddy, Vercel, Netlify, GitHub Pages, or any CDN.

## Structure

- `index.html` — Single-page layout with modular blocks (Hero, FeatureCards, DemoEmbed, ChatWidget, PaperWriter, NotebookCards, TeamGrid, InvestorCard, Footer).
- `styles.css` — Mobile-first design tokens, glassmorphism cards, responsive breakpoints.
- `script.js` — Interactivity: navigation, demos, contact modal, NLP search, chat, export actions, notebook orchestration.
- `assets/` — Logo SVG, animated background, style tokens JSON, mock demo data, research proposal PDF.

## Integrations & API placeholders

`script.js` centralizes integration points so teams can wire up:

- `LOGIC_API_URL` (OpenAI/Anthropic/internal endpoint) for logic simplification.
- `SEARCH_API_URL` for NLP research search (arXiv/Semantic Scholar/PubMed).
- `CHAT_API_URL` for provenance-first chat.
- `NOTEBOOK_API_URL` (Supabase/Airtable/Postgres) for reusable notebook refresh + exports.
- `CALENDAR_URL` (Calendly/Google Calendar) for scheduling.
- `ANALYTICS_DOMAIN` for Plausible analytics snippet (see `index.html` comment hook).

Expose credentials via environment variables in your hosting platform and inject through a build step or templating layer. Static exports can load fallbacks from `assets/demo-data.json` when APIs are unavailable.

## Security & compliance hooks

- HTTPS-only resources, ready for CDN edge caching.
- Placeholder rate-limiting + signed URL notes for investor/portal downloads.
- Chat export + flag buttons for audit trails.
- Contact + grantor forms reference NDA gating and encrypted storage expectations.

## Customization

- Update `assets/style-tokens.json` to sync brand themes with downstream CMS.
- Extend `assets/demo-data.json` to seed CMS-driven content.
- Replace `assets/research-proposal.pdf` with live proposal (links auto-update).
- Swap iframe endpoints for production WASM sandboxes or Calendly pages.
- Toggle whale-song ambiance via `#whaleToggle` button (optional requirement).

## Deployment checklist

1. Run `npm run build` (if using a bundler) or deploy static files directly.
2. Configure environment variables + API domains on host.
3. Enable HTTPS, CORS rules, Plausible analytics, and rate limiting.
4. Smoke test modals, chat widget, exports, and demo canvas on mobile + desktop.

## Accessibility & performance

- Semantic HTML, aria labels, keyboard-friendly modals.
- Prefers-reduced-motion friendly (animated SVG is subtle, easy to swap).
- Lazy-loaded iframe/audio, deferred JS, minimal dependencies (<200ms TTI goal on LTE).

## License

Content © Suufi Ai. Code MIT — customize freely while respecting investor and grantor NDA requirements.
