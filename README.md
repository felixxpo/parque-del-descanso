# Parque del Descanso: sitio institucional

Sitio estático para `parquedeldescanso.com.ar`. Se genera con Node, sin dependencias, y se sube como HTML al hosting.

## Uso

```bash
npm run build   # genera public/ (páginas, sitemap.xml, robots.txt, .htaccess)
npm start       # servidor local en http://localhost:4800, se regenera al guardar cambios en src/
```

Requiere Node 18 o superior.

## Dónde se edita cada cosa

| Qué | Archivo |
| --- | --- |
| Textos, precios, productos, puntos de venta, preguntas, teléfonos, WhatsApp, redes | `src/datos.js` |
| Estructura de cada página | `src/paginas.js` |
| Cabecera, pie, tarjetas y bloques compartidos | `src/plantillas.js` |
| Íconos | `src/iconos.js` |
| Estilos | `public/css/site.css` |
| Banner de la home (deslizamiento y parallax), "¿Sabías que…?", menú, filtros, formularios, galería | `public/js/site.js` |
| Envío de formularios (PHP) | `public/enviar.php` |
| Fotos (1600 px más una versión `-800`) | `public/img/` |

En la home, `oferta` (en `src/datos.js`) separa servicios y productos; `productosDestacados` arma "Lo más visitado este mes" (es una lista fija, se edita a mano cada mes) y `cifras` tiene los números y los datos "¿Sabías que…?".

En los títulos, la palabra entre asteriscos (`'La *cremación*'`) sale en cursiva dorada.

Los archivos HTML de `public/` se generan solos. No hay que editarlos a mano: el build los borra y los vuelve a crear.

## Publicar

1. `npm run build`.
2. Subir el contenido de `public/` a la raíz del dominio, incluido `.htaccess`.
3. Con el certificado SSL instalado, descomentar en `.htaccess` las reglas para forzar https y quitar www. Para que queden en cada build, el cambio va en `build.js`.
4. Revisar que el hosting tenga PHP con `mail()` habilitado y que exista la casilla `consultas@parquedeldescanso.com.ar`. Si el envío falla, el formulario ofrece mandar el mismo mensaje por WhatsApp o por e-mail.

## Vista previa para el cliente

Cada push a `main` publica una vista previa en GitHub Pages (`.github/workflows/vista-previa.yml`): https://felixxpo.github.io/parque-del-descanso/

`vista-previa.js` arma esa copia a partir de `public/`: agrega `/parque-del-descanso` delante de las rutas y marca cada página con `noindex`. La vista previa no tiene PHP, así que los formularios no envían correo: ofrecen mandar el mensaje por WhatsApp o por e-mail. El sitio real se sigue subiendo desde `public/`.

## Redirecciones del sitio actual

Están en `.htaccess`, que genera `build.js`: `/mas-info` va a `/contacto/`, `/politica-privacidad` a `/terminos-y-condiciones/`, y las rutas de WordPress (`wp-admin`, `wp-login`, `feed`) a la home. Si el sitio actual tiene otras URLs indexadas, se agregan ahí mismo.

## Pendiente del cliente

- Texto definitivo de "Libertad" en la propuesta de valor (por ahora es el del sitio actual).
- Testimonios. La sección invita a dejar uno hasta que haya.
- Fotos propias de los cinerarios Agua y Bosque.
- Link real de Autogestión empresas (hoy lleva a empresaflores.com).
- Cifras de la home: cremaciones del último año y cuántas fueron de familias de Tucumán (`cifras.numeros` en `src/datos.js`). Mientras estén vacías, el sitio muestra "Dato a confirmar".
- Recorrido 360 del Parque virtual (fotos 360 de cada punto del parque). Hoy la página dice "Próximamente".
- Teléfonos con característica 0385 de Cecilia Serra (punto de venta).
- Videos para el carrusel de la home, si los hay (hoy usa fotos).
