# T7 — Evidencia de comprensión, idioma y semántica

Ámbito: home de producción en Chromium, en móvil y escritorio, `en` y `es`, y tema claro y oscuro. Los resultados del navegador no sustituyen la revisión con lector de pantalla.

## Comprobaciones de navegador

| WCAG 2.2 | Comprobación |
|---|---|
| 2.4.2 | Título descriptivo de la home en el idioma de la ruta, verificado en las ocho variantes. |
| 1.3.1, 1.3.2, 2.4.6 | Un encabezado principal, regiones identificadas y encabezados de sección localizados en orden. |
| 2.4.1, 2.4.4 | Enlace de salto, enlaces de navegación con destino asociado al encabezado y enlaces de contacto identificables en sección y pie. |
| 2.5.3, 3.3.2, 4.1.2 | Nombre de los controles; etiquetas visibles incluidas en los nombres cuando corresponde; valor del tema, filtro y carta expuesto sin depender del estilo. |
| 3.1.1, 3.1.2 | Idioma del documento y nombre accesible del selector en el idioma de la página. Los nombres propios, marcas, siglas y términos técnicos de Stack no requieren otro idioma por sí mismos. |
| 4.1.3 | El estado del filtro y el detalle actualizado de Stack se exponen como mensaje de estado o región viva sin desplazar el foco al mensaje. |

Suite: `e2e/evidence/semantics.spec.ts`.

Resultado inicial: en cada una de las ocho variantes pasaron las pruebas de estructura e idioma del documento, navegación y destinos, y estados. Falló únicamente la aserción del nombre del selector de idioma; al activarlo sí cambió el `lang` (24 pruebas pasaron, 8 fallaron).

Resultado tras la corrección: 32 de 32 pruebas de semántica aprobadas en las ocho variantes. Junto con las suites de teclado y puntero, pasan 108 pruebas dirigidas de Chromium. La suite e2e completa termina con 595 aprobadas, 0 fallos y 1 omitida. Las 741 pruebas unitarias, lint, typecheck y build pasan.

Como comprobación adicional del menú móvil en `/es`, el árbol de accesibilidad de Chromium expuso `Abrir menú` con `expanded=false` y, al activarlo con Enter, `Cerrar menú` con `expanded=true`.

### Corrección: 3.1.2

Antes de la corrección, el selector anunciaba `EN: Switch to Español` en `/en` y `ES: Cambiar a English` en `/es`. El nombre se exponía como una sola cadena en el idioma del documento, sin indicar el cambio de idioma del autónimo de destino.

Los catálogos ahora localizan el destino en el idioma de la página: `EN: Switch to Spanish` y `ES: Cambiar a inglés`. Se conserva al inicio el código visible `EN` o `ES` y se sigue identificando el destino. El caso de Playwright comprueba también que la activación cambia el idioma del documento.

Como comprobación puntual de renderizado estático, Chromium con JavaScript deshabilitado encontró ambos nombres localizados y sus destinos `/es` y `/en`, respectivamente.

## Criterios sin aplicación

Los motivos siguientes son comunes a las ocho variantes. No se declaran como aprobados criterios que requieren otra clase de prueba.

| WCAG 2.2 | Motivo |
|---|---|
| 1.3.5 | No se solicitan datos de la persona mediante campos; los filtros del catálogo no recogen información personal. |
| 2.2.1 | No hay un tiempo límite para leer, usar los controles ni seguir enlaces. La animación decorativa no es un plazo de interacción. |
| 2.4.5, 3.2.3 | No hay un conjunto de páginas de contenido navegable dentro de cada idioma: la navegación lleva a secciones de una sola página. De todos modos se comprueba que la navegación mantiene el orden y el propósito en ambos idiomas y perfiles. |
| 3.2.4 | No hay páginas del mismo conjunto por idioma en que identificar componentes repetidos; los destinos repetidos dentro de la home se comparan como comprobación adicional. |
| 3.2.6 | No hay mecanismos de ayuda para completar tareas en el sitio que se repitan entre páginas; las vías de contacto son para propuestas profesionales. |
| 3.3.1, 3.3.3 | No hay entradas abiertas ni errores de validación que identificar o corregir. Los filtros y la selección se comprueban como controles etiquetados. |
| 3.3.4, 3.3.7 | No hay transacciones, compromisos legales, gestión de datos enviados ni procesos de varios pasos que pidan introducir datos repetidos. |
| 3.3.8 | No hay inicio de sesión ni autenticación. |
