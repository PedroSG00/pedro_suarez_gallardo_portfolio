# Spec 12 — Pasada de accesibilidad y rendimiento

## Contexto y objetivo

La página principal existe en inglés y español, con tema claro y oscuro, movimiento asociado al scroll y contenido que debe seguir disponible aunque el navegador no admita ese movimiento.

Esta pasada tiene dos objetivos:

- Corregir las barreras de accesibilidad de la página y alcanzar WCAG 2.2 nivel AA, sin presentarlo como una certificación formal.
- Confirmar un rendimiento alto y un fallback completo en las versiones estables actuales de Safari y Firefox.

La revisión cubre la página existente. No amplía el portfolio ni convierte la accesibilidad o el rendimiento en motivos para ocultar o retirar contenido.

## Usuarios

- Visitantes que navegan exclusivamente con teclado.
- Visitantes que usan lectores de pantalla.
- Visitantes que prefieren reducir el movimiento.
- Visitantes con baja visión o que necesitan contraste suficiente.
- Visitantes desde móvil o escritorio, en inglés o español y con tema claro u oscuro.

## Historias de usuario

- Como persona que usa teclado, quiero recorrer y activar todos los controles, para usar la página sin depender del ratón.
- Como persona que usa lector de pantalla, quiero comprender la estructura, el contenido y el propósito de los controles, para navegar con confianza.
- Como persona que prefiere reducir el movimiento, quiero que los efectos decorativos desaparezcan sin perder contenido ni funcionalidad.
- Como visitante en Safari o Firefox, quiero acceder a toda la página aunque el movimiento de scroll no esté disponible.
- Como visitante, quiero que la página cargue con rapidez en móvil y escritorio.

## Requisitos funcionales

### RF-1 — Conformidad de accesibilidad

**Criterios de aceptación (EARS):**

- Cuando se evalúe cualquiera de las combinaciones de dispositivo, idioma y tema, el sistema deberá cumplir todos los criterios WCAG 2.2 aplicables de nivel A y AA.
- Cuando se compruebe la conformidad, cada criterio aplicable deberá revisarse de forma individual; una puntuación agregada no sustituirá esa revisión.
- Cuando un criterio no sea aplicable a una combinación concreta, la auditoría deberá registrar esa no aplicabilidad.

### RF-2 — Contraste

**Criterios de aceptación (EARS):**

- Cuando se muestre texto normal en cualquiera de las combinaciones, deberá alcanzar una relación de contraste mínima de 4,5:1.
- Cuando se muestre texto grande, deberá alcanzar una relación de contraste mínima de 3:1.
- Cuando un componente visual o indicador de estado sea necesario para reconocer una interfaz o su estado, deberá alcanzar una relación de contraste mínima de 3:1 respecto a los colores adyacentes.
- Cuando cambien el tema, el idioma o el estado de interacción, los umbrales de contraste deberán seguir cumpliéndose.

### RF-3 — Uso con teclado

**Criterios de aceptación (EARS):**

- Cuando una persona use la página exclusivamente con teclado, el sistema deberá permitirle llegar a todos los controles y enlaces operables y activarlos.
- Mientras un control tenga el foco, el sistema deberá mostrar un indicador de foco perceptible y con contraste suficiente.
- Cuando una persona avance o retroceda por los controles, el foco deberá seguir un orden comprensible y no quedar atrapado.

### RF-4 — Lectores de pantalla

**Criterios de aceptación (EARS):**

- Cuando se recorra la página con NVDA y Firefox en Windows, el sistema deberá comunicar el contenido, la estructura y el propósito de los enlaces y controles en un orden comprensible.
- Cuando se use inglés o español, el lector deberá recibir el contenido en el idioma seleccionado.
- Cuando se cambie entre tema claro y oscuro, el contenido, los nombres accesibles y el orden de lectura deberán seguir disponibles y ser comprensibles.
- La revisión manual deberá cubrir ambas versiones lingüísticas y ambos temas.

### RF-5 — Movimiento reducido

**Criterios de aceptación (EARS):**

- Cuando esté activa la preferencia de movimiento reducido, el sistema deberá desactivar todos los efectos decorativos de movimiento, incluidos revelados, desplazamientos, parpadeos y transiciones decorativas.
- Cuando un cambio de estado sea necesario para usar un control, el cambio deberá seguir siendo perceptible sin animación.
- Cuando se active el movimiento reducido, todo el contenido deberá seguir visible, comprensible y operable.

### RF-6 — Fallback del movimiento de scroll

**Criterios de aceptación (EARS):**

- Si el movimiento asociado al scroll no está disponible o no se ejecuta correctamente, el sistema deberá mostrar todo el contenido de forma estática, visible y legible.
- Si una parte del contenido queda oculta, ilegible o inaccesible por depender del movimiento, el fallback deberá dejar la página en un estado completo y comprensible.
- Cuando se compruebe el fallback, deberá validarse también el caso en que el movimiento no esté disponible, aunque las versiones estables actuales de Safari o Firefox sí lo admitan.

### RF-7 — Contenido sin JavaScript

**Criterios de aceptación (EARS):**

- Si JavaScript no se ejecuta, el sistema deberá mantener visible y legible todo el contenido de la página.
- Si JavaScript no se ejecuta y tampoco está disponible el movimiento asociado al scroll, el contenido deberá seguir completo, estático y en un orden comprensible.

### RF-8 — Rendimiento Lighthouse

**Criterios de aceptación (EARS):**

- Cuando se mida cada combinación de dispositivo —perfil estándar de móvil o de escritorio—, idioma —inglés o español— y tema —claro u oscuro—, cada una de las cuatro categorías de Lighthouse deberá obtener una mediana de al menos 95 puntos.
- Las cuatro categorías cubiertas serán Rendimiento, Accesibilidad, Buenas prácticas y SEO.
- Para cada una de las ocho combinaciones se deberán obtener tres mediciones válidas y usar su mediana.
- Las mediciones de toda la matriz deberán usar la versión estable de Lighthouse vigente al ejecutar la pasada y mantenerla constante durante las mediciones.
- Las ocho combinaciones deberán medirse con los mismos perfiles y condiciones.
- Si una ejecución no produce una medición válida, no contará entre las tres mediciones requeridas.

### RF-9 — LCP en móvil

**Criterios de aceptación (EARS):**

- Cuando se mida el LCP de cualquiera de las cuatro combinaciones móviles de idioma y tema, la mediana deberá ser de 2,5 segundos o menos.
- El LCP deberá proceder de las mismas tres ejecuciones móviles de Lighthouse usadas para la categoría Rendimiento de esa combinación.
- Si una ejecución móvil no produce un LCP válido, no contará entre las tres mediciones requeridas.

### RF-10 — Versiones de Safari y Firefox

**Criterios de aceptación (EARS):**

- Cuando se compruebe la compatibilidad, se usarán las versiones estables de Safari y Firefox vigentes al ejecutar la pasada.
- Si alguna de esas versiones no admite o no ejecuta correctamente el movimiento asociado al scroll, todo el contenido deberá seguir visible y legible.
- Cuando ambas versiones estables admitan el movimiento, la comprobación del fallback sin soporte deberá realizarse igualmente.

### RF-11 — Hallazgos y finalización

**Criterios de aceptación (EARS):**

- Si se detecta un incumplimiento de cualquier criterio WCAG 2.2 aplicable de nivel A o AA, la pasada no deberá considerarse superada hasta corregirlo y repetir la comprobación.
- Si la mediana de una categoría Lighthouse queda por debajo de 95 en una combinación, la pasada no deberá considerarse superada.
- Si la mediana de LCP supera 2,5 segundos en una combinación móvil, la pasada no deberá considerarse superada.
- Si una comprobación falla, su resultado no deberá considerarse aprobado por el hecho de que otros criterios o combinaciones sí pasen.

## Requisitos no funcionales

- La accesibilidad, el rendimiento y la preferencia de movimiento reducido tienen prioridad sobre los efectos visuales.
- La conformidad WCAG se evalúa por criterio y en las ocho combinaciones de dispositivo, idioma y tema.
- La validación manual de lector de pantalla se realiza con NVDA y Firefox en Windows, en ambas versiones lingüísticas y ambos temas.
- Las mediciones de rendimiento usan los perfiles estándar de Lighthouse para móvil y escritorio, tres mediciones válidas por combinación y la mediana como resultado.
- La versión estable de Lighthouse se mantiene constante durante toda la pasada.
- No se exige una certificación externa formal ni se afirma que esta pasada la proporcione.

## Casos límite

- El movimiento reducido y la falta de soporte del movimiento de scroll pueden coincidir: el contenido debe quedar visible y estático.
- Las versiones estables actuales de Safari y Firefox pueden admitir el movimiento; aun así debe comprobarse por separado el comportamiento sin soporte.
- Una medición Lighthouse inválida no cuenta entre las tres mediciones válidas necesarias.
- Una medición individual puede quedar por debajo del umbral mientras la mediana cumple; el resultado de aceptación es la mediana de las tres mediciones válidas.
- Una puntuación Lighthouse suficiente no compensa un incumplimiento WCAG A o AA.
- Un resultado favorable en una combinación no compensa un resultado insuficiente en otra.
- Si una combinación móvil incumple el LCP, las demás combinaciones móviles no compensan el incumplimiento.
- El cambio de idioma o tema no deberá hacer desaparecer contenido ni impedir comprender el idioma, el foco o el estado actual.

## Fuera de alcance

- Añadir funcionalidades, secciones o contenido editorial nuevo.
- Construir la sección de proyectos o sus rutas, que siguen aparcadas.
- Hacer un rediseño general; solo se permiten correcciones necesarias para resolver barreras de accesibilidad o rendimiento.
- Reescribir contenido editorial, salvo ajustes puntuales imprescindibles para corregir una barrera de accesibilidad existente.
- Sustituir el fallback estático por una animación alternativa.
- Certificación externa formal de conformidad.
- Medición del LCP con datos de uso real; el criterio de esta spec usa las mediciones Lighthouse acordadas.
- Revisión manual con combinaciones adicionales de lector de pantalla y navegador distintas de NVDA y Firefox en Windows.
- Soporte de versiones antiguas de Safari y Firefox anteriores a las estables vigentes al ejecutar la pasada.

## Criterios de finalización

- Cada criterio WCAG 2.2 aplicable de nivel A y AA se ha revisado y cumple en las ocho combinaciones de dispositivo, idioma y tema.
- La revisión de lector de pantalla con NVDA y Firefox en Windows se ha completado para inglés y español, en tema claro y oscuro, sin incumplimientos WCAG A o AA.
- La navegación por teclado, el foco visible, el contraste y la comprensión del contenido cumplen los criterios aplicables.
- Con movimiento reducido, los efectos decorativos están desactivados y todo el contenido y las funciones siguen disponibles.
- Se han comprobado las versiones estables actuales de Safari y Firefox y, aparte, el fallback sin soporte del movimiento.
- Las cuatro categorías de Lighthouse alcanzan una mediana de 95 o más en cada una de las ocho combinaciones.
- El LCP alcanza una mediana de 2,5 segundos o menos en cada una de las cuatro combinaciones móviles, usando las mismas ejecuciones que Lighthouse.
- No queda ningún incumplimiento aplicable WCAG A o AA ni ningún umbral de rendimiento incumplido.
- Se superan los gates de calidad del proyecto aplicables y la verificación end-to-end correspondiente a movimiento y accesibilidad.

## Dudas abiertas

Ninguna.
