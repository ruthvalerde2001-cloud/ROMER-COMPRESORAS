# Romer Compresoras E.I.R.L. - Sitio web

Sitio estático (HTML, CSS y JavaScript) con catálogo en línea en Supabase.

## Estructura

```
index.html              Página principal
admin.html              PANEL para subir productos (no aparece en Google ni en el menú)
css/styles.css          Estilos y colores de la página
css/admin.css           Estilos del panel
js/config.js            Teléfono, categorías y utilidades
js/api.js               Lectura del catálogo desde Supabase
js/views.js             Pantallas: inicio, catálogo, producto, comparar, cotización
js/app.js               Eventos y arranque
js/admin.js             Funcionamiento del panel
js/supabase-config.js   URL y clave pública de Supabase (se pega una sola vez)
data/products.js        Catálogo de respaldo (se usa solo si Supabase no está conectado)
supabase/setup.sql      Script que crea la base de datos y la carpeta de fotos
assets/images/          Logo y fotos
robots.txt, sitemap.xml Para Google
```

## Puesta en marcha de Supabase (una sola vez)

1. En supabase.com: **New project** (nombre `romer`, región South America).
2. **SQL Editor > New query**: pegue todo el contenido de `supabase/setup.sql` y pulse **Run**.
3. **Authentication > Users > Add user**: cree su correo y contraseña (marque "Auto Confirm User").
4. **Authentication > Sign In / Providers**: apague "Allow new users to sign up" para que nadie más pueda crear usuarios.
5. **Project Settings > API**: copie el **Project URL** y la clave **anon** (o "publishable").
6. Pegue esos dos datos en `js/supabase-config.js` y suba el cambio a GitHub. Vercel publica solo.

Nunca pegue la clave `service_role` ni la `secret` en ningún archivo.

## Cómo subir un producto (sin tocar código)

1. Abra `https://su-dominio/admin.html` e ingrese con su correo y contraseña.
2. Pulse **+ Agregar producto**, escriba nombre, categoría y descripción, suba las fotos y pulse **Guardar producto**.
3. El producto aparece en el catálogo al instante. Desde el mismo panel puede editarlo o eliminarlo.

## Publicar (GitHub + Vercel)

Suba el contenido de esta carpeta al repositorio de GitHub. En Vercel, el proyecto debe apuntar a la carpeta
`romer-compresoras-web` (Directorio Raíz). Cada cambio en GitHub se publica solo.
El dominio se agrega en Vercel, en **Settings > Domains**.
Si el dominio final no es `www.romercompresoras.com`, cámbielo en `index.html` (`canonical` y `og:url`),
`robots.txt` y `sitemap.xml`.

## Para aparecer en Google

Perfil gratis en **Google Business Profile**, registro del sitio en **Google Search Console** (enviar `sitemap.xml`)
y el enlace de la página en Facebook e Instagram.

## Medidas, materiales y códigos

1. **Una sola vez:** en Supabase > SQL Editor pegue `supabase/actualizar-variantes.sql` y pulse **Run**.
2. En el panel, edite un producto: escriba medidas y materiales, pulse **Crear combinaciones**, revise códigos y guarde.
3. Las cotizaciones llegan a ventas@romercompresoras.com mediante FormSubmit (confirmar el correo de activación la primera vez).
