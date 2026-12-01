# Tasks 12 — Pasada de accesibilidad y rendimiento

Las tareas se ejecutan en orden. Cada tarea define sus comprobaciones antes de las correcciones y puede cerrarse con su propia evidencia. No se añaden dependencias ni se relajan los umbrales de cobertura.

## T1 — Preparar la matriz de auditoría WCAG

**Objetivo:** Crear el registro de criterios WCAG 2.2 A/AA aplicables a la página para las ocho combinaciones de perfil, idioma y tema. Marcar los criterios no aplicables con su justificación.

**RF que cubre:** RF-1, RF-11.

**Pruebas a escribir primero:**
- Comprobación de que el registro contiene todos los criterios WCAG 2.2 A y AA.
- Comprobación de que cada criterio tiene una entrada por variante o una justificación de no aplicabilidad.
- Comprobación de que ninguna entrada puede quedar sin estado o evidencia.

**Criterio de hecho:** La matriz contiene las ocho variantes y sirve como índice de evidencia para las tareas T2–T8. No quedan criterios aplicables sin una comprobación definida.

## T2 — Verificar y corregir el contraste

**Objetivo:** Comprobar texto, controles, foco e indicadores en estados alcanzables, usando los cálculos de contraste existentes y añadiendo cobertura solo donde falte.

**RF que cubre:** RF-1, RF-2, RF-3.

**Depende de:** T1.

**Pruebas a escribir primero:**
- Casos para texto normal (4,5:1), texto grande (3:1) y componentes o indicadores (3:1).
- Casos para ambos temas, contextos base e invertido y estados visibles de foco e interacción.
- Verificación de contraste en las variantes en que el estilo pueda cambiar por idioma, tema o perfil.

**Criterio de hecho:** Todos los pares alcanzables cumplen el umbral aplicable; no quedan excepciones locales ni pruebas de contraste duplicadas.

## T3 — Auditar contenido perceptible y relaciones semánticas

**Objetivo:** Revisar que el contenido no dependa solo del color, que las relaciones y el orden tengan sentido y que el contenido no textual tenga una alternativa adecuada.

**RF que cubre:** RF-1, RF-4.

**Depende de:** T1.

**Pruebas a escribir primero:**
- Comprobaciones por rol, nombre accesible, texto y encabezado para contenido y controles existentes.
- Comprobaciones de secuencia de lectura, relaciones entre encabezados y secciones, y alternativas de contenido no textual.
- Casos para información transmitida por color o por una característica sensorial sin alternativa.

**Criterio de hecho:** Cada criterio aplicable de percepción y semántica pasa en las ocho variantes o queda registrado como fallo con evidencia; los fallos se corrigen antes de cerrar la tarea.

## T4 — Auditar ampliación, reflow y presentación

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

**Objetivo:** Comprobar los criterios aplicables de interacción por puntero, cancelación, tamaño de objetivos y alternativas a gestos de arrastre.

**RF que cubre:** RF-1, RF-3.

**Depende de:** T1.

**Pruebas a escribir primero:**
- Comprobaciones de activación sin exigir arrastre o gestos complejos para los controles existentes.
- Casos del tamaño mínimo de objetivo de 24 × 24 píxeles CSS o de las excepciones WCAG aplicables, y de separación de objetivos en el perfil móvil.
- Comprobación de que las acciones pueden cancelarse o completarse de forma comprensible.

**Criterio de hecho:** Todas las interacciones aplicables tienen una alternativa accesible y cumplen los criterios de tamaño y operación; los criterios no aplicables quedan justificados en T1.

## T7 — Verificar comprensión, idioma y robustez semántica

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

**Objetivo:** Validar la experiencia completa con NVDA y Firefox en Windows en inglés y español, con tema claro y oscuro.

**RF que cubre:** RF-1, RF-4, RF-11.

**Depende de:** T3, T5, T6 y T7.

**Pruebas a escribir primero:**
- Preparar una lista de recorrido que incluya orden de lectura, encabezados, enlaces, controles, idioma anunciado y propósito de cada acción.
- Registrar cada hallazgo contra su criterio WCAG y variante.

**Criterio de hecho:** Se completan las cuatro combinaciones manuales y no queda ningún incumplimiento WCAG A/AA. Cualquier fallo se corrige y se vuelve a revisar.

## T9 — Aplicar movimiento reducido a todos los efectos decorativos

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

## T11 — Comprobar Safari y Firefox estables

**Objetivo:** Verificar el soporte real de movimiento por scroll en las versiones estables actuales de Safari y Firefox y comprobar el fallback aunque ambas lo soporten.

**RF que cubre:** RF-6, RF-10, RF-11.

**Depende de:** T10.

**Pruebas a escribir primero:**
- Preparar el recorrido observable por la página para ambos idiomas y temas.
- Registrar versión y resultado de soporte de cada navegador.
- Preparar la comprobación separada del fallback sin soporte.

**Criterio de hecho:** La evidencia confirma el comportamiento de las versiones estables actuales y el fallback estático. Si no se dispone de Safari real, la tarea queda pendiente y no se marca como superada.

## T12 — Medir las cuatro categorías Lighthouse

**Objetivo:** Ejecutar la matriz de ocho variantes en los perfiles estándar de móvil y escritorio, obtener tres mediciones válidas por variante y verificar las cuatro medianas.

**RF que cubre:** RF-8, RF-11.

**Depende de:** T1.

**Pruebas a escribir primero:**
- Comprobación de que hay una entrada para cada una de las ocho variantes y tres ejecuciones válidas por variante.
- Casos de aceptación para cada categoría con mediana 95, menor que 95 y una ejecución inválida excluida.
- Comprobación de versión estable y condiciones constantes en toda la matriz.

**Criterio de hecho:** Las cuatro categorías —Rendimiento, Accesibilidad, Buenas prácticas y SEO— tienen mediana de 95 o más en cada variante; la evidencia registra versión y condiciones.

## T13 — Verificar LCP en las cuatro variantes móviles

**Objetivo:** Calcular y comprobar la mediana de LCP a partir de las mismas tres ejecuciones móviles usadas en T12.

**RF que cubre:** RF-9, RF-11.

**Depende de:** T12.

**Pruebas a escribir primero:**
- Caso de mediana igual a 2,5 segundos, que pasa.
- Caso de mediana superior a 2,5 segundos, que bloquea.
- Comprobación de que se usan las tres ejecuciones válidas de cada combinación móvil, no mediciones distintas.

**Criterio de hecho:** Las cuatro variantes móviles tienen una mediana de LCP de 2,5 segundos o menos; un valor ausente o inválido deja la variante incompleta.

## T14 — Cerrar la matriz y los gates de calidad

**Objetivo:** Agregar los resultados de accesibilidad, movimiento, fallback, navegadores y rendimiento; confirmar que ningún resultado favorable compensa un fallo de otra variante.

**RF que cubre:** RF-1 a RF-11.

**Depende de:** T2–T13.

**Pruebas a escribir primero:**
- Casos del agregador con una variante ausente, criterio WCAG fallido, mediana inferior al umbral y evidencia incompleta.
- Caso positivo con todos los criterios aplicables y todas las variantes aprobadas.
- Lista de gates generales del proyecto y de la verificación end-to-end correspondiente.

**Criterio de hecho:** Todas las tareas anteriores están aprobadas; no quedan criterios WCAG A/AA fallidos, mediciones incompletas ni umbrales incumplidos; los gates de calidad aplicables están en verde.
