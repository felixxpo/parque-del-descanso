# Parque del Descanso: sitio institucional

Sitio estático para `parquedeldescanso.com.ar`. Se genera con Node, sin dependencias, y se sube como HTML al hosting.

## Uso

```bash
npm run build   # genera public/ (páginas, sitemap.xml, robots.txt, .htaccess)
npm start       # servidor local en http://localhost:4800, se regenera al guardar cambios en src/
npm run panel   # lo mismo, con el panel de modificaciones en modo local: http://localhost:4800/admin
```

Requiere Node 18 o superior.

## Dónde se edita cada cosa

| Qué | Archivo |
| --- | --- |
| Textos, precios, fotos, productos, puntos de venta, preguntas, teléfonos, WhatsApp, redes | El panel (`/admin`), que guarda en `src/contenido.json` |
| Estructura de cada página | `src/paginas.js` |
| Cabecera, pie, tarjetas y bloques compartidos | `src/plantillas.js` |
| Íconos | `src/iconos.js` |
| Estilos | `public/css/site.css` |
| Banner de la home (deslizamiento y parallax), "¿Sabías que…?", menú, filtros, formularios, galería | `public/js/site.js` |
| Envío de formularios (PHP) | `public/enviar.php` |
| Fotos (1600 px más una versión `-800`) | `public/img/` |

En la home, `inicio` tiene los títulos de cada sección y los accesos de "Categorías más destacadas"; `productosDestacados` arma "Lo más visitado este mes" (es una lista fija, se cambia desde el panel cada mes) y `cifras` tiene los números y los datos "¿Sabías que…?".

En los títulos, la palabra entre asteriscos (`'La *cremación*'`) sale en dorado.

Los archivos HTML de `public/` se generan solos. No hay que editarlos a mano: el build los borra y los vuelve a crear.

## Panel de modificaciones

Está en `/admin` y sirve para cambiar el contenido sin tocar código: textos, precios, fotos, puntos de venta, preguntas, testimonios y datos de contacto. Funciona como los paneles de AMG y Anticipar:

- Se edita por secciones (Inicio, Servicios, Productos, Puntos de venta, Información, Datos generales). Cada producto tiene su propia sección.
- Los cambios quedan como "cambios sin guardar" en el navegador (sobreviven si se cierra la pestaña) hasta tocar **Guardar y publicar**. Antes de guardar, el servidor arma todo el sitio con los cambios y, si algo falla (por ejemplo, una foto que no existe), no guarda y avisa.
- **Vista previa** muestra la página con los cambios sin guardar, en tamaño computadora o celular.
- Las fotos se suben desde el panel: el navegador las achica y se guardan en `public/img` con su versión `-800`.
- **Historial de versiones** permite ver una versión anterior y volver a publicarla. Volver atrás no borra nada: crea una versión nueva.
- Si otra persona guardó mientras tanto, el panel no pisa sus cambios: avisa.
- Agregar productos nuevos (una página nueva) no se hace desde el panel: requiere tocar `src/contenido.json` y revisar el diseño.

Los datos que el sitio no muestra no aparecen en el panel.

### Modo local (en la computadora)

`npm run panel` y entrar a http://localhost:4800/admin con **Entrar (modo local)**. Solo funciona desde la misma computadora y por `localhost`. Los cambios se guardan en `src/contenido.json`, se regenera `public/` y queda una copia de cada versión anterior en `.panel-copias/` (no se sube al repositorio). Para publicarlos, hacer commit y push (o subir `public/`, ver más abajo).

### Modo GitHub (en el hosting)

Para que el cliente edite desde internet, el sitio tiene que correr con Node (`npm start`) en un hosting que lo permita, con las variables de `.env.example` en un archivo `.env`:

1. Crear una OAuth App en GitHub con la callback `https://<dominio>/admin/api/callback`.
2. Completar `APP_URL`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `SESSION_SECRET` (32 caracteres o más) y `GITHUB_ALLOWED_LOGINS` (las cuentas que pueden editar, que además tienen que tener permiso de escritura en el repositorio).
3. No definir `PANEL_LOCAL` en el hosting. Con GitHub configurado, el modo local queda apagado igual.

Cada **Guardar y publicar** es un commit en `main` con el usuario que ingresó (contenido y fotos nuevas juntos), y además se aplica en ese mismo servidor, así que el sitio queda actualizado al instante. El push también actualiza la vista previa de GitHub Pages.

### En la vista previa de GitHub Pages (sin servidor)

El panel también está en https://felixxpo.github.io/parque-del-descanso/admin/ y funciona sin hosting.

**Ingreso con contraseña.** Todos entran con la misma contraseña, sin cuenta de GitHub. Para armarla o cambiarla:

1. `npm run contrasena` (o `node panel/contrasena.js`). Muestra el link para crear una llave de GitHub *fine-grained*: en «Repository access» va solo este repositorio y en «Permissions», «Contents» va en «Read and write». No acepta claves clásicas, porque sirven para todos los repositorios de la cuenta.
2. Pegar la llave y elegir la contraseña (mínimo 10 caracteres; conviene una frase). El programa revisa la llave con GitHub y guarda en `panel/candado.json` la llave cifrada con la contraseña (AES-256-GCM, clave derivada con PBKDF2-SHA256 de 600.000 vueltas). Ni la llave ni la contraseña se guardan en otro lado.
3. Commit y push de `panel/candado.json`. `vista-previa.js` lo pone en el panel publicado.

El archivo cifrado queda público (en el repositorio y en el sitio), así que la contraseña es lo único que protege el sitio: tiene que ser larga. Para sacarle el acceso a alguien no alcanza con cambiar la contraseña, porque la anterior sigue abriendo las versiones viejas del archivo en el historial: hay que crear una llave nueva y borrar la vieja en https://github.com/settings/personal-access-tokens. Lo mismo cuando la llave vence: el panel avisa «El acceso del panel venció» y hay que repetir los pasos.

Sin `panel/candado.json`, el panel pide en cambio una **clave de acceso de GitHub** propia (token clásico con `public_repo`), y solo guardan las cuentas con permiso de escritura en el repositorio.

- La llave queda en ese navegador hasta cerrar la pestaña, o en la computadora si se marca «Recordarme en esta computadora». **Salir** la borra.
- Cada **Guardar y publicar** es un commit en `main` (con la contraseña, a nombre de la cuenta dueña de la llave), y la vista previa se actualiza sola en uno o dos minutos. Cada foto subida es un commit aparte, en el momento.
- La vista previa del panel y la revisión antes de guardar usan el mismo generador del sitio, empaquetado para el navegador por `vista-previa.js` (`admin/generador.js`, con las medidas de las fotos en `admin/medidas.json`). El código propio de esta versión está en `panel/public/estatico.js`.
- `src/contenido.json` queda actualizado en el repositorio, pero `public/` no: antes de subir el sitio a un hosting, correr `npm run build`.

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
- Testimonios (se cargan desde el panel, con el permiso de cada familia). Mientras no haya, la home muestra la caja de comentarios de Google.
- Fotos propias de los cinerarios Agua y Bosque.
- Link real de Autogestión empresas (hoy lleva a empresaflores.com).
- Cifras de la home: cremaciones del último año y cuántas fueron de familias de Tucumán ("La cremación en números" en el panel). Mientras estén vacías, el sitio muestra "Dato a confirmar".
- Recorrido 360 del Parque virtual (fotos 360 de cada punto del parque). Hoy la página dice "Próximamente".
- Teléfonos con característica 0385 de Cecilia Serra (punto de venta).
- Videos para el carrusel de la home, si los hay (hoy usa fotos).
