# Vesper Editorial: prototipo experimental

Exploración visual para el rediseño del portafolio. No forma parte del sitio:
vive fuera de `site/`, así que Netlify no la construye ni la publica. Es
material de revisión, no para mergear tal cual.

Lo generó agy (Antigravity, Gemini Helium XHigh) a partir de los usuarios
objetivo (`rv-4ud`) y la arquitectura de información (`rv-brb`). Es contenido
hecho con IA: revisa datos y textos antes de llevarlos al sitio real.

## Qué hay

- `prototipo/`: HTML, CSS y JS estáticos, sin build. Páginas `/`, `/research/`,
  `/work/`, `/imitator/` e `/infelix/`, más `rody.vcf`.
- `capturas/`: 12 capturas a 1440 px (escritorio) y 390 px (celular).
- `mockups-elegidos/`: los mockups 01, 02, 03 y 05 que se eligieron como
  dirección.
- `referencias.md`: sitios y estándares en los que se basó el diseño.
- `eventos-2026.md`: entradas de WAIMLAp 2026 y SIMBig 2026 tomadas de los
  programas oficiales.

## Verlo

```bash
python3 -m http.server -d exp/vesper-editorial/prototipo 8080
```

Abre `http://localhost:8080`. Para la vista de celular, usa las herramientas
de desarrollo del navegador con 390 px de ancho.

## Pendientes conocidos

- Los destacados de la portada enlazan a `/work#cip` y `/work#wachi`. La
  arquitectura pide URLs reales para que funcionen las vistas previas al
  compartir, así que faltan las fichas `/cip` y `/wachi`.
- La fila de RISE AI Summit 2026 no tiene fecha exacta.
- Faltan las fichas `/who-decides` y `/potato-achis`.
