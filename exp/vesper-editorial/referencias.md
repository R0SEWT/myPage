# Referencias e investigación para Vesper Editorial

Resumen de sitios de referencia, estándares técnicos y decisiones de diseño aplicadas al prototipo de portafolio de Rody Vilchez (`~/agy-portafolio/prototipo/`).

*Fecha de verificación de enlaces: 2026-12-19 (todos devolvieron HTTP 200).*

---

## 1. Sitios personales destacados de investigadores e ingenieros de IA

Qué tienen en común los referentes más influyentes: **baja fricción cognitiva, identidad clara en los primeros segundos, evidencia técnica verificable (repos, papers, arquitectura, evaluación) y cero teatralidad decorativa.**

- **[Lilian Weng — `lilianweng.github.io`](https://lilianweng.github.io/)**: Estándar de referencia para investigación en IA. Diseño sobrio centrado en lectura, jerarquía clara y explicaciones rigurosas de arquitecturas y literatura. *Qué tomamos:* la contención visual en `/research` y dejar que la estructura del argumento (no la animación) sea protagonista.
- **[Chip Huyen — `huyenchip.com`](https://huyenchip.com/)**: Referente en ingeniería de sistemas de ML. Hub directo hacia libros, ensayos de diseño de sistemas y recursos, sin ocultar la obra detrás de transiciones forzadas. *Qué tomamos:* portada que funciona como índice inmediato hacia sistemas en producción e investigación.
- **[Eugene Yan — `eugeneyan.com`](https://eugeneyan.com/)**: Referente de Applied ML y evaluación en producción. Fuerte énfasis en decisiones de ingeniería, restricciones reales y métricas observables. *Qué tomamos:* en `/work` y `/infelix`, priorizar problema, restricciones, evaluación y trade-offs antes que listas genéricas de herramientas.
- **[Hamel Husain — `hamel.dev`](https://hamel.dev/)**: Referente de *evals*, MLOps práctico y flujos con LLM. Sitio rápido, estático y orientado a evidencia reproducible. *Qué tomamos:* destacar la suite de evaluación agéntica y los artefactos verificables en CIP y `Potato-ACHIS`.
- **[Andrej Karpathy — `karpathy.ai`](https://karpathy.ai/)**: Minimalismo extremo: identidad, líneas clave y enlaces directos a código y charlas. *Qué tomamos:* en `/`, el recruiter y el investigador resuelven *quién es, qué hace y dónde mirar* sin scroll obligado ni laberinto de navegación.
- **[Chris Olah — `colah.github.io`](https://colah.github.io/)** y **[Distill — `distill.pub`](https://distill.pub/)**: Pioneros en explicar redes neuronales con visualizaciones interactivas integradas al argumento científico. *Qué tomamos:* en `/imitator`, la seña real (clip 1660) deja de ser fondo difuso y pasa a ser un artefacto interactivo inspeccionable etapa por etapa (`Seña → Arquitectura → Subtokens → Palabra`), con nota metodológica honesta (*teacher-forced* vs. *free-running*).

---

## 2. Buenas prácticas de portafolios académicos y de research engineering

- **[`al-folio` — `github.com/alshedivat/al-folio`](https://github.com/alshedivat/al-folio)**: Plantilla estándar de facto en portafolios de PhD y *research assistants*. Sus patrones clave que sí vale la pena replicar en una arquitectura estática a medida:
  - **Página de inicio ≠ CV pegado**: la portada sintetiza identidad, líneas de investigación, qué tipo de colaboración/programa se busca y obras seleccionadas; el CV completo vive en PDF descargable.
  - **Publicaciones con estado explícito y utilidades rápidas**: distinguir *Publicado*, *Aceptado / en actas* y *Progress paper*, ofreciendo acciones directas (`DOI`, `Repo`, `BibTeX` copiable, ficha dedicada).
  - **Señal de actividad viva**: incorporar charlas/eventos recientes (SIMBig 2026, WAIMLAp 2026, RISE AI Summit 2026, SALA 2026) con fechas, sedes y tipo de participación.
  - **Más allá del notebook**: los hiring managers de research engineering buscan sistemas reales, diagramas de arquitectura/flujo de datos, decisiones bajo restricciones y repos mantenibles (tests, CI, tipado, no solo `.ipynb`).

---

## 3. Diseño editorial oscuro, tipografía y contraste perceptual (APCA)

- **[APCA Contrast Calculator — `apcacontrast.com`](https://apcacontrast.com/)** y **[`Myndex/apca-w3` — `github.com/Myndex/apca-w3`](https://github.com/Myndex/apca-w3)**:
  - **Paradoja del modo oscuro (*halation* / *veiling glare*)**: texto `#FFFFFF` puro sobre `#000000` puro genera deslumbramiento y fatiga visual en lectura editorial. En Vesper Editorial la tinta principal es `#edefee` sobre capas de grafito muy profundo (`#050707`, `#0a0e0e`, `#101616`) con un borde hairline (`rgba(237, 239, 238, 0.08–0.22)`), reservando el negro profundo para el vacío editorial y elevando tarjetas por luminancia en lugar de sombras pesadas.
  - **Objetivos APCA en lectura oscura**: cuerpo de texto (`15–16px`, `font-weight: 400`) en **`Lc ≥ 75`** (`#d4dad8` / `#cdd3d1`); subtítulos y metadatos en **`Lc ≥ 60`** (`#b8bfbd` / `#b1b7b5`); títulos grandes (`36px+`) desde **`Lc ≥ 45`**; evitar pesos ultraligeros (`200`) en móvil o exterior porque las astas finas se "rompen" sobre fondo oscuro (en el prototipo usamos `300` para display en escritorio y `400` en móvil y cuerpo).
  - **Espaciado y envoltura tipográfica**: interlineado amplio (`1.55–1.65`) en párrafos editoriales, `text-wrap: balance` en titulares cortos y `text-wrap: pretty` en párrafos para evitar viudas/huérfanas.
  - **Color semántico sobrio**: acentos desaturados sobre oscuro — verde señal `#3be0a6` (en producción / publicado), violeta `#9d8fff` / `#8b7bff` (aceptado / en actas), azul `#6b98ff` / `#4678f6` (progress paper / demo).

---

## 4. Tarjetas Open Graph (1200×630) y recomendación entre terceros

- **[Open Graph Protocol — `ogp.me`](https://ogp.me/)** y **[LinkedIn Post Inspector — `linkedin.com/post-inspector`](https://www.linkedin.com/post-inspector/)**:
  - **Por qué es crítico aquí (`rv-brb`)**: una ruta con `#hash` pierde la vista previa al compartirse en LinkedIn, WhatsApp, Slack o correo. Cada puerta (`/`, `/research`, `/work`) y cada ficha (`/imitator`, `/infelix`, etc.) debe tener su **URL real**, `<title>`, `<meta name="description">`, `og:title`, `og:description` y su propia imagen **`1200 × 630 px`** (relación `1.91:1`, zona segura central `1080 × 600 px`, PNG nítido `< 1 MB`).
  - **Anatomía de una buena tarjeta OG académica**: etiqueta de estado/venue arriba (`ACEPTADO · SIMBIG 2026`), título corto legible en 2 segundos desde el celular, subtítulo de una línea con dominio/escala, y pie con autor + afiliación + URL canónica (`rosewt.dev/infelix`).
  - **URLs absolutas y refresco de caché**: en producción usar siempre `https://rosewt.dev/...` en `og:image` y pasar cada URL nueva por LinkedIn Post Inspector para invalidar caché.
  - En el prototipo incluimos metadatos OG completos por página y un juego de tarjetas OG generadas localmente (`prototipo/assets/og/`) para previsualizar el sistema real.

---

## 5. Experiencia de guardar contacto después de una charla (QR + `.vcf`)

- **[IETF RFC 6350 (vCard 4.0) — `datatracker.ietf.org/doc/html/rfc6350`](https://datatracker.ietf.org/doc/html/rfc6350)**:
  - **Estándar de máxima compatibilidad**: aunque RFC 6350 especifica vCard 4.0, **vCard 3.0** (`VERSION:3.0`, UTF-8, `Content-Type: text/vcard; charset=utf-8`) sigue siendo la opción más compatible entre iOS Contacts, Android Contacts y clientes de correo/CRM.
  - **Asimetría real iOS vs. Android**:
    - En **iOS Safari**, un enlace `<a href="/rody.vcf" type="text/vcard">` abre directamente la hoja nativa *"Crear contacto nuevo"*.
    - En **Android Chrome**, el navegador descarga el archivo `.vcf` y muestra una notificación breve (*"Abrir"*) que muchos usuarios pierden. Por eso conviene acompañar la acción con micro-ayuda no intrusiva (en el prototipo, al pulsar `.vcf` se muestra un aviso breve indicando qué esperar en iOS y Android, además de ofrecer copia en un toque del correo).
  - **QR dinámico sobre URL corta, no vCard crudo**: el QR de credencial apunta a `/` (y el de póster a `/infelix`, `/who-decides`, etc.) para poder actualizar rol, paper o estado sin reimprimir; la página móvil debe cargar casi al instante (sin bucle WebGL continuo en portada), priorizar un botón táctil de **`≥ 44 × 44 px`** y fijar una barra inferior con `env(safe-area-inset-bottom)` (`rody@rosewt.dev` · `CV` · `Guardar .vcf`).
  - **Print QR (recomendación física)**: mínimo `2 × 2 cm`, módulos oscuros sobre fondo claro (los QR invertidos fallan con luz tenue de auditorio) y *quiet zone* generosa.

---

## 6. Síntesis: decisiones aplicadas al prototipo

1. **Scroll nativo y rutas reales** (`/`, `/research`, `/work`, `/imitator`, `/infelix`), eliminando `overflow: hidden` y *scroll-hijacking*.
2. **Cero WebGL pesado en páginas de lectura móvil**; la energía interactiva (canvas ligero con *pause*, scrub por etapa y nota *teacher-forced* usando `imitator-1660.bin` real) vive exclusivamente dentro de `/imitator`.
3. **Identidad persistente en todas las URLs**: cabecera fija con navegación semántica (`aria-current="page"`), descarga de CV en el idioma activo (`ES`/`EN` persistido en `localStorage`), descarga de `.vcf`, y barra inferior móvil pensada para uso con una mano tras escanear un QR.
4. **Inicio alineado a la corrección de `rv-brb`**: sin *"Buscando: roles…"*; en su lugar, apertura a **colaboraciones, posgrado, summer schools y fellowships**.
5. **Open Source fuera del sitio** (según `rv-brb` actualizado).
6. **Rigor editorial en `/research`**: incorporación verificada de las entradas oficiales de **WAIMLAp 2026** y **SIMBig 2026** (documentadas en `eventos-2026.md`), diferenciando explícitamente el capítulo publicado en Springer CCIS 2895 (SIMBig 2025) de la presentación oral en WAIMLAp 2026 (Springer ACSAR, sujeto a aprobación final).
