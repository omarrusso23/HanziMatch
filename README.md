# Hanzi Match

Aplicación para practicar vocabulario chino. Incluye una página de bienvenida, un tema oscuro inspirado en las artes marciales y la danza tradicional, y una zona para organizar caracteres, pinyin y significados en español por temas. El vocabulario comunitario se publica junto con la aplicación; las palabras personales, los temas y los juegos se guardan en el navegador.

Para continuar el desarrollo, consulta la [guía de desarrollo](./docs/GUIA_DE_DESARROLLO.md), que explica estilos, diseño responsive, datos, juegos nuevos, pruebas y publicación.

La paleta se inspira en la tinta, el bermellón, el dorado y el jade; sus variables están centralizadas en `src/index.css`.

La pronunciación usa la síntesis de voz del navegador y no envía texto a un servicio externo. Requiere que el navegador y el dispositivo admitan voz y, para una pronunciación adecuada, que tengan una voz china instalada.

## Ejecutar en local

```sh
npm install
npm run dev
```

## Estructura del proyecto

- `src/components/`: navegación, pantallas y controles reutilizables.
- `src/data/vocabulary.js`: vocabulario comunitario y lectura/escritura del almacenamiento local.
- `src/data/topics.js`: temas del vocabulario y almacenamiento local.
- `src/hooks/useVocabulary.js`: estado y acciones del vocabulario.
- `src/hooks/useCustomGames.js`: estado y almacenamiento de los juegos creados por el usuario.
- `src/games/`: juegos y su catálogo.

### Proponer vocabulario comunitario

Al añadir una palabra, «Proponer para el vocabulario común» abre un issue de GitHub con sus datos. Hace falta iniciar sesión en GitHub para enviarlo. Las propuestas se revisan; las aprobadas se agregan a `starterWords` en `src/data/vocabulary.js` y aparecen para todos cuando se publica la actualización. No hay un servidor: «Guardar palabra» conserva la palabra solo en el navegador actual.

### Importar vocabulario desde JSON

En «Mi vocabulario», selecciona un tema y pulsa «Importar JSON». La ventana muestra el formato, ofrece instrucciones que puedes copiar para pedir ayuda a una IA y permite seleccionar el archivo. Si seleccionas «Todos», las palabras se añadirán a «General». Guarda el archivo con extensión `.json` y codificación UTF-8. Debe contener una lista no vacía de objetos con tres campos de texto obligatorios:

```json
[
  { "hanzi": "你好", "pinyin": "nǐ hǎo", "meaning": "hola" },
  { "hanzi": "谢谢", "pinyin": "xièxie", "meaning": "gracias" }
]
```

`hanzi` contiene los caracteres chinos, `pinyin` su pronunciación y `meaning` su significado. No dejes campos vacíos ni repitas caracteres chinos, ni dentro del archivo ni entre las palabras existentes. Si el archivo es inválido o contiene duplicados, no se importa ninguna palabra. La importación añade palabras sin borrar las existentes y se guarda únicamente en el navegador actual.

### Crear juegos

En «Mi vocabulario» puedes crear y eliminar temas, asignarles palabras y filtrarlas por sección. Al eliminar un tema, sus palabras pasan a «General» y los juegos ya creados conservan su selección. En «Mis juegos», elige un tema para usar todas sus palabras —incluidas las que añadas después— o selecciona palabras concretas. El catálogo incluye parejas, tarjetas de memoria con recuerdo activo y un reto de significados de opción múltiple. Si eliminas palabras de una selección guardada, esa ronda solo podrá jugarse cuando conserve el mínimo requerido.

### Añadir un juego

1. Crea un componente en `src/games/` que reciba `{ words, onExit }`.
2. Regístralo en `src/games/registry.js` con un `id`, título, descripción, icono, `minWords`, `roundSize` y el componente.
3. Si el juego necesita un icono nuevo, añádelo a `src/components/Icon.jsx`.

El catálogo genera las opciones de la pantalla de inicio y de creación de juegos; `App.jsx` carga el juego seleccionado. No hace falta añadir rutas ni lógica específica del juego a `App.jsx`.

## Compilar y publicar

La ruta base de Vite está configurada para el repositorio de GitHub `HanziMatch`. Para publicar con el script existente de `gh-pages`:

```sh
npm run deploy
```

También puedes publicar la carpeta `dist` con GitHub Pages. Si usas `npm run deploy`, selecciona la rama `gh-pages` en la configuración del repositorio.
