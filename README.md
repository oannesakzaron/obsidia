# Agadir Web Demos

Portfolio of demo websites for small businesses in Agadir, Morocco.

- `surf-school-agadir/` — surf school (Taghazout Surf Lab)
- `cafe-restaurant-agadir/` — café-restaurant (Café Argana)
- `dental-clinic-agadir/` — dental clinic (Souss Sourire)

All businesses are fictional. Images are AI-generated. Static HTML/CSS/JS, no build step.

## Languages

Each demo is in **English, French and Arabic** (Arabic switches the page to right-to-left).
The switcher is in the menu. A link can open a language directly: `?lang=en`, `?lang=fr`, `?lang=ar`.
Texts live in `<site>/i18n.js`; the HTML uses `data-i18n="key"`.

## Shared code

- `assets/kit.js`: language switcher, motion (GSAP + ScrollTrigger), cursor light, magnetic buttons, WhatsApp forms.
- `assets/kit.css`: shared styles for those pieces.
- `assets/vendor/`: GSAP 3.12.5 (GreenSock standard no-charge license).
