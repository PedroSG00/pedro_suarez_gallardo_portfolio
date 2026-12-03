# T12 y T13 — Auditoría de Lighthouse y LCP

## Condiciones

- Pasada del 1 de diciembre de 2026, Chrome for Testing, canal estable `158.0.8127.91`, en Windows, modo headless. Lighthouse estable `13.6.0`, obtenido con `pnpm dlx` y ejecutado mediante su API oficial de navegación, sin dependencias nuevas en el repositorio ni servicio de auditoría.
- Compilación local de producción `ET-8REijsx5-rJKe2lug9` (`pnpm build` y `pnpm start`). Chrome resolvió `pedrosuarez.dev` a loopback. Un relay HTTPS/HTTP/2 local preservó el host canónico y las respuestas de la aplicación; Chrome confió únicamente en la huella de la clave del certificado de la prueba. No se modificaron metadatos, cabeceras ni la política de indexación de producción.
- Navegación con perfil móvil predeterminado (412 × 823, DPR 1,75, 150 ms, 1638,4 kbps, CPU ×4) y preset oficial de escritorio (1350 × 940, DPR 1, 40 ms, 10240 kbps, CPU ×1), ambos con simulación estándar, restablecimiento de almacenamiento y ninguna auditoría omitida.
- Una ejecución a la vez, con Chrome y perfil nuevos en cada una. Se fijó `prefers-color-scheme` antes de navegar y se comprobó el tema realmente renderizado por el color de fondo computado, además del idioma del documento y la URL final.
- El control local devolvió `X-Robots-Tag: noindex`; con el host canónico y el mismo servidor de producción no se devolvió esa cabecera. La matriz usó el host canónico en todas las variantes, no una excepción a las reglas de indexación ni una auditoría SEO modificada.

## Resultados iniciales

**RF-8 incumplido:** 24 ejecuciones válidas, 3 por variante, sin descartes en la matriz. Las 8 variantes pasan el umbral en Accesibilidad, Buenas prácticas y SEO, pero ninguna alcanza 95 en Rendimiento.

Cada cuarteto indica **Rendimiento / Accesibilidad / Buenas prácticas / SEO**. Las medianas se calculan por columna, no por ejecución. Se conservan las muestras móviles de LCP de los mismos informes válidos, sin calcular su mediana ni evaluar T13.

| Perfil | Idioma | Tema | Ejecución 1 | Ejecución 2 | Ejecución 3 | Medianas | LCP de las ejecuciones (ms) |
|---|---|---|---|---|---|---|---|
| Móvil | en | Claro | 70/100/100/100 | 70/100/100/100 | 70/100/100/100 | **70**/100/100/100 | 961.189 / 943.135 / 914.918 |
| Móvil | en | Oscuro | 70/100/100/100 | 70/100/100/100 | 70/100/100/100 | **70**/100/100/100 | 951.169 / 964.918 / 959.229 |
| Móvil | es | Claro | 71/100/100/100 | 70/100/100/100 | 70/100/100/100 | **70**/100/100/100 | 983.576 / 993.914 / 1015.968 |
| Móvil | es | Oscuro | 71/100/100/100 | 70/100/100/100 | 71/100/100/100 | **71**/100/100/100 | 949.056 / 993.205 / 942.150 |
| Escritorio | en | Claro | 77/96/100/100 | 87/96/100/100 | 76/96/100/100 | **77**/96/100/100 | — |
| Escritorio | en | Oscuro | 86/96/100/100 | 76/96/100/100 | 77/96/100/100 | **77**/96/100/100 | — |
| Escritorio | es | Claro | 86/96/100/100 | 87/96/100/100 | 84/96/100/100 | **86**/96/100/100 | — |
| Escritorio | es | Oscuro | 79/96/100/100 | 87/96/100/100 | 83/96/100/100 | **83**/96/100/100 | — |

El Total Blocking Time (TBT) osciló entre 1.918 y 3.730 ms en móvil y entre 300 y 581 ms en escritorio. La traza de `mobile-en-light-1` atribuye unos 5,1 s simulados a evaluación de JavaScript y señala tareas largas en dos chunks de arranque. Conviene aislar sus causas y repetir la misma matriz tras una corrección.

## Intento de corrección

El sondeo instrumentado del build inicial midió 751 ms en `getContext('webgl2')` a partir de 450 ms tras el inicio, con el área de dibujo todavía a 3.838 px del borde superior de la ventana. El módulo de Three.js y de la escena también aparecía en la red y en las tareas largas de esa navegación sin llegar a Stack.

El build candidato `Ls50EVCpNxfRlY_keQiOn` difirió la creación del contexto WebGL 2 y la importación de la escena hasta que Stack estuviera a 400 px de la ventana, ofreciendo la lista plana mientras tanto. Las nuevas pruebas se escribieron antes del cambio. Pasaron 744 pruebas unitarias, las 7 del agregador, lint, comprobación de tipos y build. El nuevo recorrido de navegador también pasó, pero la suite focalizada dio **92 pases y 30 fallos** tras reintentos. La llegada por teclado podía enfocar la lista antes de que aparecieran los filtros que debían recibir el foco; también fallaron dos pruebas que esperaban la escena desde la portada antes de desplazarse.

**RF-8 sigue incumplido.** La repetición mantuvo la misma versión, origen y configuración. Hubo 24 ejecuciones válidas y ninguna descartada; 6 de 8 variantes superaron el criterio completo. El módulo de Three.js y de la escena salió de la navegación inicial (10 → 9 peticiones de scripts en el informe móvil inglés claro). El TBT bajó a 175–747 ms en móvil y 3–19 ms en escritorio, pero todavía hubo tareas largas en el JS de arranque en inglés móvil.

| Perfil | Idioma | Tema | Ejecución 1 | Ejecución 2 | Ejecución 3 | Medianas | LCP de las ejecuciones (ms) |
|---|---|---|---|---|---|---|---|
| Móvil | en | Claro | 93/100/100/100 | 94/100/100/100 | 91/100/100/100 | **93**/100/100/100 | 963.129 / 953.164 / 974.840 |
| Móvil | en | Oscuro | 88/100/100/100 | 82/100/100/100 | 98/100/100/100 | **88**/100/100/100 | 987.836 / 961.566 / 951.685 |
| Móvil | es | Claro | 93/100/100/100 | 96/100/100/100 | 95/100/100/100 | 95/100/100/100 | 944.174 / 944.222 / 954.153 |
| Móvil | es | Oscuro | 97/100/100/100 | 97/100/100/100 | 96/100/100/100 | 97/100/100/100 | 951.070 / 950.275 / 955.830 |
| Escritorio | en | Claro | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | — |
| Escritorio | en | Oscuro | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | — |
| Escritorio | es | Claro | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | — |
| Escritorio | es | Oscuro | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | — |

Se revirtió el candidato para conservar la navegación por teclado. Para otro intento se propuso separar la interfaz accesible del motor WebGL, o perfilar por separado la creación del contexto y el JS residual. T13 no se ejecutó ni se evaluó.

## Segundo intento autorizado

Se repitió el perfil de arranque sobre la versión restaurada: la llamada síncrona a `getContext('webgl2')` duró 322,5 ms antes de llegar a Stack. Un sondeo separado con navegadores frescos no mostró mejora al cambiar la preferencia de GPU ni al desactivar el antialiasing. Calentar primero la GPU en un worker tampoco redujo el coste de la llamada principal en el sondeo. Se conservó la configuración gráfica.

El candidato separó los controles HTML del arranque del motor: en navegadores compatibles, filtros y botones están disponibles al hidratar, antes de WebGL; el motor se carga al acercarse a Stack o al entrar con foco. Si el filtro de capacidad o el contexto falla, se conserva la lista y se devuelve el foco si el control anterior desapareció. Los SVG decorativos conservan sus atributos y carga diferida sin instanciar 25 componentes de imagen con estado. Las pruebas nuevas verifican el foco y el estado durante la transición; las pruebas de escena mantienen el requisito de un lienzo realmente listo, después de llegar a la sección.

En el build `ZbiHc7XgMaMfn8WAAQ02R` pasaron lint, comprobación de tipos, 745 pruebas unitarias, las 7 del agregador, compilación y **162 E2E** de Stack, teclado, puntero y contraste, sin fallos ni omisiones. Las pruebas existentes de recorrido del foco conservan sus aserciones.

**RF-8 sigue incumplido:** 24/24 ejecuciones válidas en Lighthouse 13.6.0 con las mismas condiciones; 4/8 variantes pasan. En móvil, el TBT bajó de 1.918–3.730 ms en la primera matriz a 192–972 ms, pero las cuatro medianas de Rendimiento quedan por debajo de 95. Los informes señalan tareas largas en el JS inicial y, en dos ejecuciones en inglés, tareas de más de 700 ms que Lighthouse no atribuyó a un script. No se observa el módulo de la escena en la navegación inicial. Se conserva la mejora validada de Stack; T12 sigue abierta y no se evaluó T13.

| Perfil | Idioma | Tema | Ejecución 1 | Ejecución 2 | Ejecución 3 | Medianas | LCP de las ejecuciones (ms) |
|---|---|---|---|---|---|---|---|
| Móvil | en | Claro | 78/100/100/100 | 93/100/100/100 | 94/100/100/100 | **93**/100/100/100 | 954.211 / 963.358 / 964.668 |
| Móvil | en | Oscuro | 78/100/100/100 | 92/100/100/100 | 89/100/100/100 | **89**/100/100/100 | 950.389 / 1002.264 / 949.981 |
| Móvil | es | Claro | 94/100/100/100 | 93/100/100/100 | 94/100/100/100 | **94**/100/100/100 | 966.518 / 943.581 / 997.558 |
| Móvil | es | Oscuro | 93/100/100/100 | 93/100/100/100 | 97/100/100/100 | **93**/100/100/100 | 951.226 / 945.065 / 963.344 |
| Escritorio | en | Claro | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | — |
| Escritorio | en | Oscuro | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | — |
| Escritorio | es | Claro | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | — |
| Escritorio | es | Oscuro | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | — |

## Diagnóstico de las tareas largas móviles — 2 de diciembre de 2026

Se reutilizó **sin cambios** el build `ZbiHc7XgMaMfn8WAAQ02R`. Las 16 navegaciones diagnósticas usaron Chrome estable `158.0.8127.91`, Lighthouse `13.6.0`, el perfil móvil estándar y el mismo origen. Se hicieron 8 capturas estándar (dos por variante móvil), 4 con muestras V8 adicionales y 4 controles que bloquearon únicamente `/_next/static/chunks/*.js` desde el navegador y conservaron el HTML y CSS reales. Las 16 son diagnósticas: no se mezclan con la matriz de aceptación.

| Hallazgo | Evidencia |
|---|---|
| Trabajo reproducible de la página | En las 8 capturas estándar se repitió una tarea de 58–71 ms de pared, con 57–67 ms de CPU del hilo. Incluía `EvaluateScript` y microtareas del chunk `09g881t5bv96l.js`, que contiene `hydrateRoot` y el arranque de Next/React. En las 4 capturas V8, la función de instanciación de módulos de Turbopack acumuló 28–35 ms de muestras dentro de esa tarea. El perfil no aísla un componente que explique la mayor parte del coste. |
| Control sin hidratación | Al bloquear sólo los chunks de aplicación, desapareció la tarea atribuida al arranque y no se montó el canvas de Stack. Las mayores tareas observadas fueron de 45–49 ms, principalmente `Layout`; el TBT simulado fue 26–135 ms frente a 276–754 ms en las capturas estándar con todo el JS. Esto aísla el coste agregado de ejecutar el JS, no una optimización válida para producción. |
| Variación que no es ejecución de JS | En EN oscuro, dos capturas estándar reprodujeron esperas de 102,7 y 121,6 ms de pared, pero sólo 0,09 y 0,45 ms de CPU del hilo principal, sin eventos JS internos. Coincidieron con esperas de 102–121 ms en `Compositor` y 98–117 ms en `CrGpuMain`. Dos capturas V8 en inglés volvieron a mostrar esperas de 221–270 ms con 3,2–3,5 ms de CPU y sin una pila de la aplicación. La coincidencia apunta a esperas en la ruta gráfica del navegador en este entorno; no demuestra si el origen exacto es Chrome, el controlador o el sistema operativo. |

No apareció Three.js en el arranque y no se encontró una corrección local verificable que elimine la tarea recurrente sin cambiar el comportamiento. Se conserva la carga diferida de WebGL y la matriz oficial **24/24**, con sus 12 muestras móviles de LCP sin evaluar T13. RF-8 sigue incumplido. Opciones: repetir la matriz completa en otro equipo representativo con idénticos perfiles y umbrales, o aprobar un análisis de la hidratación por módulos antes de plantear cambios en capas protegidas. Se repitieron las 7 pruebas del agregador (sin fallos); al no cambiar la aplicación, no se repitieron los gates de producción.

## T12 — Matriz de aceptación en el mismo equipo

El 3 de diciembre de 2026 se volvió a medir en el mismo equipo Windows con Chrome for Testing estable `158.0.8127.91` headless y Lighthouse `13.6.0`. El build `Fy-C3tVZUqCQ8d8gb4hCL` se sirvió en producción por el mismo relay HTTPS/HTTP/2 de loopback. El agregador verificó que el origen, el navegador y la configuración de los perfiles eran idénticos a los de la matriz anterior. Se ejecutó una navegación a la vez con un perfil limpio, se comprobó idioma y fondo renderizado y no se omitió ninguna auditoría.

El retrato de About se sirve ahora en WebP local con la misma relación de aspecto y transparencia, comprobadas sobre los fondos claro y oscuro. Los informes confirman que su peso baja de 1.652.715 a 121.534 bytes (92,6 %), conservando el texto alternativo, la carga diferida y el fallback. También se conserva la carga diferida de WebGL y se limita el parpadeo del cursor del Hero a cuatro segundos. El sondeo de arranque del mismo día, previo a estos cambios, dio 99 en las dos variantes móviles inglesas, una ejecución por variante. La diferencia de puntuación no permite separar el efecto de las correcciones de la variación del entorno.

**RF-8 cumplido: 24/24 ejecuciones válidas, sin descartes, y las cuatro categorías ≥95 en las ocho variantes.** El TBT simulado fue de 109–166 ms en móvil y 0 ms en escritorio. Cada cuarteto indica Rendimiento / Accesibilidad / Buenas prácticas / SEO.

| Perfil | Idioma | Tema | Ejecución 1 | Ejecución 2 | Ejecución 3 | Medianas |
|---|---|---|---|---|---|---|
| Móvil | en | Claro | 98/100/100/100 | 98/100/100/100 | 99/100/100/100 | 98/100/100/100 |
| Móvil | en | Oscuro | 99/100/100/100 | 98/100/100/100 | 99/100/100/100 | 99/100/100/100 |
| Móvil | es | Claro | 98/100/100/100 | 99/100/100/100 | 98/100/100/100 | 98/100/100/100 |
| Móvil | es | Oscuro | 99/100/100/100 | 99/100/100/100 | 98/100/100/100 | 99/100/100/100 |
| Escritorio | en | Claro | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 |
| Escritorio | en | Oscuro | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 |
| Escritorio | es | Claro | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 |
| Escritorio | es | Oscuro | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 | 100/96/100/100 |

El 96 de Accesibilidad en escritorio incluye dos avisos de axe: el contraste se muestrea durante la entrada del texto secundario del Hero y la regla de rol de presentación señala el `alt=""` del retrato. La [evidencia de contraste](wcag-matrix.md#t2-contrast-evidence) mide los bloques en su fase de lectura y con movimiento reducido; el [árbol de accesibilidad y NVDA](wcag-matrix.md#t3-perception-and-semantics-evidence) verifican el nombre localizado del retrato mediante `role="img"` y `aria-label`. El porcentaje de Lighthouse no sustituye esas comprobaciones.

## T13 — LCP de las mismas ejecuciones

**RF-9 cumplido:** las cuatro medianas son inferiores a 2.500 ms. El agregador usa las mismas tres ejecuciones móviles válidas por variante que la tabla T12, sin incorporar sondeos ni repetir navegaciones.

| Idioma | Tema | LCP 1 (ms) | LCP 2 (ms) | LCP 3 (ms) | Mediana (ms) |
|---|---|---:|---:|---:|---:|
| en | Claro | 942.889 | 971.712 | 932.688 | 942.889 |
| en | Oscuro | 933.873 | 937.946 | 937.750 | 937.750 |
| es | Claro | 947.258 | 936.829 | 908.673 | 936.829 |
| es | Oscuro | 944.817 | 947.064 | 934.059 | 944.817 |

## Artefactos

- `.tmp/lighthouse-T12/matrix.json`: versión, compilación, ajustes, observación de tema e idioma, puntuaciones y validez de cada intento.
- `.tmp/lighthouse-T12/*.lhr.json`: informes Lighthouse originales; `.tmp/test-T12-matrix.log`: registro del recorrido. Los sondeos previos quedaron separados en `.tmp/lighthouse-T12-probe/` y no cuentan.
- `.tmp/lighthouse-T12-baseline-profile/startup-profile.json`: sondeo del coste de creación de contexto del build inicial; no cuenta en la matriz.
- `.tmp/lighthouse-T12-correction/`: informes originales, `matrix.json` y copias de los tres ficheros del candidato revertido. Logs: `.tmp/test-T12-matrix-correction.log` y `.tmp/test-T12-e2e.log`.
- `.tmp/lighthouse-T12-second-profile/startup-profile.json` y `.tmp/test-T12-context-profile.log`: diagnóstico del segundo intento; no cuentan en la matriz.
- `.tmp/test-T12-second-unit.log`, `.tmp/test-T12-second-aggregation.log` y `.tmp/test-T12-second-e2e.log`: verificación del segundo candidato.
- `.tmp/lighthouse-T12-second/` y `.tmp/test-T12-matrix-second.log`: informes y registro de la repetición sin instrumentación.
- `.tmp/lighthouse-T12-{traces,traces-cpu,traces-control}/`: trazas, informes y resúmenes `trace-analysis.json` del diagnóstico. `.tmp/lighthouse-T12-traces/wait-correlation.json` contiene los solapes por hilo; `.tmp/test-T12.log` conserva la última verificación del agregador.
- `.tmp/lighthouse-T12-resume-baseline/`: sondeo del 3 de diciembre, excluido de la matriz final.
- `.tmp/lighthouse-T12-final/`: `matrix.json` y 24 informes `.lhr.json` originales, más `assessment.json` con la evaluación de T12/T13. Registro: `.tmp/test-T12-matrix-final.log`.
- `.tmp/t12-lighthouse-run.mjs`: recorrido local usado para generar los artefactos, al margen de la aplicación.
- `node --test docs/specs/12-a11y-perf-pass/lighthouse-matrix.test.mjs`: nueve pruebas de la matriz, condiciones constantes, descarte de inválidos y umbrales de categorías y LCP.
