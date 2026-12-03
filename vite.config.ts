import { defineConfig, type Plugin } from 'vite';

// Regole di sicurezza per il browser (Content Security Policy), solo nel sito pubblicato:
// script, stili e font solo dal sito; immagini dal sito e da Scryfall; niente altro.
// In sviluppo non si applicano, perché il server di Vite usa script e connessioni proprie.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' https://cards.scryfall.io",
  "connect-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const csp = (): Plugin => ({
  name: 'gosd-csp',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n  <meta http-equiv="Content-Security-Policy" content="${CSP}">`),
});

// base relativo: il sito funziona sia in locale sia su GitHub Pages (https://<utente>.github.io/GoSd/)
export default defineConfig({
  base: './',
  plugins: [csp()],
});
