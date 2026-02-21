# Web Drawing Toolkit (Firefox)

Extensión de Firefox (WebExtension) que agrega un panel de boceto a la derecha y permite dibujar sobre toda la página en cualquier sitio web.

## Funcionalidades

- Botón flotante `✏️ Brouillon`.
- Panel lateral derecho con controles de dibujo.
- Interruptor On/Off para volver al modo de ratón normal.
- Control de color y tamaño del pincel.
- Modo borrador y botón para limpiar todo el lienzo.
- Dibujo en superposición sobre todo el documento.

## Ejecutar en modo desarrollador (Firefox)

1. Abre `about:debugging`.
2. Haz clic en **This Firefox**.
3. Haz clic en **Load Temporary Add-on...**.
4. Selecciona `manifest.json` en este proyecto.
5. Abre cualquier sitio `http` o `https` y pulsa `✏️ Brouillon`.

## Notas

- La extensión no funciona en páginas restringidas (`about:*` y páginas internas de Firefox).
- Si cambias archivos, recarga la extensión desde `about:debugging`.