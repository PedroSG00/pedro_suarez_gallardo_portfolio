# Tasks 12 — Pasada de accesibilidad y rendimiento

Las tareas se ejecutan en orden. Cada tarea define sus comprobaciones antes de las correcciones y puede cerrarse con su propia evidencia. No se añaden dependencias ni se relajan los umbrales de cobertura.

## T1 — Preparar la matriz de auditoría WCAG

**Estado:** Hecha. [Índice de evidencia WCAG](wcag-matrix.md) validado por tests unitarios; las comprobaciones y correcciones quedan para T2–T8.

**Objetivo:** Crear el registro de criterios WCAG 2.2 A/AA aplicables a la página para las ocho combinaciones de perfil, idioma y tema. Marcar los criterios no aplicables con su justificación.

**RF que cubre:** RF-1, RF-11.

**Pruebas a escribir primero:**
- Comprobación de que el registro contiene todos los criterios WCAG 2.2 A y AA.
- Comprobación de que cada criterio tiene una entrada por variante o una justificación de no aplicabilidad.
- Comprobación de que ninguna entrada puede quedar sin estado o evidencia.

**Criterio de hecho:** La matriz contiene las ocho variantes y sirve como índice de evidencia para las tareas T2–T8. No quedan criterios aplicables sin una comprobación definida.

## T2 — Verificar y corregir el contraste

**Estado:** Hecha. [Evidencia de contraste](wcag-matrix.md#t2-contrast-evidence) en las ocho variantes; no se necesitaron cambios de producción.

**Objetivo:** Comprobar texto, controles, foco e indicadores en estados alcanzables, usando los cálculos de contraste existentes y añadiendo cobertura solo donde falte.

**RF que cubre:** RF-1, RF-2, RF-3.

**Depende de:** T1.

**Pruebas a escribir primero:**
- Casos para texto normal (4,5:1), texto grande (3:1) y componentes o indicadores (3:1).
- Casos para ambos temas, contextos base e invertido y estados visibles de foco e interacción.
- Verificación de contraste en las variantes en que el estilo pueda cambiar por idioma, tema o perfil.

**Criterio de hecho:** Todos los pares alcanzables cumplen el umbral aplicable; no quedan excepciones locales ni pruebas de contraste duplicadas.

## T3 — Auditar contenido perceptible y relaciones semánticas

**Estado:** Hecha. [Evidencia de percepción y semántica](wcag-matrix.md#t3-perception-and-semantics-evidence) en las ocho variantes de Chromium. No se necesitaron cambios de producción.

**Objetivo:** Revisar que el contenido no dependa solo del color, que las relaciones y el orden tengan sentido y que el contenido no textual tenga una alternativa adecuada.

**RF que cubre:** RF-1, RF-4.

**Depende de:** T1.

**Pruebas a escribir primero:**
- Comprobaciones por rol, nombre accesible, texto y encabezado para contenido y controles existentes.
- Comprobaciones de secuencia de lectura, relaciones entre encabezados y secciones, y alternativas de contenido no textual.
- Casos para información transmitida por color o por una característica sensorial sin alternativa.

**Criterio de hecho:** Cada criterio aplicable de percepción y semántica pasa en las ocho variantes o queda registrado como fallo con evidencia; los fallos se corrigen antes de cerrar la tarea.

## T4 — Auditar ampliación, reflow y presentación

**Estado:** Hecha. [Pruebas de presentación](../../../e2e/evidence/presentation.spec.ts) en las ocho variantes de Chromium. El nombre del Hero puede partirse cuando no cabe con texto al 200 % o con espaciado WCAG; conserva su composición de tres líneas con los ajustes predeterminados. La revisión de cierre añadió la comprobación de orientación y corrigió el parpadeo indefinido del cursor (WCAG 2.2.2): termina después de cuatro ciclos y queda visible. [Evidencia por criterio](wcag-matrix.md#t4-presentation-and-motion-evidence).

**Objetivo:** Comprobar que el contenido sigue siendo legible y operable con ampliación de texto, reflow y ajustes de espaciado, sin pérdida de contenido o función.

**RF que cubre:** RF-1, RF-2.

**Depende de:** T1.

**Pruebas a escribir primero:**
- Casos de ampliación del texto al 200 % y reflow hasta 320 píxeles CSS, donde sean aplicables.
- Comprobaciones de espaciado de texto y contenido que aparece en hover o foco.
- Verificación de ausencia de solapamientos, recortes y desplazamiento bidimensional no justificado.
- Comprobación de los estados claro y oscuro en inglés y español.

**Criterio de hecho:** No se pierde ni se solapa contenido o funcionalidad en las condiciones aplicables; los incumplimientos se corrigen y se repiten sus pruebas.

## T5 — Verificar navegación por teclado y foco

**Estado:** Hecha. [Pruebas de teclado y foco](../../../e2e/evidence/keyboard.spec.ts) en las ocho variantes de Chromium, con cuatro comprobaciones adicionales a 320 px. En Stack, el botón de selección enfocado no queda oculto por el inspector fijo; al expulsar una tecnología por teclado, el foco permanece en el inspector y se puede volver al botón de la lista.

**Objetivo:** Asegurar que todos los enlaces y controles existentes se pueden alcanzar y activar con teclado, en un orden comprensible y sin trampas.

**RF que cubre:** RF-1, RF-3.

**Depende de:** T1.

**Pruebas a escribir primero:**
- Recorrido completo con `Tab` y `Shift+Tab`.
- Activación de controles con las teclas correspondientes.
- Verificación visible del foco, orden de navegación, enlaces de salto y foco no oculto por movimiento o por la navegación fija.
- Repetición en los estados de idioma y tema acordados.

**Criterio de hecho:** Todo control operable se alcanza y activa; el foco permanece visible, no queda atrapado ni se oculta y el orden es comprensible.

## T6 — Verificar interacción por puntero y tamaño de objetivos

**Estado:** Hecha. [Evidencia de puntero y objetivos](./wcag-matrix.md#t6-pointer-evidence) en las ocho variantes de Chromium. El nombre accesible del selector comienza con el código EN/ES visible. Stack cancela al soltar fuera del casillero y conserva la selección directa; las 25 tecnologías tienen un objetivo HTML equivalente verificado.

**Objetivo:** Comprobar los criterios aplicables de interacción por puntero, cancelación, tamaño de objetivos y alternativas a gestos de arrastre.

**RF que cubre:** RF-1, RF-3.

**Depende de:** T1.

**Pruebas a escribir primero:**
- Comprobaciones de activación sin exigir arrastre o gestos complejos para los controles existentes.
- Casos del tamaño mínimo de objetivo de 24 × 24 píxeles CSS o de las excepciones WCAG aplicables, y de separación de objetivos en el perfil móvil.
- Comprobación de que las acciones pueden cancelarse o completarse de forma comprensible.

**Criterio de hecho:** Todas las interacciones aplicables tienen una alternativa accesible y cumplen los criterios de tamaño y operación; los criterios no aplicables quedan justificados en T1.

## T7 — Verificar comprensión, idioma y robustez semántica

**Estado:** Hecha. [Evidencia de idioma y semántica](semantica-t7.md) en las ocho variantes de Chromium. El selector mantiene el código EN/ES visible y anuncia el destino en el idioma de la página. Los criterios sin aplicación quedan justificados.

**Objetivo:** Revisar los criterios aplicables de idioma, navegación coherente, etiquetas, nombres, roles, valores y mensajes de estado.

**RF que cubre:** RF-1, RF-4.

**Depende de:** T1.

**Pruebas a escribir primero:**
- Comprobaciones de idioma de página y fragmentos de idioma cuando correspondan.
- Casos de nombre y propósito comprensibles para enlaces y controles, y de estructura semántica consistente.
- Comprobación de estados que deban comunicarse sin depender solo de un cambio visual.
- Registro justificado de criterios sobre formularios, autenticación, temporización u otros mecanismos que no existan en la página.

**Criterio de hecho:** Los criterios aplicables pasan en las ocho variantes y las comprobaciones sin aplicación tienen justificación; no quedan etiquetas o estados ambiguos.

## T8 — Completar la revisión manual con lector de pantalla

**Estado:** Hecha. [Revisión real con NVDA y Firefox](nvda-firefox.md#verificación-final-con-el-idioma-regional) completada en los dos idiomas y temas. Se corrigieron los dos hallazgos de nivel A sin cambiar el contrato de navegación y la suite completa está en verde.

**Objetivo:** Validar la experiencia completa con NVDA y Firefox en Windows en inglés y español, con tema claro y oscuro.

**RF que cubre:** RF-1, RF-4, RF-11.

**Depende de:** T3, T5, T6 y T7.

**Pruebas a escribir primero:**
- Preparar una lista de recorrido que incluya orden de lectura, encabezados, enlaces, controles, idioma anunciado y propósito de cada acción.
- Registrar cada hallazgo contra su criterio WCAG y variante.

**Criterio de hecho:** Se completan las cuatro combinaciones manuales y no queda ningún incumplimiento WCAG A/AA. Cualquier fallo se corrige y se vuelve a revisar.

## T9 — Aplicar movimiento reducido a todos los efectos decorativos

**Estado:** Hecha. [Pruebas de movimiento reducido](../../../e2e/evidence/keyboard.spec.ts) en las ocho variantes de Chromium: contenido sin recorte ni desplazamiento animado y estados visibles en menú móvil, tema, idioma, navegación y Stack. La suite focalizada también verifica el cursor del Hero, la iluminación de About, los revelados, el scroll y la proyección 2D/3D. No se necesitaron cambios de producción.

**Objetivo:** Desactivar el movimiento decorativo con la preferencia reducida, sin ocultar información ni impedir cambios de estado funcionales.

**RF que cubre:** RF-1, RF-5.

**Depende de:** T1.

**Pruebas a escribir primero:**
- Casos con preferencia de movimiento reducido para los revelados, desplazamientos, parpadeos y transiciones decorativas existentes.
- Verificación de que controles y contenido siguen operables y que el cambio de estado continúa siendo perceptible sin animación.
- Repetición en ambos idiomas y temas.

**Criterio de hecho:** No queda movimiento decorativo con la preferencia activada; el contenido y las funciones siguen disponibles y las pruebas pasan.

## T10 — Asegurar el fallback sin movimiento y sin JavaScript

**Objetivo:** Mantener la página completa, estática y legible cuando no hay soporte de movimiento por scroll o JavaScript.

**RF que cubre:** RF-1, RF-6, RF-7.

**Depende de:** T1.

**Pruebas a escribir primero:**
- Ampliar las comprobaciones existentes de ausencia de JavaScript para confirmar que todo el contenido sigue visible.
- Comprobar el resultado observable en un entorno donde el movimiento por scroll no esté disponible.
- Cubrir la coincidencia de movimiento reducido, ausencia de JavaScript y ausencia de soporte.

**Criterio de hecho:** En cada condición de fallback, el contenido permanece visible, completo, legible y en orden comprensible; las pruebas no dependen de clases de presentación.

**Estado:** Hecha. [Pruebas sobre la página real](../../../e2e/no-js/page-fallback.spec.ts) en ocho variantes por condición: Chromium sin JavaScript y Firefox de Playwright con las líneas de tiempo desactivadas, tanto con JavaScript como sin JavaScript y con movimiento reducido. El Hero queda estático sin JavaScript y Stack conserva la lista plana sin soporte de movimiento por scroll. Para repetir los casos de Firefox, ejecuta la suite con `TEST_SCROLL_FALLBACK_FIREFOX=1` y Firefox de Playwright instalado.

## T11 — Comprobar Firefox estable y el fallback

**Objetivo:** Verificar el movimiento por scroll en Firefox estable real y comprobar por separado el fallback aunque Firefox lo soporte.

**RF que cubre:** RF-6, RF-10, RF-11.

**Depende de:** T10.

**Pruebas a escribir primero:**
- Preparar el recorrido observable por la página para ambos idiomas y temas.
- Registrar versión y resultado de soporte de Firefox estable real.
- Preparar la comprobación separada del fallback sin soporte.

**Criterio de hecho:** La evidencia confirma el comportamiento de Firefox estable real en ambos idiomas y temas y, por separado, que el fallback mantiene el contenido estático, visible y legible sin soporte.

**Estado:** Hecha. [Firefox 161.0 con ventana y WebGL 2](navegadores-estables.md#validación-final-en-firefox-1610-con-ventana-y-webgl-2): 12 de 12 casos superados, cuatro de ellos con el soporte desactivado. Safari no forma parte de esta pasada y no se verificó. La [regresión e2e](navegadores-estables.md#suite-e2e-completa) no deja casos fallidos tras la verificación en serie y la corrección de las aserciones de Stack sin JavaScript.

## T12 — Medir las cuatro categorías Lighthouse

**Estado:** Hecha. Las 24 mediciones válidas de Lighthouse 13.6.0 en este equipo cumplen RF-8; cada mediana es ≥95 en las ocho variantes.

**Evidencia:** [Matriz de aceptación Lighthouse](lighthouse-evidence.md#t12--matriz-de-aceptación-en-el-mismo-equipo).

**Objetivo:** Ejecutar la matriz de ocho variantes en los perfiles estándar de móvil y escritorio, obtener tres mediciones válidas por variante y verificar las cuatro medianas.

**RF que cubre:** RF-8, RF-11.

**Depende de:** T1.

**Pruebas a escribir primero:**
- Comprobación de que hay una entrada para cada una de las ocho variantes y tres ejecuciones válidas por variante.
- Casos de aceptación para cada categoría con mediana 95, menor que 95 y una ejecución inválida excluida.
- Comprobación de versión estable y condiciones constantes en toda la matriz.

**Criterio de hecho:** Las cuatro categorías —Rendimiento, Accesibilidad, Buenas prácticas y SEO— tienen mediana de 95 o más en cada variante; la evidencia registra versión y condiciones.

## T13 — Verificar LCP en las cuatro variantes móviles

**Estado:** Hecha. Las [medianas LCP de las 12 ejecuciones móviles de T12](lighthouse-evidence.md#t13--lcp-de-las-mismas-ejecuciones) van de 937 a 945 ms, por debajo de 2.500 ms. El agregador rechaza muestras inválidas y comprueba el límite exacto.

**Objetivo:** Calcular y comprobar la mediana de LCP a partir de las mismas tres ejecuciones móviles usadas en T12.

**RF que cubre:** RF-9, RF-11.

**Depende de:** T12.

**Pruebas a escribir primero:**
- Caso de mediana igual a 2,5 segundos, que pasa.
- Caso de mediana superior a 2,5 segundos, que bloquea.
- Comprobación de que se usan las tres ejecuciones válidas de cada combinación móvil, no mediciones distintas.

**Criterio de hecho:** Las cuatro variantes móviles tienen una mediana de LCP de 2,5 segundos o menos; un valor ausente o inválido deja la variante incompleta.

## T14 — Cerrar la matriz y los gates de calidad

**Estado:** Hecha. T1–T14 cerradas. `pnpm lint`, `pnpm typecheck`, `pnpm test` (746 pruebas; cobertura global ≥85 % en las cuatro métricas), `pnpm build` y `pnpm test:e2e` (645 aprobadas, 0 fallos, 1 caso exclusivo de WebKit fuera de alcance) pasan en este equipo. También pasan las nueve pruebas del agregador de Lighthouse y LCP. [Registro E2E](navegadores-estables.md#suite-e2e-completa).

**Evidencia consolidada:**

- **Accesibilidad:** [WCAG 2.2 A/AA por criterio](wcag-matrix.md), con 320 resultados enlazados en las ocho variantes y exclusiones justificadas; [NVDA y Firefox](nvda-firefox.md#verificación-final-con-el-idioma-regional) en los dos idiomas y temas.
- **Movimiento y fallback:** [Firefox estable 161.0](navegadores-estables.md#validación-final-en-firefox-1610-con-ventana-y-webgl-2), 12/12 en la compilación final, con movimiento normal, reducido y sin soporte; [fallback sin JavaScript](../../../e2e/no-js/page-fallback.spec.ts).
- **Rendimiento:** [24 ejecuciones válidas de Lighthouse](lighthouse-evidence.md#t12--matriz-de-aceptación-en-el-mismo-equipo) y [LCP de esas mismas muestras](lighthouse-evidence.md#t13--lcp-de-las-mismas-ejecuciones); todas las variantes pasan los dos umbrales.

**Objetivo:** Agregar los resultados de accesibilidad, movimiento, fallback, navegadores y rendimiento; confirmar que ningún resultado favorable compensa un fallo de otra variante.

**RF que cubre:** RF-1 a RF-11.

**Depende de:** T2–T13.

**Pruebas a escribir primero:**
- Casos del agregador con una variante ausente, criterio WCAG fallido, mediana inferior al umbral y evidencia incompleta.
- Caso positivo con todos los criterios aplicables y todas las variantes aprobadas.
- Lista de gates generales del proyecto y de la verificación end-to-end correspondiente.

**Criterio de hecho:** Todas las tareas anteriores están aprobadas; no quedan criterios WCAG A/AA fallidos, mediciones incompletas ni umbrales incumplidos; los gates de calidad aplicables están en verde.
