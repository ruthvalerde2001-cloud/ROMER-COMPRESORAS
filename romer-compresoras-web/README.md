# Romer Compresoras E.I.R.L. - Sitio web

Sitio estático (HTML, CSS y JavaScript). No necesita instalar nada.

## Estructura

```
index.html            Página principal (encabezado, pie y datos para Google)
css/styles.css        Todos los estilos y colores
js/config.js          Teléfono, categorías y utilidades
js/views.js           Pantallas: inicio, catálogo, producto, comparar, cotización
js/app.js             Eventos y arranque
data/products.js      CATÁLOGO DE PRODUCTOS (aquí se agregan equipos)
assets/images/        Logo, fotos de productos y de categorías
robots.txt            Indicaciones para Google
sitemap.xml           Mapa del sitio para Google
```

## Cómo agregar un producto

1. Guarde la foto en `assets/images/products/` (mejor en .webp o .jpg, de unos 1000 px).
2. Abra `data/products.js`, copie un bloque `{ ... }` de `products`, péguelo y cambie los datos:
   `id` (único, sin espacios), `cat`, `name`, `brand`, `price` (número o `null` para "Consultar precio"),
   `oldPrice` (opcional, muestra el descuento), `featured` (`true` = insignia DESTACADO), `hp`, `tank`, `psi`, `volt`, `flow`, `desc` e `imgs` (ruta de la foto).
3. Categorías válidas: `pistones`, `tornillos`, `secadores`, `cabezales`, `tanques`, `empaquetaduras`, `motores`, `aceites`, `filtros`, `otros`.
4. Guarde y suba el cambio a GitHub. Vercel publica solo.

## Cómo publicar (GitHub + Vercel)

1. En GitHub: **New repository** con el nombre `romer-compresoras-web`. Suba todo el contenido de esta carpeta
   (botón **Add file > Upload files**) y confirme con **Commit changes**.
2. En Vercel: **Add New > Project**, elija el repositorio y pulse **Deploy**.
   No cambie ninguna configuración (es un sitio estático).
3. Dominio: en Vercel entre a **Settings > Domains**, agregue `romercompresoras.com` y siga las instrucciones
   para apuntar el dominio desde la empresa donde lo compró.
4. Si el dominio final no es `www.romercompresoras.com`, cámbielo en `index.html`
   (líneas `canonical` y `og:url`), en `robots.txt` y en `sitemap.xml`.

## Para aparecer en Google

- Cree el perfil gratis en **Google Business Profile** con la dirección y los teléfonos.
- Registre el sitio en **Google Search Console** y envíe `sitemap.xml`.
- Ponga el enlace del sitio en Facebook e Instagram.

## Datos de contacto

Los teléfonos, el correo y las redes están en `index.html` y `js/views.js` (buscar `998982216`, `969352073`
y `ventas@romernegociaciones.com`).
