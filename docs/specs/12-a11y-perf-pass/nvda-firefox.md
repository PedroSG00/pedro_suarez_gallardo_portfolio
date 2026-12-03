# T8 — Recorrido manual con NVDA y Firefox en Windows

## Preparación

Usar una compilación de producción del sitio (`pnpm build` y `pnpm start`), Firefox y NVDA en una sesión interactiva de Windows. Registrar fecha, revisión del sitio (y si hay cambios sin commit), versión de Windows, Firefox y NVDA, sintetizador e idioma de interfaz. Habilitar el cambio automático de idioma con un sintetizador que pueda leer inglés y castellano. Si no se puede escuchar el audio, transcribir los anuncios del visor de voz y consultar las órdenes de idioma de las secuencias de habla emitidas por NVDA; esto verifica el idioma enviado al sintetizador, no la calidad de la pronunciación. Mantener el idioma de la interfaz del lector constante si es posible para distinguirlo del idioma del contenido.

Abrir la ruta y fijar el tema de cada fila antes de iniciar el recorrido; verificar el tema visible y volver al inicio. Recorrer desde el inicio para cada fila, aunque se hayan probado los selectores en la anterior. Al cambiar de idioma o tema durante la prueba, restablecer la variante y retomar el recorrido. Repetir el paso afectado en las variantes pertinentes tras cualquier corrección.

## Lista de recorrido (repetir en las cuatro variantes)

| Paso | Acción y resultado esperado | WCAG 2.2 |
|---|---|---|
| 1 | Desde el inicio, leer título y contenido con NVDA en modo exploración. Confirmar que el contenido se pronuncia en el idioma de la ruta y examinar cualquier pasaje en otro idioma al que corresponda identificar como tal. | 2.4.2, 3.1.1, 3.1.2 |
| 2 | Leer linealmente hasta el final. Comparar el orden anunciado con el sentido visual: navegación, presentación, secciones y pie; comprobar que no se anuncia decoración como contenido y que el contenido esencial se entiende sin verla. | 1.1.1, 1.3.1, 1.3.2 |
| 3 | Explorar regiones con `D` y encabezados con `H` o la lista de elementos de NVDA (`NVDA+F7`). Confirmar que los nombres y niveles describen la estructura y permiten llegar al contenido esperado. | 1.3.1, 2.4.6 |
| 4 | Recorrer con `Tab` y `Mayús+Tab`. Probar el salto al contenido y los enlaces internos; verificar foco visible y no oculto, orden lógico, ausencia de trampas y destino reconocible al activar cada salto. Revisar también el propósito de los enlaces de contacto y externos en contexto. | 2.1.1, 2.1.2, 2.4.1, 2.4.3, 2.4.4, 2.4.7, 2.4.11 |
| 5 | Escuchar y operar los controles de tema e idioma con el teclado: confirmar nombre, rol, estado cuando corresponda y resultado. El selector de idioma debe anunciar el destino en el idioma de la página de origen; al activarlo, comprobar la ruta y el idioma hablado de la página de destino. Verificar que el mero foco no activa controles. | 2.4.6, 2.5.3, 3.1.1, 3.2.1, 4.1.2 |
| 6 | En Stack, recorrer las opciones disponibles y probar el cambio de vista y la selección sin arrastrar. Confirmar que los controles y su estado se entienden por el anuncio, que la información de la tecnología seleccionada se puede encontrar y leer y que sigue disponible en la vista plana. | 1.3.1, 2.1.1, 2.4.3, 2.5.7, 4.1.2 |

## Evidencia

**Entorno (1 de diciembre de 2026):** Windows 11 Pro 24H2 (26100.9711), Firefox estable 161.0 x64 de Mozilla, NVDA 2026.3.1 x64 portátil de NV Access, interfaz de NVDA en inglés y eSpeak NG con cambio automático de idioma. Sitio servido localmente desde la compilación de producción de `48a4c08` con cambios sin commit. Se utilizaron los atajos reales de modo exploración y de teclado en Firefox, el visor de voz y el registro de secuencias de habla de NVDA (`LangChangeCommand`); no se evaluó la pronunciación por audio.

La siguiente tabla conserva la revisión completa previa. En esa prueba se cargaba un documento nuevo al cambiar de idioma; esa propuesta se retiró porque no respetaba el contrato de navegación. La repetición con el contrato restablecido se detalla más abajo.

| Variante | Anuncios de contenido y navegación (pasos 1–4) | Controles y resultado (pasos 5–6) | Estado |
|---|---|---|---|
| `/en` · claro | `en_GB`: `Skip to content` → `main landmark`; H2 `About`, `Work`, `Stack`, `Contact`; `Email`, `LinkedIn`, `GitHub`, `CV` en contacto. | `Toggle theme` pasa de `not pressed` a `pressed`; `EN: Switch to Spanish` abre `/es` y anuncia `Saltar al contenido` con `es`. `3D view` pasa de `off` a `on`; `Select JavaScript` pasa a `pressed`; `Technology detail` sigue disponible al volver a `off`. | Revisada; T8-01 y T8-02 corregidos |
| `/en` · oscuro | `en_GB`: `Skip to content` → `main landmark`; H2 `About`, `Work`, `Stack`, `Contact`; `Email`, `LinkedIn`, `GitHub`, `CV` en contacto. | `Toggle theme` pasa de `pressed` a `not pressed`; `EN: Switch to Spanish` abre `/es` y anuncia `Saltar al contenido` con `es`. El detalle `JavaScript` se lee en 3D y al volver a la vista plana; `Eject` está disponible por teclado. | Revisada; T8-01 y T8-02 corregidos |
| `/es` · claro | `es`: `Saltar al contenido` → `main landmark`; H2 `Sobre mí`, `Trabajo`, `Stack`, `Contacto`; `Correo`, `LinkedIn`, `GitHub`, `Currículum` en contacto. | `Cambiar tema` pasa de `not pressed` a `pressed`; `ES: Cambiar a inglés` abre `/en` y anuncia `Skip to content` con `en_GB`. `Vista 3D` cambia de estado y `Seleccionar JavaScript` actualiza `Detalle de tecnología`; se vuelve a leer en la vista plana. | Revisada; T8-01 y T8-02 corregidos |
| `/es` · oscuro | `es`: `Saltar al contenido` → `main landmark`; H2 `Sobre mí`, `Trabajo`, `Stack`, `Contacto`; `Correo`, `LinkedIn`, `GitHub`, `Currículum` en contacto. | `Cambiar tema` pasa de `pressed` a `not pressed`; `ES: Cambiar a inglés` abre `/en` y anuncia `Skip to content` con `en_GB`. NVDA anuncia `Vista 3D`, `Seleccionar JavaScript` y `Expulsar`; el detalle se conserva en 2D. | Revisada; T8-01 y T8-02 corregidos |

**Comprobaciones comunes:** con Flecha abajo se recorrió el contenido de inicio a pie, incluido el retrato con alternativa y los resultados de Trabajo; con `H` y `D`, NVDA distinguió el H1, las secciones H2, los títulos de resultados y las regiones de navegación, contenido principal y pie. `Tab` y `Mayús+Tab` mostraron el foco y permitieron volver al salto; con Enter se llegó al contenido principal y a los encabezados de los enlaces internos. Los enlaces de contacto y del pie se revisaron por su nombre y contexto, sin salir a los servicios externos. La selección de Stack se hizo con `Tab` y Espacio, sin arrastrar.

**Límite observado:** con la interfaz de NVDA en inglés, su interfaz anuncia roles y estados en inglés. En castellano, NVDA también usa `en_GB` para el anuncio automático de la región viva al seleccionar una tecnología; al recorrer ese mismo detalle, emite su nombre y descripción con `es`. El aviso automático se recibe y el contenido conserva el idioma de la página al leerlo.

### Hallazgos

- **T8-01 — WCAG 1.3.1 (A), paso 2, Trabajo/Work; ambos idiomas y temas.** Al recorrer la primera entrada con Flecha abajo, NVDA anunciaba `ReactTypeScript`; en la última, `Node.jsExpressC#PHPPythonREST`. La separación visual no estaba disponible al lector. Cada grupo se representa ahora con una lista semántica. Verificado en las cuatro variantes: NVDA anuncia `list, with 2 items, React` y después `TypeScript`; en el último resultado, `list, with 6 items, Node.js`, seguido de los demás elementos por separado.
- **T8-02 — WCAG 3.1.1 (A), pasos 1 y 5, al pasar de `/en` a `/es`.** Activar el selector con Enter, volver al principio y leer el salto y la navegación. Tras el cambio, NVDA enviaba `Saltar al contenido` y `Sobre mí` a eSpeak con `en_GB`, aunque la entrada directa en `/es` anunciaba esos textos con `es`. El selector carga ahora el documento completo del idioma de destino para evitar que Firefox/NVDA mantenga el idioma anterior. Verificado en ambos temas y sentidos: `es` en `/es` y `en_GB` en `/en` inmediatamente después del cambio, sin recargar a mano. También se conservó la posición del encabezado al cambiar de `/en?audit=t8#about` a `/es?audit=t8#about` en Firefox.

**Cierre pendiente:** lint, typecheck, build y 742 pruebas unitarias pasan; la suite e2e completa terminó con 542 pases, 53 fallos y 1 omitida. La carga de un documento nuevo contradice la garantía existente de cambiar de idioma sin volver a ejecutar el arranque del tema. Las listas anidadas también hacen que varias comprobaciones de Work seleccionen las etiquetas como si fueran filas; cuatro pruebas de jerarquía agotaron el tiempo. Estos resultados no invalidan la observación manual, pero impiden marcar T8 como hecha.

### Repetición con navegación sin recarga

Se restauró el cambio de idioma dentro del mismo documento, sin tocar el layout, el tema ni el contrato e2e del arranque. Las pruebas de Work distinguen las filas con título de las etiquetas anidadas y mantienen sus comprobaciones de contraste, pintura, reflujo, movimiento y foco. NVDA volvió a anunciar `React` y `TypeScript` por separado en las cuatro variantes de la compilación de producción.

| Variante de origen | Anuncio antes del cambio (entrada directa) | Anuncio de NVDA después de activar el selector |
|---|---|---|
| `/en` · claro | `en_GB`: `Skip to content` | `en_GB`: `Saltar al contenido` |
| `/en` · oscuro | `en_GB`: `Skip to content` | `en_GB`: `Saltar al contenido` |
| `/es` · claro | `es`: `Saltar al contenido` | `es`: `Skip to content` |
| `/es` · oscuro | `es`: `Saltar al contenido` | `es`: `Skip to content` |

**Diagnóstico de T8-02.** En una página de prueba, sin recargar, `lang="es"` en un elemento no bastó si coincidía con el idioma del documento. Un `lang="es-ES"` explícito en el `body` sí hizo que NVDA anunciara el texto descendiente con `es_ES`; la variante inversa con `en-GB` produjo `en_GB`.

**Resultados antes del ajuste regional:** lint, typecheck y build pasaron; 741 unitarios y 595 e2e pasaron, sin fallos y con 1 e2e omitido. En esa compilación aún se reproducía T8-02.

### Verificación final con el idioma regional

El layout mantiene `html[lang]` en `en` o `es` y declara `en-GB` o `es-ES` en el `body`. Se verificó en el portfolio de producción, en el mismo Windows, Firefox y NVDA indicados arriba. No se recargó a mano: al activar el selector con Enter se volvió al inicio con el lector y se compararon los anuncios del destino con la entrada directa.

| Variante de origen | Anuncio del selector | Anuncio en el destino sin recargar | Resultado |
|---|---|---|---|
| `/en` · claro | `en_GB`: `EN: Switch to Spanish` | `/es`, `es_ES`: `Saltar al contenido` | Pasa |
| `/en` · oscuro | `en_GB`: `EN: Switch to Spanish` | `/es`, `es_ES`: `Saltar al contenido` | Pasa |
| `/es` · claro | `es_ES`: `ES: Cambiar a inglés` | `/en`, `en_GB`: `Skip to content` | Pasa |
| `/es` · oscuro | `es_ES`: `ES: Cambiar a inglés` | `/en`, `en_GB`: `Skip to content` | Pasa |

Se repitieron los seis pasos en las cuatro variantes: lectura hasta el pie, encabezados, regiones y enlaces, foco visible y salto al contenido, cambio de tema e idioma y selección, lectura y expulsión de JavaScript en Stack por teclado. En Work, NVDA volvió a anunciar `React` y `TypeScript` como elementos distintos. En Stack se mantiene la limitación descrita del aviso automático de NVDA; al recorrer el detalle en castellano se confirma `es_ES`. No se detectaron incumplimientos A/AA pendientes en este recorrido.

La regresión e2e específica confirma que cambian ambos atributos `lang` sin cambiar `performance.timeOrigin` ni volver a ejecutar el arranque del tema. Pasaron lint, typecheck, build, 741 pruebas unitarias y 595 e2e; 1 e2e omitida y 0 fallos.
