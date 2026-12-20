# Radha Krishna — The Sacred Lotus

A cinematic 3D typographic lotus drawn entirely with **"RADHA KRISHNA"** across 60 language and script entries (English, Sanskrit/Hindi `राधा कृष्ण`, Bengali, Tamil, Telugu, Gujarati, Kannada, Malayalam, Punjabi, Odia, Urdu, Arabic, Persian, Hebrew, Greek, Russian, Japanese, Korean, Chinese, Thai, Khmer, Burmese, and more).

No flower mesh exists — every petal, sepal, stem strand, stamen, seed pod, and green lotus pad is formed strictly by instanced 3D text quads shaped into a texture atlas.

## Sequence (~35 seconds)

| Time | What happens |
|---|---|
| `0–11s` | A tight pointed closed lotus bud rises upward on a lush double-layered green stem while the single dense green lotus pad unfurls on the water |
| `9.5–20s` | Outer sepals peel back and 4 concentric pink lotus petal tiers unfold (cream-blush base → vivid magenta-pink tips) revealing the sunny-yellow seed pod and golden-orange stamens |
| `19.5–26s` | The full large lotus gently settles down onto the dark pond mirror as a softly blurred, rippling **Radha Krishna** reflection slowly emerges inside the water |
| `26–32s` | Macro close-up glide across the petals with per-glyph drop shadows so English, Hindi, and other scripts stay crisp and legible |
| `32–35s` | Smooth pullback revealing the settled lotus, lush green leaf pad, and water reflection, then hands over to free mouse/touch orbit |

## Run Locally

```bash
npm install
npm run dev              # start Vite dev server
npm run build:single     # export one self-contained HTML file in dist-single/
```

- Press **`R`** anytime to replay from the start.
- Dev helpers: `?seek=9&pause` (bud & stem), `?seek=30&pause` (word close-up), `?seek=34.5&pause` (final water reveal), and `&view=radius,azimuth,elevation,targetY` for custom camera angles.

## Credits

Inspired by and adapted from [`Argupta99/creative-code-reels/love-words-flower`](https://github.com/Argupta99/creative-code-reels/tree/main/love-words-flower).
