# Plan 12 — Pasada de accesibilidad y rendimiento

## Alcance y reglas de ejecución

- Implementar únicamente correcciones necesarias para cumplir `spec.md`; no añadir secciones, contenido nuevo ni una capa de auditoría dentro del sitio.
- Trabajar **tests primero**. Los tests describen resultados visibles y no dependen de clases de presentación ni de snapshots.
- No añadir dependencias, servicios ni carpetas nuevas en la raíz o en `src/`. Si una corrección exige tocar una capa transversal protegida por las instrucciones del proyecto, solicitar aprobación antes de implementarla.
- Mantener todo texto visible en inglés y español, con las mismas claves. Las correcciones textuales se limitan a barreras de accesibilidad existentes.
- Conservar el umbral global de cobertura del 85 % y las exclusiones existentes; no excluir código nuevo para hacer pasar la suite.
- Las funciones cubiertas en estas pruebas son de auditoría y evidencia: no se almacenan datos de visitantes ni se crea una API de producción.

## Estructura de módulos

Se reutilizan los módulos existentes. Las rutas de esta tabla describen los lugares previstos para la implementación y las pruebas; no se propone una nueva arquitectura de aplicación.

| Área | Módulos existentes / extensión prevista | Responsabilidad | RF cubiertos |
|---|---|---|---|
| Presentación y controles | `src/components/ui/`, `src/components/Navbar/`, `src/components/Footer/` | Corregir, solo si la auditoría encuentra fallos, foco, nombres accesibles, operación por teclado y estados de controles existentes. | RF-2, RF-3, RF-4, RF-5 |
| Secciones y movimiento | `src/components/sections/`, `src/components/ui/Reveal/`, `src/styles/globals.css` | Corregir semántica y asegurar contenido visible con movimiento reducido, sin soporte de movimiento por scroll o sin JavaScript. No crear un segundo mecanismo de revelado. | RF-1, RF-4, RF-5, RF-6, RF-7 |
| Contraste existente | `src/test/theme-contrast.ts`, `src/test/theme-audit.test.ts` | Reutilizar la lógica y las pruebas existentes de pares de contraste de los tokens. Extenderlas solo si la auditoría identifica estados o contextos alcanzables que no estén cubiertos. | RF-1, RF-2 |
| Pruebas de accesibilidad | Extensión de `e2e/evidence/` y de las suites de `e2e/navbar/`, `e2e/theme/` y `e2e/i18n/` | Comprobar comportamiento observable de teclado, foco, contenido y estados en la matriz acordada. | RF-1, RF-2, RF-3, RF-4, RF-5 |
| Fallback y JavaScript | Extensión de `e2e/no-js/` y `e2e/scroll-motion/` | Comprobar que el contenido permanece visible y que el movimiento decorativo desaparece en los estados de fallback. | RF-5, RF-6, RF-7 |
| Rendimiento | Proceso manual de Lighthouse sobre una compilación de producción; evidencia registrada para revisión | Ejecutar la matriz, conservar la versión utilizada y calcular medianas. No se añade un módulo ni almacenamiento de resultados al sitio. | RF-8, RF-9, RF-11 |
| Compatibilidad de navegadores | Validación manual de las versiones estables actuales de Safari y Firefox | Confirmar soporte real y verificar el fallback en un entorno donde el movimiento por scroll no esté disponible. | RF-6, RF-10, RF-11 |

No se creará un helper genérico de auditoría ni un componente UI de accesibilidad “por si acaso”. Los hallazgos se corregirán en el componente o sección que los origina, siguiendo la estructura existente.

## Modelo de datos de auditoría

El modelo es un registro de evidencia de la pasada, no un modelo de datos de la aplicación.

| Registro | Campos | Reglas |
|---|---|---|
| Variante | Perfil (`mobile` o `desktop`), idioma (`en` o `es`), tema (`light` o `dark`) | Debe representar exactamente una de las ocho combinaciones. |
| Resultado WCAG | Identificador del criterio, variante, estado (`pass`, `fail` o `not-applicable`), evidencia y motivo de no aplicabilidad | `not-applicable` requiere motivo. Un criterio aplicable sin evidencia no cuenta como aprobado. |
| Ejecución Lighthouse | Variante, versión, número de ejecución, validez, puntuaciones de las cuatro categorías y LCP cuando sea móvil | Para cada variante se requieren tres ejecuciones válidas. Las ejecuciones inválidas no entran en la mediana. |
| Resumen | Variante, medianas de cada categoría, mediana de LCP si es móvil y resultado global | El resultado solo es aprobado si se cumplen todos los umbrales y no hay fallos WCAG. |

Ejemplo **ilustrativo**, no correspondiente a una medición real:

```json
{
  "variant": {
    "profile": "mobile",
    "locale": "en",
    "theme": "light"
  },
  "wcag": [
    {
      "criterion": "2.1.1",
      "status": "pass",
      "evidence": "All controls are reachable and operable with a keyboard."
    }
  ],
  "lighthouse": {
    "version": "stable version recorded at audit time",
    "runs": [
      {
        "number": 1,
        "valid": true,
        "scores": {
          "performance": 96,
          "accessibility": 100,
          "bestPractices": 100,
          "seo": 100
        },
        "lcpMs": 2200
      },
      {
        "number": 2,
        "valid": true,
        "scores": {
          "performance": 94,
          "accessibility": 100,
          "bestPractices": 99,
          "seo": 100
        },
        "lcpMs": 2600
      },
      {
        "number": 3,
        "valid": true,
        "scores": {
          "performance": 97,
          "accessibility": 99,
          "bestPractices": 100,
          "seo": 100
        },
        "lcpMs": 2300
      }
    ],
    "medians": {
      "performance": 96,
      "accessibility": 100,
      "bestPractices": 100,
      "seo": 100,
      "lcpMs": 2300
    },
    "result": "pass"
  }
}
```

## Algoritmos clave

### Auditoría WCAG por criterio y variante

**Cubre:** RF-1, RF-2, RF-3, RF-4, RF-11.

```text
para cada una de las 8 variantes:
    para cada criterio WCAG 2.2 A/AA aplicable:
        recopilar evidencia observable
        registrar pass o fail
        si no aplica, registrar not-applicable con motivo

si falta evidencia de un criterio aplicable:
    resultado = incompleto
si existe cualquier fail:
    resultado = bloqueado
si todos los criterios aplicables pasan:
    resultado = aprobado
```

La puntuación de Lighthouse no sustituye este recorrido criterio por criterio. Las revisiones manuales con NVDA y Firefox se ejecutan en inglés y español y en tema claro y oscuro.

### Medición y agregación de rendimiento

**Cubre:** RF-8, RF-9, RF-11.

```text
fijar la versión estable de Lighthouse y las condiciones de la pasada

para cada perfil en [mobile, desktop]:
    para cada idioma en [en, es]:
        para cada tema en [light, dark]:
            recopilar 3 ejecuciones válidas de la variante
            registrar y excluir ejecuciones inválidas
            calcular la mediana de cada una de las 4 categorías

            si perfil == mobile:
                calcular también la mediana de LCP de esas mismas ejecuciones

            si alguna categoría tiene mediana < 95:
                variante = bloqueada
            si perfil == mobile y mediana de LCP > 2500 ms:
                variante = bloqueada

aprobar rendimiento solo si las 8 variantes cumplen sus criterios
```

Si no es posible obtener tres ejecuciones válidas para una variante, el resultado queda incompleto; no se sustituye por una ejecución parcial.

### Movimiento reducido y fallback

**Cubre:** RF-5, RF-6, RF-7, RF-10.

```text
si la preferencia es movimiento reducido:
    desactivar todo movimiento decorativo
    conservar contenido, controles y cambios de estado perceptibles
si JavaScript no está disponible:
    mantener todo el contenido visible
si el movimiento por scroll no está disponible:
    presentar todo el contenido de forma estática y legible

validar las versiones estables actuales de Safari y Firefox
validar por separado el caso sin soporte, aunque ambos navegadores soporten la función
```

## Contratos de interfaz

No se incorpora una interfaz pública ni un contrato de ejecución a la aplicación. Los contratos siguientes definen la entrada y salida de las actividades de auditoría y sus resultados.

| Actividad | Entradas | Salida | Errores / resultado no válido | RF |
|---|---|---|---|---|
| Auditoría de criterio WCAG | Criterio, variante, página y evidencia observada | `pass`, `fail` o `not-applicable` con evidencia | Criterio sin evidencia o `not-applicable` sin motivo: auditoría incompleta. `fail`: bloquea la finalización. | RF-1, RF-2, RF-3, RF-4, RF-11 |
| Ejecución Lighthouse | URL localizada, perfil estándar, tema, versión estable y condiciones constantes | Cuatro puntuaciones y LCP para móvil, junto con versión y validez | Falla de navegación, puntuación ausente, versión distinta o configuración diferente: ejecución inválida; no entra en la mediana. | RF-8, RF-9 |
| Compatibilidad de navegador | Versión estable actual, idioma, tema, recorrido por la página y disponibilidad del movimiento | Confirmación de movimiento correcto o contenido estático visible | Contenido oculto, ilegible o dependiente de movimiento: fallo bloqueante. Versión no registrada: evidencia incompleta. | RF-6, RF-10 |
| Agregación de resultados | Ocho variantes, evidencia WCAG, tres mediciones válidas por variante | Aprobado, bloqueado o incompleto, con fallos identificados | Variante ausente, criterio aplicable sin estado o menos de tres mediciones válidas: incompleto. Umbral incumplido o fallo WCAG: bloqueado. | RF-1, RF-8, RF-9, RF-11 |

## Decisiones técnicas justificadas

| Decisión | Justificación | Alternativa descartada |
|---|---|---|
| Reutilizar la estructura existente y corregir solo los módulos que fallen. | Respeta KISS, evita duplicación y mantiene cada responsabilidad junto a su componente o sección. | Crear una capa genérica de auditoría, un servicio o nuevos componentes globales preventivos. |
| Reutilizar la prueba existente de contraste de tokens y ampliar solo huecos demostrados por la auditoría. | Ya existe lógica pura y cobertura de pares de color de ambos temas; duplicarla aumentaría el mantenimiento. La auditoría visual seguirá comprobando los estados reales que los tokens no representen. | Crear una segunda calculadora de contraste o dar por suficiente una prueba de tokens para todos los estados renderizados. |
| Combinar revisión WCAG criterio por criterio, pruebas visibles y revisión manual con NVDA/Firefox. | WCAG requiere evidencia por criterio; ni una puntuación agregada ni una única combinación de pruebas cubren todos los requisitos. | Usar solo la puntuación de Accesibilidad de Lighthouse como prueba de conformidad. |
| Ejecutar Lighthouse en su perfil estándar de móvil/escritorio y sobre la compilación de producción, en condiciones constantes. | Reduce variación del entorno de desarrollo y corresponde a los perfiles acordados. Se registrará la versión estable vigente y se mantendrá durante la matriz. | Medir en modo desarrollo, mezclar perfiles o versiones, o aceptar una sola ejecución. |
| Usar el Lighthouse disponible en las herramientas del navegador estable, sin añadir una dependencia al repositorio. | La Constitución mantiene el stack cerrado y exige aprobación explícita para dependencias nuevas. | Añadir un paquete Lighthouse u otra herramienta externa al proyecto sin aprobación. |
| Verificar Safari y Firefox estables reales, sin tratar WebKit como equivalente a Safari. | El requisito pide evidencia de ambos navegadores reales; la suite automatizada existente usa Chromium. | Considerar que una ejecución de WebKit o Chromium prueba por sí sola el comportamiento de Safari o Firefox. |
| Mantener la evidencia en el informe de la pasada y en los artefactos de revisión; no persistirla en el sitio. | El portfolio es estático y no necesita backend, almacenamiento ni una pantalla interna de auditoría. | Añadir una base de datos, servicio externo o panel de auditoría al producto. |
| Conservar el fallback estático como comportamiento de fallo seguro. | La Constitución exige contenido visible sin JavaScript ni soporte de animaciones por scroll y da prioridad a accesibilidad sobre estética. | Añadir una animación alternativa o hacer que el contenido dependa del movimiento. |

### Riesgo de entorno

La estación de trabajo actual es Windows y no permite validar Safari de forma nativa. RF-10 requiere acceso a un entorno autorizado con la versión estable actual de Safari. Si no está disponible, RF-10 permanece incompleto; no se sustituye por una afirmación basada en otro navegador ni por un servicio externo no aprobado.

## Estrategia de tests

### 1. Tests antes de correcciones

- Traducir cada RF a una comprobación observable antes de cambiar el comportamiento.
- Reutilizar las suites actuales de contraste, movimiento, ausencia de JavaScript, idioma y tema.
- Añadir comprobaciones de accesibilidad a las suites existentes organizadas por funcionalidad; no basarlas en clases CSS, snapshots ni estructura interna.
- Mantener toda lógica pura nueva —si una carencia justifica que exista— junto a su ámbito actual y probar casos límite sin excluirla de cobertura.

**Cubre:** RF-1 a RF-11.

### 2. Matriz de navegador automatizada

- En Playwright/Chromium, cubrir las ocho combinaciones de perfil, idioma y tema pertinentes a WCAG.
- Navegar con Tab, Shift+Tab, Enter y Space por los controles existentes; verificar foco perceptible, orden comprensible y ausencia de trampas.
- Consultar por rol, nombre accesible, texto o estado visible. Para movimiento, se permite comprobar propiedades visuales computadas cuando representan directamente el comportamiento exigido.
- Con movimiento reducido, verificar que no hay revelados, desplazamientos, parpadeos ni transiciones decorativas y que los controles siguen operables.
- Con JavaScript desactivado y con movimiento no disponible, verificar que el contenido permanece visible y completo.

**Cubre:** RF-1, RF-2, RF-3, RF-5, RF-6, RF-7.

### 3. Contraste y estados visibles

- Ejecutar la prueba existente de pares de contraste para tema claro y oscuro y contextos base e invertido.
- Revisar los estados alcanzables de foco, controles, texto atenuado e interacción que no estén representados por los tokens.
- Hacer la revisión por las ocho combinaciones cuando el estado pueda variar por dispositivo, idioma o tema.
- No aceptar una excepción local si un par alcanzable no cumple su umbral.

**Cubre:** RF-1, RF-2, RF-3, RF-11.

### 4. Revisión manual con lector de pantalla

- Usar NVDA con Firefox en Windows.
- Recorrer la página completa en inglés y español, con tema claro y oscuro.
- Comprobar orden de lectura, estructura, idioma anunciado, nombres y propósito de controles y comprensión del contenido.
- Registrar cada fallo asociado al criterio WCAG correspondiente; cualquier fallo A/AA bloquea la finalización.

**Cubre:** RF-1, RF-4, RF-11.

### 5. Navegadores y fallback

- Registrar versión estable actual de Safari y Firefox y comprobar el comportamiento real del movimiento por scroll en las versiones disponibles.
- Recorrer la página en ambos idiomas y temas y comprobar que el movimiento nunca deja contenido oculto o ilegible.
- Validar por separado un entorno donde la capacidad de movimiento por scroll no exista. Esta comprobación es del fallback; no amplía el compromiso de soporte a versiones antiguas.
- Si no hay acceso a Safari estable, dejar RF-10 pendiente y no declarar el plan terminado.

**Cubre:** RF-5, RF-6, RF-7, RF-10, RF-11.

### 6. Lighthouse y LCP

- Usar la compilación de producción y los perfiles estándar de Lighthouse para móvil y escritorio.
- Fijar una sola versión estable de Lighthouse y condiciones constantes para las 24 ejecuciones válidas: ocho variantes por tres ejecuciones.
- Registrar las cuatro categorías en cada ejecución. En móvil, registrar también el LCP de esa misma ejecución.
- Calcular la mediana por categoría y variante; calcular LCP por variante móvil.
- Si un resultado no es válido, repetir esa ejecución hasta disponer de tres resultados válidos. Si la causa impide obtenerlos, la medición queda incompleta.
- Bloquear el cierre si cualquier mediana incumple RF-8 o RF-9.

**Cubre:** RF-8, RF-9, RF-11.

### 7. Gates de finalización

- Ejecutar las gates de calidad establecidas para el proyecto, sin reducir umbrales ni añadir exclusiones.
- Ejecutar la validación end-to-end correspondiente porque la pasada cubre movimiento y accesibilidad.
- Completar además la evidencia manual y de navegadores, que no queda sustituida por el resultado de CI.

**Cubre:** RF-1 a RF-11.

## Matriz de cobertura de RF

| RF | Módulos / evidencia principal |
|---|---|
| RF-1 | Auditoría WCAG criterio por criterio en ocho variantes; pruebas automatizadas y evidencia manual |
| RF-2 | Contraste existente de tokens más auditoría de estados visibles |
| RF-3 | Navegación con teclado en las variantes acordadas y evidencia de foco |
| RF-4 | Revisión manual NVDA/Firefox en ambos idiomas y temas |
| RF-5 | Pruebas con movimiento reducido y revisión de todos los efectos decorativos |
| RF-6 | Comprobación de Safari/Firefox estables y del estado sin soporte |
| RF-7 | Suite existente de JavaScript desactivado y comprobación de contenido visible |
| RF-8 | 24 ejecuciones Lighthouse válidas, medianas de cuatro categorías en ocho variantes |
| RF-9 | Mediana de LCP de las mismas tres ejecuciones en las cuatro variantes móviles |
| RF-10 | Evidencia registrada de versiones estables actuales de Safari y Firefox |
| RF-11 | Agregación de hallazgos WCAG y umbrales de rendimiento; ningún fallo se compensa con otro resultado |
