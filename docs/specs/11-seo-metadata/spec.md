# Spec 11 — SEO y metadatos

## Contexto y objetivo

El portfolio ofrece una portada en inglés y otra en español. Cada una debe presentarse correctamente en buscadores y vistas previas al compartirla, sin mezclar idiomas ni tratar como públicas rutas que no forman parte del sitio.

El objetivo es definir los metadatos de ambas portadas, su relación lingüística, su descubrimiento mediante sitemap y las instrucciones de rastreo, y una imagen Open Graph compartida.

El dominio canónico es `https://pedrosuarez.dev`. Las únicas páginas indexables son `/en` y `/es`.

## Usuarios

- Reclutadores que llegan desde un buscador y quieren encontrar la portada en el idioma adecuado.
- Clientes potenciales y otros visitantes que reciben un enlace compartido.
- Buscadores y plataformas de vista previa que consultan los metadatos públicos.
- La persona responsable del sitio, que quiere evitar indexar entornos no públicos o contenido SEO incompleto.

## Historias de usuario

- Como reclutador, quiero encontrar la portada en mi idioma para entender rápidamente el perfil profesional.
- Como persona que comparte el sitio, quiero que el enlace muestre un título, una descripción y una imagen representativos.
- Como buscador, quiero distinguir las versiones inglesa y española para mostrar la adecuada y evitar confundirlas.
- Como responsable del sitio, quiero que solo las páginas públicas previstas aparezcan como indexables.

## Requisitos funcionales

### RF-1 — Metadatos de la portada por idioma

**Criterios de aceptación (EARS):**

- Cuando se solicite `/en`, el sistema deberá ofrecer el título **“Pedro Suárez Gallardo — Full-stack web developer”** y la descripción **“Frontend development with React and TypeScript, backend with Node.js. Get in touch about web development roles or freelance projects.”**
- Cuando se solicite `/es`, el sistema deberá ofrecer el título **“Pedro Suárez Gallardo — Desarrollador web full-stack”** y la descripción **“Desarrollo frontend con React y TypeScript y backend con Node.js. Hablemos de puestos de desarrollo web o proyectos freelance.”**
- Cuando se solicite una portada localizada, el sistema deberá ofrecer los metadatos correspondientes al idioma de esa ruta.
- Cuando falte el contenido de un idioma, el sistema no deberá sustituirlo silenciosamente por el contenido del otro idioma.

### RF-2 — URL canónica

**Criterios de aceptación (EARS):**

- Cuando se solicite `/en`, el sistema deberá identificar `https://pedrosuarez.dev/en` como su URL canónica.
- Cuando se solicite `/es`, el sistema deberá identificar `https://pedrosuarez.dev/es` como su URL canónica.
- Cuando se declare una URL canónica para una portada localizada, esta deberá apuntar a la propia portada, usar el dominio canónico y no incluir parámetros de consulta ni fragmentos.
- Cuando se normalicen las rutas según las reglas de idioma existentes, la URL canónica deberá usar la ruta en minúsculas y sin barra final.
- El sistema no deberá cambiar el comportamiento de redirección de variantes de dominio o protocolo; esas redirecciones quedan fuera de esta spec.

### RF-3 — Alternativas lingüísticas

**Criterios de aceptación (EARS):**

- Cuando se solicite `/en` o `/es`, el sistema deberá declarar ambas portadas como alternativas lingüísticas, con las etiquetas `en` y `es` y sus URLs canónicas absolutas.
- Cuando una portada declare la otra como alternativa, la relación deberá ser recíproca.
- Cuando se solicite `/en` o `/es`, el sistema deberá declarar `https://pedrosuarez.dev/en` como alternativa `x-default`.
- Las alternativas lingüísticas se declaran en el HTML de las portadas. La cabecera HTTP `Link` no duplica esas señales.
- Cuando se solicite la raíz `/`, una ruta inexistente o una ruta con idioma no admitido, esa ruta no deberá declararse como alternativa lingüística de las portadas.

### RF-4 — Páginas indexables

**Criterios de aceptación (EARS):**

- Cuando una persona solicite `/en` o `/es` en el dominio canónico, el sistema deberá permitir que los buscadores traten la página como indexable.
- Cuando se solicite la raíz `/`, el sistema deberá conservar la negociación de idioma ya definida, pero no deberá presentarla como página indexable.
- Cuando se solicite una página desde cualquier host distinto de `https://pedrosuarez.dev`, el sistema deberá indicar que esa página no debe indexarse.
- Cuando una solicitud devuelva una página 404, el sistema deberá conservar el código de error real y comunicar que esa página no debe indexarse.
- Las rutas inexistentes, no admitidas y ajenas a las dos portadas no deberán presentarse como páginas indexables.

### RF-5 — Sitemap

**Criterios de aceptación (EARS):**

- Cuando un buscador consulte el sitemap público, el sistema deberá incluir `/en` y `/es` con sus URLs canónicas absolutas.
- El sitemap público no deberá incluir la raíz `/`, páginas 404, rutas con idiomas no admitidos, rutas de proyectos ni URLs de hosts distintos del dominio canónico.
- Cuando cambie el conjunto de portadas públicas indexables, el sitemap deberá reflejar ese conjunto.

### RF-6 — Instrucciones de rastreo

**Criterios de aceptación (EARS):**

- Cuando un buscador consulte las instrucciones de rastreo del dominio canónico, estas deberán permitir el acceso a `/en` y `/es` e indicar la ubicación del sitemap público.

### RF-7 — Vista previa Open Graph

**Criterios de aceptación (EARS):**

- Cuando se comparta `/en` o `/es`, el título y la descripción de Open Graph deberán coincidir exactamente con el título y la descripción SEO de esa portada.
- Cuando se comparta cualquiera de las dos portadas, el sistema deberá ofrecer la misma imagen Open Graph.
- La imagen compartida deberá presentar el nombre **“Pedro Suárez Gallardo”** con tipografía de gran escala, en crudo sobre negro.
- La imagen Open Graph no deberá incluir la foto de perfil.

## Requisitos no funcionales

- Los metadatos deberán estar disponibles para buscadores y plataformas de vista previa sin que la persona tenga que interactuar con la página.
- Las URLs SEO públicas deberán usar HTTPS y el dominio canónico `pedrosuarez.dev`.
- Los textos deberán conservar el contenido aprobado en inglés y español, sin introducir cifras ni afirmaciones nuevas.
- La funcionalidad SEO no deberá alterar la negociación de idioma, las rutas localizadas ni el contenido visible de las portadas.
- Un fallo de disponibilidad de la imagen Open Graph después de una publicación no deberá impedir el acceso al resto del sitio.

## Casos límite

- La raíz `/` negocia el idioma según las reglas existentes, pero no es indexable ni aparece en el sitemap o como `x-default`.
- `x-default` apunta a `/en`; el comportamiento de selección de idioma de `/` no cambia.
- Una portada localizada no tiene metadatos completos o contiene señales SEO incompatibles con su idioma: la publicación no se considera lista.
- Una URL incluye parámetros de consulta o fragmentos: estos no forman parte de la URL canónica.
- Una ruta se solicita con mayúsculas o barra final: se conservan las reglas de normalización existentes y la URL canónica usa minúsculas y no lleva barra final.
- Una ruta devuelve 404 o usa un idioma no admitido: no se incluye en sitemap ni en las alternativas lingüísticas y no se indexa.
- Una portada se sirve desde un host de preview, staging u otro host distinto del dominio canónico: no se indexa ni se incluye en el sitemap público.
- La imagen Open Graph no está disponible durante la validación de una publicación: la publicación no se considera lista.
- La imagen Open Graph deja de estar disponible temporalmente después de publicar: el sitio sigue disponible, aunque la vista previa social pueda carecer de imagen.
- `robots` o el sitemap público no están disponibles, están malformados o contienen referencias incorrectas: la publicación no se considera lista.
- Una variante `http` o `www` llega al sitio: esta spec no define su redirección; las URLs canónicas siguen apuntando a `https://pedrosuarez.dev`.

## Fuera de alcance

- SEO de rutas distintas de `/en` y `/es`, incluidos proyectos y páginas de proyectos.
- Definir el comportamiento de redirección desde variantes `http` o `www`.
- Definir el comportamiento de idioma de `/`, que ya está cubierto por las reglas de rutas existentes.
- Datos estructurados, analítica, seguimiento de posicionamiento, campañas o servicios externos de SEO.
- Cambios en el dominio, el alojamiento o el proceso de despliegue.
- Detalles de producción de la imagen que no cambien los criterios visuales acordados.

## Criterios de finalización

- `/en` y `/es` ofrecen exactamente el título y la descripción aprobados para cada idioma, sin fallback al otro idioma.
- Cada portada declara su propia URL canónica y las alternativas `en`, `es` y `x-default` acordadas; las alternativas lingüísticas son recíprocas.
- Solo `/en` y `/es` del dominio canónico son indexables. La raíz conserva su negociación de idioma, pero no es indexable.
- Las páginas de hosts no canónicos y las páginas 404 no son indexables.
- El sitemap público contiene exclusivamente las dos portadas localizadas del dominio canónico.
- Las instrucciones de rastreo permiten acceder a las portadas indexables e indican el sitemap público.
- Ambas portadas ofrecen la misma imagen Open Graph, sin foto de perfil, y los textos de vista previa coinciden con los metadatos localizados.
- Una publicación no se considera lista si faltan metadatos obligatorios, la imagen Open Graph no está disponible o las instrucciones de rastreo o el sitemap son incorrectos o inaccesibles.
- Un fallo de imagen Open Graph posterior a la publicación no impide que la web siga disponible.
- Los criterios de aceptación se verifican mediante resultados observables por buscadores y visitantes, no mediante detalles internos de presentación.

## Dudas abiertas

Ninguna.
