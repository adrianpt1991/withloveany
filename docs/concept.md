# Withlove by Any: documento de concepto

Dec 11, 2026 · @Adrian

## Visión y objetivos

Withlove by Any es el journal editorial de Any: un blog propio donde su decoración de temporada se lee con calma, se guarda y se comparte, y desde donde los lectores llegan a sus redes.

1. **Un hogar propio para el contenido.** Lo que hoy vive en Instagram y YouTube tiene también una casa que no depende de algoritmos.
2. **Atraer lectores nuevos.** Google y Pinterest traen tráfico al blog, y el blog lo lleva a YouTube, Instagram y Pinterest.
3. **Relación directa con la comunidad.** La newsletter llega al correo sin intermediarios.
4. **Proyecto de portafolio.** El desarrollador lo construye para aprender y demostrar React y Next.js.

Referencias: Medium para la experiencia de lectura e interacción; las revistas de interiores para la estética. Público: personas que buscan una decoración cálida, clásica y de temporada. La comunidad actual de YouTube habla sobre todo español.

## Decisiones tomadas

La fase de concepto cerró nueve decisiones; cada una fija una parte de la arquitectura.

| Tema               | Decisión                                                                       | Consecuencia                                                       |
| ------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| Idioma             | Inglés al lanzar; español preparado desde el día 1                             | Rutas, textos de interfaz y contenido traducibles                  |
| Reacciones         | ♡ "Me encanta" + Guardar                                                       | Sin claps; cada lector arma su colección de guardados              |
| Panel de edición   | Propio, con el editor Tiptap                                                   | Más trabajo y más valor de portafolio que un CMS                   |
| Monetización       | Ninguna por ahora                                                              | El plan gratuito de Vercel sirve; Pro y dominio propio si escala   |
| Newsletter         | Una carta al mes, en inglés, con Buttondown                                    | No exige dominio propio; el borrador automático llegará con Resend |
| Tipos de contenido | Solo artículos                                                                 | Un campo `type` deja sitio a formatos futuros                      |
| Marca              | Withlove by Any (withloveany)                                                  | withloveany.vercel.app al inicio, withloveany.com después          |
| Vídeo              | Insertado desde YouTube, nunca alojado                                         | Sin coste de vídeo; suma vistas al canal                           |
| Dirección visual   | Paleta aprobada el 11 dic 2026; serif con caligrafía (opción A) el 12 dic 2026 | Detalle en Dirección visual e identidad                            |

## Alcance del MVP

El MVP es un blog en inglés donde Any publica artículos desde su propio panel, y los lectores los leen y se suscriben a la newsletter.

**Entra en el MVP (fases 0 a 3)**

- Portada, journal con filtros, página de artículo, páginas de temporada y de espacio, About.
- Login con Google y tres roles: lector, editor y admin.
- Panel /studio: crear, editar, programar y publicar artículos con Tiptap, más una biblioteca de imágenes.
- Formulario de newsletter con doble confirmación: recoge suscriptores, aún sin envíos.
- SEO básico: metadatos, sitemap, RSS e imagen para compartir en redes.
- Estructura bilingüe lista, aunque solo se publique en inglés.

**Llega en la v1 (fases 4 a 6)**

- Comentarios, ♡, Guardar, compartir y botón "Pin it".
- Resumen periódico de la newsletter.
- Búsqueda, analíticas, textos legales y mejoras de rendimiento.

**Fuera de alcance por ahora**

- Monetización: afiliados, colaboraciones con marcas, shop the look.
- Otros formatos: room tour, guía de compras.
- Varios autores: el modelo de datos lo admite, la interfaz no.
- Traducción de los artículos al español: la estructura está, el contenido no.
- Alojar vídeo propio.

## Usuarios, roles y permisos

Hay tres roles con cuenta (lector, editor y admin), todos con login de Google; los visitantes sin cuenta pueden leer y suscribirse.

| Acción                                      | Visitante | Lector | Editor | Admin |
| ------------------------------------------- | --------- | ------ | ------ | ----- |
| Leer artículos                              | Sí        | Sí     | Sí     | Sí    |
| Suscribirse a la newsletter                 | Sí        | Sí     | Sí     | Sí    |
| Comentar, dar ♡ y guardar                   | —         | Sí     | Sí     | Sí    |
| Ver sus guardados y comentarios             | —         | Sí     | Sí     | Sí    |
| Crear, editar y programar artículos         | —         | —      | Sí     | Sí    |
| Subir imágenes                              | —         | —      | Sí     | Sí    |
| Moderar comentarios                         | —         | —      | Sí     | Sí    |
| Gestionar temporadas, espacios y categorías | —         | —      | Sí     | Sí    |
| Revisar y enviar la newsletter              | —         | —      | —      | Sí    |
| Asignar roles a usuarios                    | —         | —      | —      | Sí    |
| Cambiar la temporada activa y los ajustes   | —         | —      | —      | Sí    |

- Todo usuario nuevo entra como lector. Solo un admin asciende a editor o admin.
- El primer admin se define en la configuración del despliegue (una variable de entorno con su email).
- Any tendrá rol admin; el desarrollador, también.

## Funcionalidades

El producto tiene cuatro bloques: lectura, interacción, newsletter y el panel /studio.

**Lectura**

- Artículo con portada, fecha, tiempo de lectura, temporada y espacio.
- Cuerpo editorial: imágenes con pie de foto, citas destacadas, letra capital y la firma "With love, Any" al final.
- Vídeos de YouTube con carga ligera: se ve una miniatura y el reproductor carga al hacer clic.
- Artículos relacionados y enlaces a Instagram, YouTube y Pinterest.
- Listados con filtros por temporada, espacio y categoría.

**Interacción** (requiere cuenta)

- ♡ "Me encanta": un toque, contador público, uno por lector y artículo.
- Guardar: privado; los guardados se ven en /account.
- Comentarios con respuestas de un solo nivel. Editor y admin pueden ocultarlos.
- Antispam: Cloudflare Turnstile y límite de frecuencia en comentarios y formularios.
- Compartir: menú nativo del móvil y enlaces a Pinterest, WhatsApp, Facebook, X, email y copiar enlace.
- Botón "Pin it" sobre las imágenes y metadatos pensados para Pinterest.

**Newsletter**

- Suscripción solo con email, sin necesidad de cuenta.
- Doble confirmación por correo y baja en un clic.
- Hoy, con Buttondown: guarda los suscriptores, con el idioma de la página en que se apuntaron, y se ocupa de la confirmación y de las bajas. El admin escribe y envía allí una carta al mes, en inglés; /studio/newsletter explica los pasos.
- Cuando haya dominio propio, con Resend: una tarea programada arma un borrador con los artículos nuevos, y el admin lo revisa en /studio y lo envía. El README detalla el cambio.
- Nombre por decidir: _Letters from Home_ o _The Sunday Letter_.

**Panel /studio**

- Escritorio con borradores, artículos programados y últimos comentarios.
- Editor Tiptap con bloques propios: imagen con pie de foto y punto de encuadre, vídeo de YouTube, cita destacada y separador.
- Pestañas por idioma (EN, ES) dentro de cada artículo, con SEO propio por idioma.
- Vista previa, guardado automático y publicación programada.
- Biblioteca de imágenes con texto alternativo obligatorio.
- Moderación de comentarios, taxonomías, newsletter, usuarios y roles.
- Ajustes: temporada activa (cambia el color de acento del sitio), enlaces a redes, vídeo destacado de la portada y selector de idioma.

## Contenido y taxonomía

Cada artículo lleva una temporada, uno o más espacios, una categoría y etiquetas libres; la temporada es el eje que distingue a la marca.

| Eje       | Valores iniciales                                                         | Para qué sirve                                 |
| --------- | ------------------------------------------------------------------------- | ---------------------------------------------- |
| Temporada | Spring, Summer, Autumn, Winter & Holidays, All year                       | Portada de temporada, color de acento, filtros |
| Espacio   | Living room, Kitchen, Dining, Bedroom, Entryway, Outdoor                  | Sección "Explore by room" y filtros            |
| Categoría | Seasonal styling, Tablescapes, Organization, Timeless finds, Room refresh | Navegación principal                           |
| Etiquetas | Libres (candles, hydrangeas, linen…)                                      | Búsqueda y artículos relacionados              |

- Los valores se editan desde el panel y cada uno tiene nombre y slug por idioma.
- Organization y Timeless finds salen de los temas del canal de YouTube: interiores atemporales, piezas con carácter, organización y decoración de temporada.
- Contenido de lanzamiento: 6 a 8 artículos escritos a partir de los vídeos recientes (salón de otoño, cocina, mesa puesta), para que el blog no abra vacío.

## Arquitectura técnica

Todo es una sola app Next.js 16 en TypeScript, desplegada en Vercel, más cuatro servicios externos con plan gratuito.

&#91;embedded content: arquitectura · app en Vercel y servicios externos\]

Lectores y Any usan la misma app; las Server Actions hablan con la base de datos, el login, las imágenes y el correo. Los vídeos de YouTube e Instagram se cargan en el navegador, sin pasar por el servidor.

| Pieza              | Elección                                         | Motivo                                                                                                  |
| ------------------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Framework          | Next.js 16 (App Router) + TypeScript             | Frontend y backend en un solo proyecto y un solo lenguaje                                               |
| Estilos            | Tailwind CSS; shadcn/ui solo en /studio          | La parte pública lleva diseño editorial propio                                                          |
| Base de datos      | Postgres en Neon, desde el Marketplace de Vercel | Plan gratuito e integración directa con Vercel                                                          |
| ORM                | Drizzle + drizzle-kit                            | Tipos de TypeScript desde la tabla hasta la interfaz                                                    |
| Login              | Better Auth con Google y plugin de roles         | Librería dentro de la propia app, sin servicio externo de pago                                          |
| Idiomas            | next-intl                                        | Rutas por idioma y traducciones en servidor y cliente                                                   |
| Editor             | Tiptap                                           | Editor de texto enriquecido para React con bloques propios                                              |
| Imágenes           | Vercel Blob (almacenes públicos) + next/image    | El navegador sube directo a Blob; next/image redimensiona y optimiza                                    |
| Newsletter         | Buttondown                                       | Guarda los suscriptores, confirma, envía y da de baja; no exige dominio propio                          |
| Email              | Resend + React Email, cuando haya dominio propio | Plantillas de correo escritas en React                                                                  |
| Antispam           | Cloudflare Turnstile + límite de frecuencia      | Protege comentarios y newsletter                                                                        |
| Tareas programadas | Vercel Cron                                      | Publica los artículos programados y borra sesiones antiguas; con Resend, armará el borrador del resumen |
| Tests              | Vitest + Playwright                              | Lógica y flujos clave                                                                                   |

## Internacionalización

El sitio nace en inglés con la estructura bilingüe completa, así que añadir el español será traducir contenido, no rehacer código.

- **Librería:** [next-intl](https://next-intl.dev/docs/routing/configuration), la opción de referencia para el App Router de Next.js.
- **URLs:** `localePrefix: 'as-needed'`. El inglés vive en la raíz (/journal/…) y el español llegará en /es/… sin romper enlaces existentes.
- **Slugs:** cada artículo tiene un slug por idioma (/journal/autumn-living-room y /es/journal/salon-de-otono). Los segmentos fijos de las rutas quedan en inglés.
- **Textos de interfaz:** en messages/en.json y messages/es.json desde el primer día, nunca escritos dentro de los componentes.
- **Contenido:** una tabla posts con lo común y una tabla post\_translations con lo que cambia por idioma. Las taxonomías también se traducen.
- **Selector de idioma:** cada artículo traducido enlaza a su traducción bajo la cabecera ("Also available in Español"). Un selector global EN · ES en el header y el menú móvil lleva a la misma página en el otro idioma, o a su portada si no existe; queda oculto (el interruptor "Versión en español" de /studio/settings) hasta que haya contenido en español. Las etiquetas hreflang, solo con los idiomas en que existe cada página, le indican a Google qué versión mostrar.
- **Interacción:** comentarios, ♡ y guardados son del artículo, compartidos entre idiomas. Cada comentario guarda el idioma en que se escribió.
- **Formato:** fechas y números según el idioma del lector.
- **Newsletter:** solo en inglés por ahora; más adelante, cada suscriptor la recibirá en su idioma.

La comunidad de YouTube habla sobre todo español: conviene traducir pronto los artículos con más visitas.

## Mapa del sitio

El sitio tiene dos zonas: la parte pública, traducible, y el panel /studio, solo para editor y admin.

**Parte pública** (en español, las mismas rutas bajo /es/)

| Ruta                       | Página     | Contenido                                                                                       |
| -------------------------- | ---------- | ----------------------------------------------------------------------------------------------- |
| /                          | Portada    | Hero de la temporada, últimos artículos, explorar por espacio, lo último de YouTube, newsletter |
| /journal                   | Journal    | Todos los artículos con filtros                                                                 |
| /journal/\[slug\]          | Artículo   | Artículo, ♡, Guardar, compartir, comentarios, relacionados                                      |
| /seasons/\[slug\]          | Temporada  | Artículos de esa temporada                                                                      |
| /rooms/\[slug\]            | Espacio    | Artículos de ese espacio                                                                        |
| /categories/\[slug\]       | Categoría  | Artículos de esa categoría                                                                      |
| /search                    | Búsqueda   | Resultados por texto (v1)                                                                       |
| /about                     | Sobre Any  | Su historia y enlaces a redes                                                                   |
| /newsletter/confirmed      | Newsletter | Gracias tras confirmar el correo; el alta está en la portada y la baja, en cada carta           |
| /account                   | Cuenta     | Perfil, guardados y comentarios propios                                                         |
| /sign-in                   | Entrar     | Login con Google                                                                                |
| /privacy, /terms, /cookies | Legales    | Textos legales                                                                                  |

**Panel /studio**

| Ruta                 | Página                                                                                   | Acceso        |
| -------------------- | ---------------------------------------------------------------------------------------- | ------------- |
| /studio              | Escritorio                                                                               | Editor, admin |
| /studio/posts        | Artículos: borrador, programado, publicado                                               | Editor, admin |
| /studio/posts/\[id\] | Editor Tiptap con pestañas de idioma y SEO                                               | Editor, admin |
| /studio/media        | Biblioteca de imágenes                                                                   | Editor, admin |
| /studio/comments     | Moderación de comentarios                                                                | Editor, admin |
| /studio/taxonomy     | Temporadas, espacios, categorías y etiquetas                                             | Editor, admin |
| /studio/newsletter   | Guía para escribir y enviar la carta en Buttondown                                       | Admin         |
| /studio/users        | Usuarios y roles                                                                         | Admin         |
| /studio/settings     | Temporada activa, colores de cada temporada, redes, vídeo destacado y selector de idioma | Admin         |

## Modelo de datos

Los datos viven en Postgres (Neon) y se definen con Drizzle; lo común de un artículo va en posts y lo que cambia por idioma en post\_translations.

| Tabla                            | Campos clave                                                                                                                | Notas                                                                                       |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| users, sessions, accounts        | id, name, email, image, role, locale                                                                                        | Las crea Better Auth; role = reader, editor o admin                                         |
| posts                            | id, author\_id, type, status, cover\_media\_id, season\_id, category\_id, published\_at, scheduled\_at                      | type = article; status = draft, scheduled o published                                       |
| post\_translations               | post\_id, locale, title, slug, excerpt, content, seo\_title, seo\_description, reading\_time                                | content = JSON de Tiptap; única por (post\_id, locale); slug único por idioma               |
| seasons, rooms, categories, tags | id, key                                                                                                                     | Nombre y slug en tablas \*\_translations                                                    |
| post\_rooms, post\_tags          | post\_id, room\_id / tag\_id                                                                                                | Relaciones muchos a muchos                                                                  |
| media                            | id, url, pathname, width, height, size\_bytes, mime\_type, alt\_en, alt\_es, focal\_x, focal\_y, uploaded\_by               | El archivo vive en Vercel Blob; alt\_en obligatorio y alt\_es usa el inglés si falta        |
| comments                         | id, post\_id, user\_id, parent\_id, body, locale, status                                                                    | parent\_id permite un solo nivel; status = visible u hidden                                 |
| reactions                        | user\_id, post\_id, created\_at                                                                                             | Una por (user\_id, post\_id): el ♡                                                          |
| bookmarks                        | user\_id, post\_id, created\_at                                                                                             | Una por (user\_id, post\_id): Guardar                                                       |
| newsletter\_issues               | id, locale, status, subject, post\_ids, sent\_at                                                                            | Aún no existe: llegará con Resend; status = draft o sent                                    |
| site\_settings                   | active\_season, active\_season\_year, youtube\_url, instagram\_url, pinterest\_url, featured\_video\_id, spanish\_published | Una sola fila (id = 1); sin fila, la web usa los valores por defecto del código             |
| season\_themes                   | season, accent, accent\_soft, updated\_at                                                                                   | Una fila por temporada como máximo; sin fila, la web usa los colores por defecto del código |

Los suscriptores de la newsletter no tienen tabla: viven en el servicio que la envía, hoy Buttondown.

Las migraciones se generan con drizzle-kit y viven en el repositorio, junto al código.

## Dirección visual e identidad

La dirección es "editorial a la luz de las velas": fondo marfil, fotos grandes con luz dorada, serif clásica con toques de caligrafía y un color de acento que cambia con la temporada.

**Principios**

- Fondo marfil cálido, nunca blanco puro; texto espresso, nunca negro.
- Las fotos mandan: grandes, a todo el ancho, respetando su luz. El diseño acepta fotos horizontales (capturas de YouTube) y verticales (Instagram, Pinterest).
- Detalles como los de sus mesas: líneas finas color latón, etiquetas pequeñas con letras espaciadas, pies de foto en cursiva, letra capital.
- Clásico más moderno: serif clásica sobre una maquetación limpia, con mucho espacio en blanco.
- Evitar: blanco puro, grises fríos, sombras marcadas, botones muy redondeados y animaciones llamativas.

**Paleta base**

| Color      | Hex     | Uso                                                   |
| ---------- | ------- | ----------------------------------------------------- |
| Ivory      | #F8F4EE | Fondo general                                         |
| Linen      | #EDE5DA | Superficies, tarjetas, bloques de newsletter          |
| Oak        | #B08B62 | Detalles cálidos, ilustraciones                       |
| Brass      | #B8955A | Líneas finas, iconos, subrayados                      |
| Sage       | #8E9B84 | Secundario, etiquetas                                 |
| Terracotta | #B5694A | Acento de otoño secundario                            |
| Burgundy   | #7A2232 | Acento de otoño, botón ♡                              |
| Espresso   | #2F2924 | Texto principal                                       |
| Cocoa      | #4A3B32 | Bloques oscuros: footer, newsletter, hero de invierno |

**Acento por temporada** (el admin elige la temporada activa en /studio)

| Temporada         | Acento               | Secundario         |
| ----------------- | -------------------- | ------------------ |
| Spring            | Blush #D8A7A0        | Sage #8E9B84       |
| Summer            | Coastal blue #7C97AB | Linen #EDE5DA      |
| Autumn            | Burgundy #7A2232     | Terracotta #B5694A |
| Winter & Holidays | Evergreen #2F4A3A    | Brass #B8955A      |

**Tipografía** (Google Fonts, todas con acentos del español)

| Uso                                   | Fuente                                                     |
| ------------------------------------- | ---------------------------------------------------------- |
| Logotipo, firma y palabras destacadas | Pinyon Script                                              |
| Títulos, menús, etiquetas y botones   | Cormorant Garamond; las etiquetas en mayúsculas espaciadas |
| Cuerpo de los artículos               | Source Serif 4                                             |

**Uso de la caligrafía**

- Sí: logotipo, firma "With love, Any", una palabra destacada en títulos de sección ("The _autumn_ edit", "Letters from _home_") y el título de la newsletter.
- No: párrafos, botones, menús, formularios ni frases largas.
- Tamaño mínimo de unos 28 px; uno o dos toques por pantalla como máximo.

**Identidad**

- Logotipo: "Withlove" en Pinyon Script, con "by Any" en Cormorant en mayúsculas espaciadas debajo, en la línea del banner de YouTube.
- Firma "With love, Any" en Pinyon Script al final de cada artículo y de cada newsletter, igual que en sus vídeos.
- Favicon: una "w" en Cormorant cursiva (la caligrafía no se lee a 16 px).
- Fotografía: luz cálida de tarde, velas encendidas, viñetas cercanas con follaje desenfocado en primer plano.

## Infraestructura, despliegue y costes

El proyecto cuesta 0 USD al mes mientras siga siendo personal y no comercial; el primer gasto llegará con el dominio propio.

**Flujo de trabajo**

1. El código vive en GitHub; cada cambio se trabaja en una rama.
2. Cada pull request genera en Vercel una URL de vista previa para revisarlo.
3. Al fusionar en main, Vercel despliega a producción automáticamente.
4. GitHub Actions revisa tipos, lint y tests antes de fusionar.

**Entornos:** local (una rama de desarrollo en Neon), vista previa y producción. Las claves (Google, Buttondown, Turnstile, base de datos) van como variables de entorno en Vercel, nunca en el repositorio.

**Calidad:** TypeScript estricto, ESLint y Prettier; Vitest para la lógica y Playwright para los flujos clave (entrar, publicar, suscribirse).

| Servicio                          | Plan   | Coste                   | Límite que importa                                                                                                                                                                                    |
| --------------------------------- | ------ | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vercel                            | Hobby  | 0 USD                   | [Solo uso personal y no comercial](https://vercel.com/docs/plans/hobby); [tareas programadas como máximo 1 vez al día](https://vercel.com/docs/cron-jobs/usage-and-pricing)                           |
| Neon (Postgres)                   | Free   | 0 USD                   | [1 GB y 100 CU-horas por proyecto](https://neon.com/faqs/free-plan-limits-and-quotas); las cuentas creadas desde Vercel siguen en un plan antiguo                                                     |
| Buttondown                        | Free   | 0 USD                   | 100 suscriptores activos; los metadatos, las etiquetas y el correo de confirmación propio son de pago                                                                                                 |
| Cloudflare Turnstile              | Free   | 0 USD                   | Protege el formulario de la newsletter                                                                                                                                                                |
| Resend                            | Futuro | 0 USD (plan Free)       | [3.000 correos al mes, 100 al día; newsletter hasta 1.000 contactos](https://resend.com/docs/knowledge-base/account-quotas-and-limits); necesita dominio propio                                       |
| Vercel Blob                       | Hobby  | 0 USD                   | [1 GB, 10.000 operaciones simples, 2.000 avanzadas y 10 GB de transferencia al mes](https://vercel.com/docs/vercel-blob/usage-and-pricing); si se supera, Blob queda bloqueado 30 días                |
| Optimización de imágenes (Vercel) | Hobby  | 0 USD                   | [5.000 transformaciones al mes](https://vercel.com/docs/image-optimization/limits-and-pricing); si se supera, las imágenes nuevas no se optimizan (error 402) y las ya optimizadas siguen funcionando |
| Google (login)                    | —      | 0 USD                   | Configurar la pantalla de consentimiento de OAuth                                                                                                                                                     |
| Dominio withloveany.com           | Futuro | Aprox. 10–15 USD al año | Cifra aproximada; se compra cuando el blog escale                                                                                                                                                     |
| Vercel Pro                        | Futuro | 20 USD al mes           | Obligatorio si llega la monetización                                                                                                                                                                  |

## Roadmap por fases

El MVP se construye en cuatro fases y la v1 pública en tres más; cada fase termina con algo desplegado en Vercel.

&#91;embedded content: roadmap · 7 fases, 2 lanzamientos\]

La fase 1 trabaja sin base de datos a propósito: así el aprendizaje de React llega antes que la infraestructura. El detalle de tareas de cada fase se define en la planificación.

## Riesgos y temas abiertos

El mayor riesgo es el alcance del editor Tiptap; el resto se controla con límites claros y vigilando los planes gratuitos.

| Riesgo                                         | Efecto                                           | Cómo se mitiga                                                             |
| ---------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------- |
| Editor Tiptap más complejo de lo previsto      | Retrasa el MVP                                   | Empezar con texto, títulos, imagen y vídeo; el resto de bloques después    |
| Curva de aprendizaje de React                  | Fases más lentas                                 | Fase 0 dedicada a Next.js Learn y una fase 1 sin base de datos             |
| Comunidad hispana, blog en inglés              | Menos tráfico desde YouTube                      | Traducir pronto los artículos con más visitas                              |
| Spam en comentarios y formularios              | Moderación constante                             | Login obligatorio, Turnstile y límite de frecuencia                        |
| Una colaboración con marca lo vuelve comercial | Incumple el plan Hobby                           | Pasar a Vercel Pro antes de publicarla                                     |
| Pico de suscripciones                          | Buttondown gratis cubre 100 suscriptores activos | Vigilar cuántos hay; pasar a un plan de pago, o a Resend si ya hay dominio |
| Privacidad de lectores europeos                | Requisitos de RGPD                               | Política de privacidad, consentimiento y analíticas sin cookies            |

**Temas abiertos**

- [x] Proveedor de imágenes: Vercel Blob, con un almacén público para desarrollo y otro para producción.
- [ ] Nombre de la newsletter y frecuencia de arranque: semanal o mensual.
- [x] Idioma de la interfaz del panel /studio: español (`studioLocale` en src/config/site.ts).
- [ ] Herramienta de analíticas: Vercel Web Analytics, Plausible o Umami.
- [ ] Confirmar que withloveany está libre en Vercel y como dominio .com.
- [ ] Elegir los 6 a 8 artículos de lanzamiento.
