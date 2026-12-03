# T11 — Recorrido en Firefox estable y verificación del fallback

## Pruebas de aceptación

1. Abrir la compilación de producción en Firefox estable real. Anotar versión completa, sistema operativo, fecha y resultado de `CSS.supports("animation-timeline: view()")`. Usar una ventana de escritorio y dejar desactivada la preferencia de movimiento reducido para el primer recorrido.
2. Recorrer `/en` y `/es`, primero en tema claro y luego oscuro, seleccionados con el control del sitio o mediante la preferencia del sistema en un perfil limpio. Desde el Hero, bajar por About, Work y Stack hasta Contact y Footer. Comprobar que el contenido de cada sección se puede leer al detener el scroll. En Stack, si WebGL está disponible, probar el cambio a 3D y abrir la lista de tecnologías; volver a cerrar la lista antes de continuar. Al llegar al final, comprobar que el contacto, sus enlaces y el pie permanecen visibles.
3. Si hay soporte, comprobar en estilos computados que al menos un bloque de revelado de About, Work y Stack tiene opacidad menor de 1 al entrar por abajo, 1 centrado y menor de 1 al salir por arriba. En el Hero, comparar texto relleno/contorneado y desplazamiento cerca de 350 px, una vez acabada la entrada. En Contact, comprobar opacidad 1 al final. Repetir con movimiento reducido y comprobar que el contenido permanece visible sin esos efectos.
4. Verificar el fallback aparte, aunque Firefox soporte la propiedad: desactivar el soporte del motor (no solo el movimiento reducido ni los estilos de la página), comprobar que `CSS.supports` devuelve `false` y repetir la matriz. Los bloques deben permanecer a opacidad 1 al entrar, centrarse y salir; el Hero debe quedar estático, Stack debe mostrar la lista y Contact debe seguir visible al final. Esta prueba no añade soporte oficial a navegadores antiguos.

Para obtener las tres muestras en la consola sin modificar la página, cambia `id` a `about`, `work` o `stack`. Cambia `index` para comprobar los distintos bloques de cada sección (algunos solo tienen animación de entrada):

```js
(async (id, index) => {
  const section = document.getElementById(id);
  const block = section.querySelectorAll("[data-reveal-content]")[index];
  const boundary = block.closest("[data-reveal-root]");
  const rect = boundary.getBoundingClientRect();
  const top = rect.top + scrollY;
  const samples = [];
  for (const y of [
    top - innerHeight * 0.92,
    top + (rect.height - innerHeight) / 2,
    top + rect.height - innerHeight * 0.08,
  ]) {
    scrollTo({ top: y, behavior: "instant" });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    let opacity = 1;
    for (let node = block; node; node = node.parentElement) {
      opacity *= Number(getComputedStyle(node).opacity);
    }
    samples.push(opacity);
  }
  console.log(id, index, block.textContent.trim().slice(0, 40), samples);
})("about", 0); // entrada, centro y salida
```

## Entorno — 1 de diciembre de 2026

- **Firefox real:** Windows 11 Pro, Firefox **161.0** (build `20261118180411`), el mismo binario estable de T8, vigente según el [catálogo oficial de Mozilla](https://product-details.mozilla.org/1.0/firefox_versions.json). Ejecución mediante el WebDriver BiDi incorporado, en modo headless, viewport CSS 1280 × 779, contra `next start` tras `pnpm build`. Se usaron perfiles limpios y se comprobó el fondo computado para distinguir ambos temas.
- **Safari:** fuera del alcance de esta pasada por decisión del propietario. No se verificó: la estación es Windows y no hay acceso autorizado a un Mac. No se ejecutó WebKit ni se usaron servicios remotos de pruebas.

Para repetir el caso sin soporte en Firefox, usar un perfil desechable y establecer `layout.css.scroll-driven-animations.enabled` en `false` en `about:config`. Mantener el movimiento reducido desactivado y JavaScript activado para aislar esa condición. Confirmar `false` en `CSS.supports("animation-timeline: view()")` y `CSS.supports("animation-range: cover")` antes de medir. Para la prueba de movimiento reducido, mantener el soporte del motor habilitado y activar la preferencia del sistema o `ui.prefersReducedMotion = 1` en un perfil de prueba.

## Diagnóstico antes de corregir Stack

| Condición | `/en` claro | `/en` oscuro | `/es` claro | `/es` oscuro |
|---|---|---|---|---|
| Soporte activo, movimiento normal | Hallazgo en Stack | Hallazgo en Stack | Hallazgo en Stack | Hallazgo en Stack |
| Soporte activo, movimiento reducido | Pasa | Pasa | Pasa | Pasa |
| Soporte desactivado, movimiento normal | Pasa | Pasa | Pasa | Pasa |

- **Movimiento normal:** ambas consultas de soporte dieron `true`. Se midió desplazamiento del Hero y opacidad de entrada/centro/salida en About (`0,278 → 1 → 0,191`, bloque de retrato) y en Work (`0,770 → 1 → 0,246`, primera fila). El encabezado y la lista plana de Stack estaban visibles en el recorrido, pero ningún bloque medido confirmó juntos entrada, centro y salida: el primer grupo dio `1 → 1 → 1`, y los restantes no llegaron a opacidad 1 en las muestras. Es un hallazgo reproducible en la lista de este entorno; no demuestra un fallo de la vista 3D ni identifica su causa. Contact se mantuvo a opacidad 1 al final, con sus cuatro enlaces y el Footer visibles.
- **Movimiento reducido:** soporte `true` y preferencia reducida activa; Hero estático, bloques medidos a opacidad 1 y Contact/Footer visibles.
- **Fallback independiente:** ambas consultas de soporte dieron `false`, con JavaScript y sin movimiento reducido. Hero estático, bloques medidos a opacidad 1, lista plana con tecnologías visible y Contact/Footer visibles.
- **Artefacto local:** `.tmp/a11y-firefox-native-T11.log` contiene las trazas por idioma/tema. Resultado: 8 pasan, 4 no confirman la garantía de movimiento de Stack. No se modificó el código del sitio para forzar el resultado.
- **Regresión:** lint, typecheck y build pasan; 742 pruebas unitarias pasan (`.tmp/test-T11.log`). Pasan las 24 pruebas focalizadas de la página real (`.tmp/a11y-e2e-T11.log`): 8 sin JavaScript en Chromium y 16 con la capacidad desactivada en Firefox de Playwright. Estas últimas son independientes de la matriz de Firefox estable.

Con Firefox 161.0 en ventana visible (1440 × 915 CSS), WebGL 2 disponible y escena lista con 25 cartas, los cuatro casos de movimiento normal volvieron a fallar en Stack (`.tmp/a11y-firefox-headed-T11-red.log`). No era una limitación del modo headless: el grupo activo de la lista tenía `animation-name: none`, y el encabezado estaba fuera de cualquier revelado. Se aplicó `Reveal` al encabezado; los controles, el canvas y la lista no quedan dentro de la animación.

La [prueba del encabezado](../../../e2e/stack/stack-scroll-motion.spec.ts) falló en los cuatro casos con movimiento normal antes de la corrección (opacidad 1 durante la entrada) y pasó los ocho casos después, incluidos los cuatro de movimiento reducido. La regresión focalizada posterior al cambio pasó 37 pruebas (encabezado, escena, anclajes y fallback de página real; `.tmp/a11y-e2e-T11-stack-green.log`). Lint, typecheck, 742 unitarias y build pasaron tras el cambio.

## Validación final en Firefox 161.0 con ventana y WebGL 2

| Condición | `/en` claro | `/en` oscuro | `/es` claro | `/es` oscuro |
|---|---|---|---|---|
| Soporte activo, movimiento normal | Pasa | Pasa | Pasa | Pasa |
| Soporte activo, movimiento reducido | Pasa | Pasa | Pasa | Pasa |
| Soporte desactivado, movimiento normal | Pasa | Pasa | Pasa | Pasa |

- En las cuatro variantes de movimiento normal, la opacidad del encabezado de Stack siguió `0,556 → 1 → 0,400`. La escena cambió a 3D con las 25 cartas y la lista alternativa se pudo abrir y leer. Contact y sus enlaces quedaron visibles al final, junto con el Footer.
- En las otras ocho variantes, el encabezado siguió `1 → 1 → 1`. En el fallback independiente, ambas consultas de soporte dieron `false`, el movimiento reducido estaba desactivado y JavaScript seguía activo. Hero quedó estático, Stack mostró la lista plana y Contact/Footer permanecieron visibles.
- Evidencia local: `.tmp/a11y-firefox-headed-T11.log` (12 pasan, 0 fallan) y `.tmp/a11y-firefox-T11-stack.png` (captura de Stack).
- Repetición del 3 de diciembre con el código final, tras optimizar el retrato y limitar el parpadeo del Hero: **12/12** en Firefox estable 161.0 con ventana (4 con movimiento normal, 4 reducido y 4 con el soporte desactivado). Se volvió a comprobar la vista 3D y la lista de Stack. Evidencia: `.tmp/test-T14-firefox-stable-clean.log` y `.tmp/a11y-firefox-T14-stack.png`.

## Suite e2e completa

La ejecución con seis workers (`.tmp/a11y-e2e-T11-full.log`) obtuvo 594 casos aprobados, 13 recuperados con el reintento interno, 17 omitidos y 12 fallidos. Diez de los fallos fueron timeouts o muestreos inestables en About y Work. Los dos de Stack sin JavaScript contaban contenedores internos y esperaban seis; se cambió la aserción para comprobar que los encabezados reales de la sección y de sus categorías son visibles y mantienen opacidad efectiva 1.

Los diez casos de About y Work pasaron al reejecutar los fallidos con un solo worker (`.tmp/a11y-e2e-T11-serial-retry.log`). Esa ejecución aún cargó la aserción anterior de Stack. Con la aserción corregida pasaron las dos variantes sin JavaScript y las ocho de movimiento del encabezado (`.tmp/a11y-e2e-T11-stack-final.log`). Resultado consolidado: **619 casos e2e aprobados, 17 omitidos y ningún fallo pendiente**; no fue una única ejecución en verde. Lint y typecheck volvieron a pasar tras el ajuste de las pruebas.

El 3 de diciembre, la ejecución final de `pnpm test:e2e --workers=1`, con `TEST_SCROLL_FALLBACK_FIREFOX=1`, pasó en una sola ejecución: **645 aprobadas, 0 fallos y 1 omitida**. Los 16 casos de Firefox de Playwright con soporte de movimiento desactivado se ejecutaron y pasaron. El caso omitido es exclusivo de WebKit. Build E2E `ZSB2gBhrU4gFes7hlMHsW`; registro local `.tmp/test-T14-e2e.log`.
