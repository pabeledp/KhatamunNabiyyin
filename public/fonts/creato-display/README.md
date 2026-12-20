# Creato Display Font Placement

To load **Creato Display** locally via `@font-face` or `next/font/local`, place your `.woff2` files (`CreatoDisplay-Regular.woff2`, `CreatoDisplay-Medium.woff2`, `CreatoDisplay-Bold.woff2`) in this directory and register them in `app/globals.css` or `app/layout.tsx`.

By default, `--font-english` tries `"Creato Display"` first and falls back seamlessly to `Plus Jakarta Sans` via `next/font/google`.
