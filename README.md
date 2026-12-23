# Invite Studio · AI Scrollytelling 3D Invitation Maker

A zero-dependency Node.js (`node:sqlite` + native HTTP) and modular ES6+ web application combining **Scrollytelling Studio**'s AI prompt-to-widget authoring model, **ON THE LIST**'s 8-step 3D invitation production workflow, and **Invite Maker**'s customization, audio/photo tooling, RSVP, and self-contained ZIP export pipeline.

## Architecture & Workflows

1. **Launcher Hub (`/invite/` & `/`)**:
   - **Create with AI Prompt**: Enter natural language (or open the *Step 1 Guided Brief* drawer) to synthesize an invitation project, 5-scene script, vertical `9:16` storyboard prompts, Grok `@image` animation prompt, personal letter, schedule, dress code, and FAQs. Works offline out-of-the-box with an optional Gemini / OpenAI API key in AI Settings.
   - **Start From a 3D Template**: Filter 16 curated themes across 5 CSS 3D stage archetypes (*4-Flap Envelope*, *Jharokha Arch Doors*, *Wax-Seal Scroll*, *7-Blade Fan*, *Crystal / Vellum*).
   - **Saved Projects Workspace**: Multi-project SQLite storage (`/api/projects`) so drafts created from prompts or templates can be reopened, edited, or deleted.

2. **3-Pane Scrollytelling Editor (`/invite/make` & `/editor`)**:
   - **Left Pane (`Widgets` & `8-Step Guide`)**: Click, reorder (`↑`/`↓`), or toggle 10 modular blocks (`3D/Video Opening`, `Hero`, `Personal Letter`, `Save-the-Date`, `Schedule & Festivities`, `Photo Gallery`, `Venue & Map`, `Dress Code & Details`, `RSVP`, `FAQ & Closing`), or follow the embedded 8-Step Workshop Co-Pilot (`Brief → Script → 9:16 Frames → Grok @image → Edits → QA`).
   - **Center Stage & Floating Granular AI Bar**: Double-buffered non-flickering preview (`Phone 390px` / `Desktop`), click-to-select widgets on the live canvas, `Live Edit` vs `Play Preview`, and an inline AI prompt bar (`POST /api/ai/edit-widget`) that edits only the targeted widget.
   - **Right Contextual Inspector**: Full Invite Maker customization controls (32-font modal, pan/zoom focal cropper, transparent PNG decor overlay, `9:16` video opening + final-frame fade, 120-bar waveform audio trimmer, WhatsApp `1200×630` OG card, SQLite RSVP inbox, sandbox checkout with `409` identity lock, `/p/:slug` live share link, and standalone ZIP download).

## Quick Start

```bash
# Requires Node.js v22+ (native node:sqlite)
npm start
# Open http://127.0.0.1:4175/invite/

# Run automated unit & integration tests
npm test
```
