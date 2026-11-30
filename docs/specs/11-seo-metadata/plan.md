# Plan — 11 SEO y metadatos

Este plan traduce `docs/specs/11-seo-metadata/spec.md` en módulos, datos, algoritmos, contratos, decisiones y pruebas. Cubre RF-1 a RF-7 sin alterar la negociación de idioma ni añadir dependencias o servicios externos.

La ubicación sigue la Constitución: `docs/specs/`. No se crea ninguna carpeta nueva en la raíz ni en `src/`; las pruebas de navegador se organizan bajo el `e2e/` existente.

## 1. Estructura de módulos

| Módulo | Responsabilidad | RF |
|---|---|---|
| `messages/en.json` y `messages/es.json` | Añadir el título y la descripción SEO aprobados dentro de la misma sección y con las mismas claves en ambos idiomas. | RF-1, RF-7 |
| `src/content/site.ts` | Mantener el origen canónico `https://pedrosuarez.dev` como dato compartido del sitio. | RF-2, RF-3, RF-5, RF-6, RF-7 |
| `src/lib/seo.ts` y `src/lib/seo.test.ts` | Centralizar la construcción de URLs SEO y la política pura de indexabilidad por origen y ruta. No contiene textos traducidos. | RF-2, RF-3, RF-4, RF-5 |
| `src/app/[locale]/page.tsx` | Generar metadatos de la portada a partir del locale de la ruta y de sus mensajes; incluir canonical, alternativas lingüísticas y Open Graph. | RF-1, RF-2, RF-3, RF-7 |
| `src/app/[locale]/layout.tsx` | Conservar el shell y la generación de parámetros de locale. Trasladar a la página la metadata actual del Hero para que no se herede en rutas 404. | RF-1, RF-4 |
| `src/proxy.ts` | Conservar el flujo de rutas existente y aplicar `X-Robots-Tag: noindex` a peticiones desde un origen no canónico o a rutas que no sean las dos portadas. Añadirlo a las respuestas 404 que el proxy construye directamente. | RF-4 |
| `src/app/[locale]/[...slug]/page.tsx` y `src/app/[locale]/not-found.tsx` | Mantener las rutas inexistentes como 404 reales. `notFound()` de Next.js añade `noindex`; se comprueba que no hereden la metadata de la portada. | RF-4 |
| `src/app/sitemap.ts` | Publicar exclusivamente las dos URLs canónicas de las portadas. | RF-3, RF-5 |
| `src/app/robots.ts` | Permitir el rastreo de las páginas públicas e indicar la URL absoluta del sitemap canónico. | RF-6 |
| `src/app/opengraph-image.tsx` | Generar una imagen Open Graph compartida desde el diseño aprobado. | RF-7 |
| `e2e/seo/seo-metadata.spec.ts` y `e2e/seo/seo-endpoints.spec.ts` | Verificar el HTML SEO visible para crawlers y las respuestas públicas de sitemap, robots, imagen y errores. | RF-1–RF-7 |

**Notas de estructura:**

- La metadata se genera en la página de inicio localizada, no en su layout compartido. Así, la página 404 no hereda canonical, título ni datos Open Graph de `/en` o `/es`.
- Las rutas de sitemap, robots e imagen se agregan dentro de `src/app/`, que ya existe y es la ubicación de las convenciones de metadata de Next.js.
- `src/lib/seo.ts` aloja solo lógica pura que se comparte entre la página, el sitemap y el proxy. Su test compañero cubre las ramas medidas por Vitest.
- No se añade una carpeta de componentes ni una dependencia.

## 2. Modelo de datos

### 2.1 Datos compartidos

| Campo | Valor o regla |
|---|---|
| Origen canónico | `https://pedrosuarez.dev` |
| Locales admitidos | `en`, `es` |
| Rutas canónicas | `/en`, `/es` |
| Alternativa `x-default` | `https://pedrosuarez.dev/en` |
| Imagen Open Graph | Una sola imagen compartida por las dos portadas |
| Política de indexación | Solo `/en` y `/es` en el origen canónico son indexables |

### 2.2 Mensajes localizados

| Locale | Ruta | Título | Descripción |
|---|---|---|---|
| `en` | `/en` | Pedro Suárez Gallardo — Full-stack developer | I build real-time, data-heavy web products with React, TypeScript and Node.js. Portfolio and contact. |
| `es` | `/es` | Pedro Suárez Gallardo — Desarrollador full-stack | Construyo productos web en tiempo real y con muchos datos con React, TypeScript y Node.js. Portfolio y contacto. |

Los mensajes viven en los catálogos existentes. La validación de paridad ya comprueba que ambos contienen las mismas claves; la prueba SEO comprueba además los valores exactos. No hay fallback entre idiomas. **RF:** RF-1, RF-7.

### 2.3 Ejemplo de metadata resuelta para `/es`

| Dato de salida | Ejemplo |
|---|---|
| `title` y `description` | Los textos españoles de la tabla anterior |
| `metadataBase` | `https://pedrosuarez.dev` |
| Canonical | `https://pedrosuarez.dev/es` |
| Alternativas | `en` → `https://pedrosuarez.dev/en`; `es` → `https://pedrosuarez.dev/es`; `x-default` → `https://pedrosuarez.dev/en` |
| Open Graph | Título y descripción iguales a los de la portada española; URL canónica de `/es`; imagen compartida |
| Indexabilidad | Indexable solo si el origen de la petición coincide exactamente con el origen canónico |

**RF:** RF-1, RF-2, RF-3, RF-4, RF-7.

### 2.4 Política de URLs y rastreo

- El sitemap contiene dos entradas: `https://pedrosuarez.dev/en` y `https://pedrosuarez.dev/es`. No contiene `/`, 404, proyectos ni hosts alternativos. **RF:** RF-5.
- Las instrucciones de rastreo del origen canónico permiten acceder a las páginas y declaran `https://pedrosuarez.dev/sitemap.xml`. No se bloquean con `Disallow` las rutas que deben exponer una señal `noindex`. **RF:** RF-4, RF-6.
- Una petición desde otro origen, una ruta distinta de las dos portadas o una respuesta 404 no es indexable. **RF:** RF-4.

## 3. Algoritmos clave (pseudocódigo)

### 3.1 Resolver metadata localizada

```text
ALGORITMO resolverMetadata(locale)
  SI locale no pertenece a {en, es}
    devolver 404

  mensajes = cargar mensajes SEO del locale solicitado
  SI falta título o descripción
    fallar validación de build; no usar el otro idioma

  canonical = ORIGEN_CANONICO + ruta(locale)
  alternativas = {
    en: ORIGEN_CANONICO + "/en",
    es: ORIGEN_CANONICO + "/es",
    x-default: ORIGEN_CANONICO + "/en"
  }

  devolver título, descripción, canonical,
    alternativas y Open Graph localizado con imagen compartida
```

La selección depende del locale explícito de la ruta. No depende de cookies, `Accept-Language` ni del host de la petición. **RF:** RF-1, RF-2, RF-3, RF-7.

### 3.2 Determinar la indexabilidad

```text
ALGORITMO decidirIndexabilidad(origen, ruta)
  SI el origen no se puede interpretar
    devolver NOINDEX

  rutaNormalizada = normalizar con la regla de rutas existente

  SI origen != ORIGEN_CANONICO
    devolver NOINDEX

  SI rutaNormalizada no es "/en" ni "/es"
    devolver NOINDEX

  devolver INDEXABLE
```

La decisión se expresa como `X-Robots-Tag: noindex` en respuestas que no son indexables; no cambia el status, el cuerpo ni las redirecciones existentes. Las 404 que llegan a `notFound()` también reciben el `noindex` automático de Next.js. **RF:** RF-4.

### 3.3 Construir el sitemap

```text
ALGORITMO construirSitemap()
  devolver una entrada para "/en" y otra para "/es"
  convertir ambas a URLs absolutas con ORIGEN_CANONICO
  no añadir la raíz, rutas de error, proyectos ni otros hosts
```

La misma fuente de origen y rutas se usa para evitar divergencias con los canonicals y `hreflang`. **RF:** RF-2, RF-3, RF-5.

## 4. Contratos de interfaz

### 4.1 Metadata de la página localizada

**Interfaz:** función de generación de metadata de la página de inicio localizada.

- **Entrada:** `params.locale`, resuelto desde la ruta; catálogo de mensajes del locale.
- **Salida:** título y descripción exactos; canonical absoluto; alternativas `en`, `es` y `x-default`; título, descripción y URL Open Graph; referencia a la imagen compartida.
- **Errores:** locale no admitido → 404; traducción SEO ausente → falla de validación/build, nunca fallback silencioso.
- **RF:** RF-1, RF-2, RF-3, RF-7.

### 4.2 Construcción de URLs SEO

**Interfaz:** funciones puras en `src/lib/seo.ts`.

- **Entrada:** locale admitido; y, para la política de indexación, origen y pathname de la petición.
- **Salida:** canonical y mapa de alternativas absolutas; decisión `indexable` o `noindex`.
- **Errores:** locale no admitido se rechaza; origen inválido se trata como no canónico (`noindex`).
- **RF:** RF-2, RF-3, RF-4, RF-5.

### 4.3 Política aplicada por el proxy existente

- **Entrada:** petición entrante, su origen y su ruta normalizada.
- **Salida:** respuesta de enrutamiento existente, con `X-Robots-Tag: noindex` cuando el origen o la ruta no son indexables.
- **Errores:** la política SEO no sustituye ni oculta errores de enrutamiento; se conservan el status 404, el cuerpo localizado y las cookies existentes.
- **Casos especiales:** el proxy responde directamente algunas 404 de locale no admitido o doble prefijo; esas respuestas también reciben `noindex`. Las 404 de rutas localizadas usan `notFound()` y conservan el `noindex` de Next.js.
- **RF:** RF-4.

### 4.4 Sitemap

- **Interfaz:** respuesta pública sin parámetros de entrada.
- **Salida:** sitemap XML válido con exactamente las dos URLs canónicas localizadas.
- **Errores:** un origen canónico inválido o una salida distinta de las dos entradas esperadas hace fallar la validación de publicación.
- **RF:** RF-5.

### 4.5 Instrucciones de rastreo

- **Interfaz:** respuesta pública sin parámetros de entrada.
- **Salida:** reglas que no bloquean `/en` ni `/es` e incluyen la URL absoluta del sitemap canónico.
- **Errores:** recurso ausente, malformado o con una referencia incorrecta hace fallar la validación de publicación.
- **RF:** RF-6.

### 4.6 Imagen Open Graph

- **Interfaz:** generador compartido sin datos de entrada por locale.
- **Salida:** respuesta de imagen PNG, 1200 × 630, con texto alternativo descriptivo. La imagen muestra el nombre en gran escala, crudo sobre negro, sin foto de perfil.
- **Errores:** fallo de generación durante el build o respuesta no válida en la comprobación previa → publicación no lista; una indisponibilidad temporal posterior no interrumpe las páginas.
- **RF:** RF-7.

## 5. Decisiones técnicas justificadas

| Decisión | Justificación | Alternativa descartada | RF |
|---|---|---|---|
| Generar metadata de la portada desde la página localizada con la Metadata API de Next.js y el locale de `params`. | Es una función de servidor compatible con metadata localizada y permite mantener los metadatos de la portada fuera de la metadata heredada por las 404. No requiere datos de petición y puede prerenderizarse por locale. | Mantener toda la metadata en el layout compartido: una ruta 404 podría heredar canonical y Open Graph de la home. Añadir etiquetas desde el cliente: los metadatos no estarían garantizados en el HTML inicial. | RF-1, RF-2, RF-3, RF-7 |
| Guardar el origen canónico en los datos existentes de `SITE` y usarlo como única base de URLs absolutas. | Canonical, alternativas, sitemap, robots e imagen deben apuntar al mismo host, sin duplicar constantes. | Derivar el canonical del host de la petición: convertiría previews y alias en URLs canónicas. | RF-2, RF-3, RF-5, RF-6, RF-7 |
| Guardar títulos y descripciones en los catálogos EN/ES y leerlos desde la generación de metadata. | Respeta la paridad y la regla de i18n de la Constitución; el locale de ruta selecciona el idioma y la validación existente detecta claves faltantes. | Mantener copias en una tabla de código separada: duplica contenido y puede dejar mensajes y previews desincronizados. | RF-1, RF-7 |
| Centralizar construcción de URLs y política pura en `src/lib/seo.ts`. | Layout, sitemap y proxy comparten las mismas reglas; la lógica admite pruebas de tabla y no requiere una capa general. | Repetir concatenación y comparación de origen en cada módulo: aumenta el riesgo de URLs inconsistentes. | RF-2, RF-3, RF-4, RF-5 |
| Aplicar `noindex` por petición desde el `src/proxy.ts` existente mediante una cabecera de respuesta. | La generación estática no conoce el host que servirá cada página; el proxy ya procesa las rutas y puede modificar cabeceras. Se mantiene la metadata canónica estática sin consultar cabeceras durante su generación. | Hacer la metadata dependiente del host en tiempo de renderizado: introduciría datos de petición en la generación de metadata y pondría en riesgo el renderizado estático. Depender solo de reglas de una plataforma: no cubriría todos los hosts alternativos sin conocer el proveedor. | RF-4 |
| No bloquear en robots las páginas que llevan `noindex`; usar `noindex` para controlar indexación. | El buscador debe poder rastrear la página y leer la señal de noindex. `robots` controla el rastreo, no sustituye la regla de indexación. | `Disallow` global para hosts no canónicos o 404: puede impedir que el crawler lea `noindex` y no cumple el contrato de indexación de forma fiable. | RF-4, RF-6 |
| Usar las convenciones tipadas de metadata de Next.js para sitemap y robots. | Generan los formatos esperados desde datos estáticos y no requieren servicios ni dependencias adicionales. | Construir XML y texto manualmente: más posibilidades de formato incorrecto y duplicación de URLs. | RF-5, RF-6 |
| Generar la imagen con `next/og` e `ImageResponse`, durante el build, en PNG de 1200 × 630. Usar la familia monoespaciada aprobada mediante un recurso local, sin descarga en tiempo de petición. | Es una capacidad incluida en el stack, admite dimensiones, tipo y texto alternativo, y convierte el diseño en un recurso comprobable antes de publicar. | Añadir un generador externo o una dependencia: incumple minimalismo y requiere aprobación; mantener una imagen rasterizada manualmente: puede divergir del diseño que debe representar. | RF-7 |
| Usar el `noindex` automático de `notFound()` para 404 de rutas de aplicación y añadir la cabecera en 404 que el proxy produce directamente. | Next.js documenta que `notFound()` añade `meta robots noindex`; las respuestas construidas directamente por el proxy no pasan por ese mecanismo. | Suponer que todas las 404 reciben la misma metadata sin verificar su origen: dejaría sin cubrir las respuestas directas del proxy. | RF-4 |
| No declarar `index, follow` explícitamente en la portada canónica; dejarla indexable por defecto y emitir `noindex` solo cuando corresponda. | Evita señales contradictorias entre metadata indexable y la cabecera `X-Robots-Tag: noindex` usada en hosts alternativos. | Emitir `index` en el HTML y `noindex` en la cabecera de una misma respuesta: crea instrucciones opuestas. | RF-4 |
| Mantener `x-default` en `/en` y no cambiar el redirect de `/`. | `/` ya negocia idioma según la spec 02; `/en` es el destino predeterminado indexable fijado en la spec 11. | Apuntar `x-default` a `/`: no coincide con la decisión de que solo `/en` y `/es` sean indexables. | RF-3, RF-4 |

## 6. Estrategia de tests

### 6.1 Principios

- Escribir las pruebas de aceptación antes de la implementación.
- Verificar resultados observables por crawlers: contenido del HTML inicial, cabeceras, status, sitemap, instrucciones de rastreo e imagen.
- No usar snapshots, clases de Tailwind ni tests destinados únicamente a elevar cobertura.
- Mantener el umbral global de cobertura del 85 %; probar todas las ramas de la lógica pura nueva en `src/lib/seo.test.ts`.
- Las rutas de `src/app/` y el proxy se cubren por pruebas de integración/e2e conforme a las exclusiones de cobertura vigentes.
- No añadir dependencias ni contactar buscadores o servicios externos desde los tests.

### 6.2 Tests de unidad

| Área | Casos comprobados | RF |
|---|---|---|
| Construcción de canonical y alternativas | `en` y `es` generan URLs absolutas bajo el origen canónico; `x-default` apunta al locale predeterminado; query y fragmento no alteran canonical. La lista de URLs canónicas refleja el conjunto de locales que recibe. | RF-2, RF-3, RF-5 |
| Política de indexación | El origen exacto con `/en` o `/es` es indexable; `http`, `www`, otros hosts, `/`, rutas de error y locales desconocidos resultan `noindex`. | RF-4 |
| Error de origen | Origen vacío o no interpretable falla de forma cerrada a `noindex`, sin producir una URL alternativa. | RF-2, RF-4 |
| Datos localizados | Los mensajes contienen los textos aprobados y la paridad EN/ES no permite que falte una clave SEO. La metadata rechaza un título o descripción ausente en el locale solicitado incluso si el otro idioma tiene ambos valores. | RF-1, RF-7 |

### 6.3 Tests e2e de navegador y respuestas

| Flujo | Qué se verifica | RF |
|---|---|---|
| Metadata de `/en` y `/es` | Título y descripción exactos en el HTML inicial, sin ejecutar JavaScript; canonical absoluto, dos alternates recíprocos y `x-default` en `/en`. | RF-1, RF-2, RF-3 |
| Query y fragmento | La canonical de cada portada sigue apuntando a la ruta limpia y no incorpora parámetros ni fragmentos. | RF-2 |
| Vista previa social | Cada locale ofrece título y descripción Open Graph idénticos a sus metadatos SEO; ambas páginas referencian la misma imagen. | RF-7 |
| Sitemap | La respuesta es válida y contiene exactamente las dos URLs canónicas; no incluye raíz, errores, proyectos ni hosts alternativos. | RF-5 |
| Robots | La respuesta es válida, no bloquea `/en` ni `/es` e incluye la URL canónica del sitemap. | RF-6 |
| Imagen Open Graph | La respuesta del recurso es satisfactoria, `image/png`, 1200 × 630 y con texto alternativo; la composición se revisa visualmente sin snapshots. | RF-7 |
| Hosts alternativos | Una petición local o con host alternativo recibe `X-Robots-Tag: noindex`; la matriz unitaria verifica el caso exacto del origen canónico. | RF-4 |
| Rutas de error | `/en/unknown`, un locale no admitido y un doble prefijo mantienen 404 real y una señal `noindex`. | RF-4 |

### 6.4 Gates de publicación

- El build falla si no puede generar la imagen Open Graph o resolver los mensajes requeridos.
- Las pruebas e2e sobre el build de producción comprueban que robots, sitemap e imagen responden correctamente y contienen los datos previstos.
- La publicación no se considera lista si cualquiera de esos recursos falta, tiene un formato inválido o no apunta al origen canónico.
- Una caída temporal posterior de la imagen no bloquea el contenido del sitio; la comprobación previa sí debe haberla encontrado accesible.

## 7. Trazabilidad RF → plan

| RF | Módulos principales | Algoritmos/contratos | Tests |
|---|---|---|---|
| RF-1 | Catálogos EN/ES y metadata de página localizada | 3.1, 4.1 | 6.2 y 6.3 |
| RF-2 | Origen de `SITE`, helper SEO y metadata localizada | 3.1, 3.3, 4.1, 4.2 | 6.2 y 6.3 |
| RF-3 | Helper de URLs, metadata localizada y sitemap | 3.1, 3.3, 4.1, 4.2 | 6.2 y 6.3 |
| RF-4 | Política SEO, proxy y errores localizados | 3.2, 4.2, 4.3 | 6.2 y 6.3 |
| RF-5 | Origen compartido y sitemap | 3.3, 4.4 | 6.3 y 6.4 |
| RF-6 | Instrucciones de rastreo | 4.5 | 6.3 y 6.4 |
| RF-7 | Catálogos, metadata localizada e imagen compartida | 3.1, 4.1, 4.6 | 6.2, 6.3 y 6.4 |

## 8. Riesgo resuelto: prerenderizado de las portadas

La salida inicial de build clasificaba `/[locale]` como renderizado dinámico porque la configuración de `next-intl` podía leer el locale de la petición. En T1 se ajustó la resolución para priorizar el locale explícito de la ruta. El build final prerenderiza `/en` y `/es` como HTML estático; `e2e/seo/seo-prerender.spec.ts` confirma que ambas portadas muestran su idioma con JavaScript desactivado y que `/` conserva la negociación existente.
