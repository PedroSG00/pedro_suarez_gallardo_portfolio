# Tasks — 11 SEO y metadatos

Implementación ordenada de `docs/specs/11-seo-metadata/spec.md`, siguiendo `plan.md`. En cada tarea, escribir primero las pruebas indicadas y comprobar que fallan por el comportamiento pendiente antes de implementar. Cada tarea tiene una verificación propia; no se añaden dependencias ni se cambia el comportamiento de rutas fuera de la spec.

La ubicación es `docs/specs/`, como prescribe la Constitución. `e2e/seo/` es una subcarpeta de la carpeta de pruebas existente, no una carpeta nueva en la raíz ni en `src/`.

## T1 — Confirmar el prerenderizado de las portadas

- **Estado:** hecha. El build prerenderiza `/en` y `/es` como HTML estático; ambas portadas pasan la prueba sin JavaScript.
- **Objetivo:** resolver el riesgo de base señalado en `plan.md`: confirmar que `/en` y `/es` se generan estáticamente antes de añadir metadata SEO dependiente de los locales.
- **RF:** precondición técnica para RF-1–RF-7; no añade un requisito funcional.
- **Tests a escribir primero:** prueba e2e de ambas portadas con JavaScript desactivado que confirme que el HTML inicial contiene la portada y el idioma correctos. Comprobar también la salida de `pnpm build` para confirmar que las rutas localizadas se prerenderizan, no se sirven dinámicamente bajo demanda.
- **Criterio de hecho:** `/en` y `/es` se prerenderizan y la prueba sin JavaScript pasa. Si el build sigue clasificándolas como dinámicas, identificar y resolver la causa antes de continuar; si requiere cambios fuera del alcance, dejarlo como bloqueo explícito y pedir decisión, sin dar la tarea por terminada.

## T2 — Añadir los textos SEO a ambos catálogos

- **Estado:** hecha.
- **Objetivo:** añadir el título y la descripción aprobados para `en` y `es` a `messages/en.json` y `messages/es.json`, bajo las mismas claves y sin fallback entre idiomas.
- **RF:** RF-1, RF-7.
- **Tests a escribir primero:** extender `src/i18n/messages.test.ts` para verificar paridad de las claves SEO y los cuatro textos exactos aprobados en la spec.
- **Criterio de hecho:** los dos catálogos tienen las mismas claves SEO, contienen los valores literales de RF-1 y un idioma no sustituye al otro; pasan las pruebas de mensajes.
- **Dependencia:** ninguna.

## T3 — Centralizar el origen y las URLs SEO

- **Objetivo:** añadir el origen canónico a los datos existentes de `SITE` y centralizar en `src/lib/seo.ts` la construcción de URLs canónicas y alternativas lingüísticas.
- **RF:** RF-2, RF-3.
- **Tests a escribir primero:** crear `src/lib/seo.test.ts` con casos para ambos locales, URLs absolutas bajo `https://pedrosuarez.dev`, canonical de la propia portada, alternativas recíprocas `en`/`es`, `x-default` en `/en`, y rechazo de locale no admitido. Comprobar que la salida no incorpora query, fragmento, mayúsculas ni barra final.
- **Criterio de hecho:** las funciones producen los destinos acordados usando una única fuente de origen; pasan los casos válidos y límite sin duplicar reglas en los consumidores.
- **Dependencia:** ninguna.
- **Estado:** hecha.

## T4 — Publicar metadata localizada en `/en` y `/es`

- **Objetivo:** generar desde la página localizada título, descripción, canonical, `hreflang` y datos Open Graph textuales; retirar del layout compartido la metadata de portada para que no se herede en errores.
- **RF:** RF-1, RF-2, RF-3, RF-7.
- **Tests a escribir primero:** en `e2e/seo/seo-metadata.spec.ts`, verificar sobre el HTML inicial de ambas rutas —sin depender de JavaScript— los textos exactos, canonical absoluto, alternativas `en` y `es`, `x-default` y correspondencia recíproca. Verificar también que Open Graph usa los textos SEO del locale y que query/fragmento no alteran el canonical.
- **Criterio de hecho:** cada portada ofrece en su HTML los metadatos completos de su idioma, las alternativas coinciden con T3 y ninguna ruta 404 hereda metadata de portada. La generación sigue siendo estática.
- **Dependencias:** T1, T2 y T3.
- **Estado:** hecha.

## T5 — Aplicar la política `noindex` y conservar las 404

- **Objetivo:** centralizar la decisión de indexabilidad y aplicarla desde `src/proxy.ts` sin modificar la negociación de `/`, el contenido ni los status existentes. Cubrir hosts no canónicos, rutas ajenas a `/en` y `/es`, y respuestas 404 directas del proxy; conservar el `noindex` de `notFound()` para las 404 de aplicación.
- **RF:** RF-4.
- **Tests a escribir primero:** completar `src/lib/seo.test.ts` con tabla de casos para origen canónico exacto, `http`, `www`, otros hosts, raíz, rutas desconocidas, locale no admitido y origen inválido. En `e2e/seo/seo-metadata.spec.ts` o `seo-endpoints.spec.ts`, verificar la señal observable `noindex` en hosts no canónicos, raíz y errores; comprobar que las 404 mantienen su status real y que la negociación de idioma de `/` no cambia.
- **Criterio de hecho:** únicamente las portadas del origen canónico son indexables; los demás casos exponen `noindex`; ninguna respuesta 404 se transforma en éxito y el comportamiento previo de redirección/localización se conserva.
- **Dependencias:** T1 y T3.
- **Estado:** hecha. La matriz unitaria y las peticiones locales al build de producción verifican la política para ambos orígenes, la negociación de `/` y las 404. `/en` y `/es` siguen prerenderizadas.

## T6 — Publicar el sitemap de las portadas

- **Objetivo:** implementar `src/app/sitemap.ts` con el conjunto de URLs canónicas procedente de la fuente compartida.
- **RF:** RF-5.
- **Tests a escribir primero:** en `e2e/seo/seo-endpoints.spec.ts`, consultar el sitemap de producción, verificar status y formato XML, y comprobar que contiene exactamente `/en` y `/es` en el dominio canónico, sin raíz, errores, proyectos ni otros hosts.
- **Criterio de hecho:** `/sitemap.xml` está disponible y enumera exactamente las dos portadas acordadas, con URLs absolutas canónicas.
- **Dependencia:** T3.
- **Estado:** hecha. El build genera `/sitemap.xml` de forma estática y la prueba e2e de producción verifica HTTP 200 y XML con exactamente las portadas canónicas `/en` y `/es`.

## T7 — Publicar las instrucciones de rastreo

- **Objetivo:** implementar `src/app/robots.ts` para permitir el rastreo de las portadas indexables e indicar la ubicación canónica del sitemap, sin bloquear páginas que deban exponer `noindex`.
- **RF:** RF-4, RF-6.
- **Tests a escribir primero:** en `e2e/seo/seo-endpoints.spec.ts`, consultar robots y comprobar status, formato, ausencia de reglas que bloqueen `/en` o `/es` y referencia exacta a `https://pedrosuarez.dev/sitemap.xml`.
- **Criterio de hecho:** el recurso es accesible y sus instrucciones permiten rastrear las dos portadas e indican el sitemap correcto; no contradicen la política de `noindex`.
- **Dependencia:** T5 y T6.
- **Estado:** hecha. El build genera `/robots.txt` de forma estática; la prueba e2e comprueba HTTP 200, texto plano, rastreo sin bloqueos y la referencia al sitemap canónico.

## T8 — Generar y verificar la imagen Open Graph compartida

- **Objetivo:** generar la imagen compartida desde `src/app/opengraph-image.tsx` con `next/og`, sin servicios externos ni recursos remotos en tiempo de generación.
- **RF:** RF-7.
- **Tests a escribir primero:** en `e2e/seo/seo-metadata.spec.ts` y `seo-endpoints.spec.ts`, verificar que ambas portadas referencian la misma imagen y que el recurso responde correctamente como PNG de 1200 × 630, con texto alternativo descriptivo.
- **Criterio de hecho:** el recurso generado presenta “Pedro Suárez Gallardo” en gran escala, crudo sobre negro, sin foto de perfil; la metadata lo ofrece en ambos idiomas y la verificación previa a publicar detecta su ausencia o formato inválido. La imagen es independiente de los textos de cada idioma.
- **Dependencias:** T1 y T4.
- **Estado:** hecha. El build prerenderiza la imagen PNG de 1200 × 630; las pruebas SEO comprueban la URL canónica compartida, el texto alternativo y la imagen decodificable. Composición verificada visualmente.

## T9 — Verificar la aceptación SEO integrada y el gate de publicación

- **Objetivo:** comprobar en conjunto los requisitos de la spec y asegurar que una falla temporal de la imagen después de publicar no impide servir las páginas.
- **RF:** RF-1–RF-7.
- **Tests a escribir primero:** completar las pruebas e2e en `e2e/seo/` para comprobar en el build de producción la consistencia entre metadata, canonical, alternativas, sitemap, robots, política de indexación e imagen. Añadir un caso que simule la indisponibilidad de la imagen después de publicar y confirme que `/en` y `/es` siguen respondiendo. No contactar buscadores ni servicios externos.
- **Criterio de hecho:** todos los criterios de finalización de la spec quedan cubiertos por resultados observables; una publicación no se considera lista si faltan metadatos o cualquiera de los recursos SEO es inaccesible, inválido o apunta a un host incorrecto. Pasan, en el orden de la Constitución, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` y `pnpm test:e2e`.
- **Dependencias:** T1–T8.
- **Estado:** hecha. El gate comprueba en el build de producción que los metadatos, canonicals, alternativas, política de indexación, sitemap, robots e imagen compartida son coherentes. Con un HTTP 503 simulado solo para la imagen, `/en` y `/es` siguen respondiendo HTTP 200 y mostrando su contenido sin JavaScript. La verificación adicional demuestra que falta de título/descripción en el locale solicitado falla sin usar el otro idioma y que el conjunto de URLs del sitemap refleja el conjunto de locales recibido. Pasan lint, typecheck, 734 tests unitarios, build y 439 e2e (29 SEO); se omite una prueba exclusiva de WebKit en la suite Chromium.
