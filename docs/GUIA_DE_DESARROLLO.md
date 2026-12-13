# Guía para continuar Hanzi Match

Esta guía explica cómo ejecutar, personalizar y ampliar la app. Hanzi Match está hecho con React y Vite; GitHub Pages publica archivos estáticos. El vocabulario, los temas y los juegos creados se guardan en `localStorage` del navegador, no en una cuenta ni en un servidor.

## 1. Empezar a trabajar

Abre una terminal en la carpeta del proyecto:

```powershell
cd "C:\Users\omarr\Documents\Coding projects\HanziMatch"
npm install
npm run dev
```

Abre la dirección local que indique Vite, normalmente `http://localhost:5173/HanziMatch/`. Vite actualiza la página al guardar cambios. Para detenerlo, pulsa `Ctrl+C` en esa terminal.

Comandos útiles:

| Comando | Para qué sirve |
| --- | --- |
| `npm run dev` | Trabajar y probar localmente. |
| `npm run lint` | Detectar errores de estilo y algunos errores de código. |
| `npm run build` | Crear la versión de producción en `dist/`. |
| `npm run preview` | Probar localmente la compilación de producción. |
| `npm run deploy` | Publicar `dist/` en la rama `gh-pages`. |

Ejecuta `npm run lint` y `npm run build` antes de publicar. Si cambias el nombre del repositorio de GitHub, revisa `base` en `vite.config.js`: actualmente es `/HanziMatch/`.

## 2. Mapa del proyecto

| Ruta | Responsabilidad |
| --- | --- |
| `src/main.jsx` | Punto de entrada de React; carga los estilos globales. |
| `src/App.jsx` | Estado de navegación, datos compartidos y selección de la pantalla/juego activo. |
| `src/components/` | Pantallas y piezas reutilizables: aprendizaje, vocabulario, formularios, navegación y voz. |
| `src/components/BlobCursor.jsx` | Cursor de tinta física basado en Three.js y WebGL. |
| `src/components/BlobCursor.css` | Capa del canvas de BlobCursor. |
| `src/data/vocabulary.js` | Palabras de ejemplo y lectura/escritura del vocabulario guardado. |
| `src/data/topics.js` | Tema reservado «General» y almacenamiento de temas. |
| `src/hooks/useVocabulary.js` | Estado y acciones para añadir/borrar palabras y temas. |
| `src/hooks/useCustomGames.js` | Estado y almacenamiento de juegos creados por la persona usuaria. |
| `src/games/registry.js` | Catálogo de juegos disponibles para la app. |
| `src/games/` | Implementación de cada juego y utilidades compartidas. |
| `src/index.css` | Variables de diseño, tipografía y reglas globales. |
| `src/theme.css` | Colores y apariencia compartida de las pantallas interiores. |
| `src/App.css` | Estructura y componentes generales de la app. |
| `src/games/StudyGames.css` | Estilos compartidos por tarjetas y quiz. |
| `package.json` | Dependencias y comandos del proyecto, incluido Three.js. |
| `public/` | Iconos y recursos servidos sin procesar por Vite. |

La app no usa un router: `page` en `App.jsx` selecciona entre `learn`, `vocabulary`, `games` y `game`. La aplicación abre directamente en aprendizaje y las pantallas reciben los datos y las acciones mediante props.

## 3. Cambiar la apariencia

El tratamiento visual actual combina tinta oscura, bermellón y acabado de laca: `--grain-texture` en `src/index.css` define el grano SVG reutilizable, y `src/theme.css` aplica capas, reflejos interiores y bordes biselados sutiles a las superficies principales. Ajusta allí la textura compartida; los juegos conservan sus hojas de estilos específicas.

El fondo global se genera en `src/index.css` con brillos radiales y una textura de grano; no necesita una imagen de fondo. `#root` se dibuja sobre las decoraciones y `src/theme.css` deja transparentes las superficies principales para que se vea el fondo. El WebP de `src/Assets/BG/hhholographic.webp` sigue disponible como recurso, pero no forma parte del fondo actual.

El cursor de tinta está basado en `BlobCursor` de React Bits y usa Three.js/WebGL. Sus parámetros (tinta bermellón, rastro, elasticidad y salpicaduras) se ajustan en el elemento `BlobCursor` de `src/App.jsx`. Solo se carga con un puntero preciso y cuando el sistema no solicita movimiento reducido.

### Colores, tipografía y superficies

Empieza por las variables de `src/index.css`. El resto de estilos reutiliza estos tokens:

```css
:root {
  --surface: #0f0e0e;
  --surface-raised: #1a1818;
  --surface-elevated: #2b2727;
  --primary: #e62e25;
  --primary-hover: #ff4238;
  --accent: #d4af37;
  --jade: #4a9e86;
  --ink: #f5f2eb;
  --muted: #a39e98;
}
```

Si cambias un color que tiene su versión RGB —por ejemplo `--primary` y `--primary-rgb`— actualiza ambos. Los valores RGB se usan en transparencias como `rgba(var(--primary-rgb), 0.2)`. Si solo cambias el hexadecimal, algunos brillos y bordes conservarán el color antiguo.

Las fuentes globales y las fuentes para caracteres chinos también están definidas en `src/index.css` (`--serif` y `--hanzi`). Las fuentes remotas actuales requieren internet; conserva fuentes de reserva para que la interfaz siga siendo legible sin conexión.

### Qué archivo editar

- **Colores de las pantallas interiores:** `src/theme.css`.
- **Estructura general, navegación y componentes compartidos:** `src/App.css`.
- **Cursor de tinta:** opciones en `src/App.jsx`; implementación y simulación en `src/components/BlobCursor.jsx`.
- **Pantalla de vocabulario, creador de juegos y ventanas:** los componentes correspondientes de `src/components/`.
- **Tarjetas y quiz:** `src/games/StudyGames.css`; cada juego puede importar una hoja CSS propia si su diseño crece.
- **Iconos:** `src/components/Icon.jsx`. Añade el dibujo al objeto `icons` y utiliza su clave como `name`.
- **Créditos:** en el pie de `App.jsx`.

En las pantallas interiores, `App.jsx` importa `App.css` y después `theme.css`; si dos reglas tienen la misma especificidad, la que se carga después puede prevalecer. Para los colores, es preferible usar variables en vez de copiar valores por toda la hoja.

### Ajustar una regla CSS

Usa clases con nombres descriptivos y limita el cambio a la pieza que quieres modificar. Por ejemplo, `.speech-error` en `src/components/SpeechButton.css` controla el mensaje amarillo que aparece junto al botón de pronunciación.

```css
.speech-error {
  max-width: min(250px, 70vw);
  padding: 8px 10px;
  border-radius: 7px;
}
```

El aviso se oculta automáticamente a los 10 segundos; volver a intentar la pronunciación reinicia ese temporizador. Cambiar ese CSS solo cambia la presentación del aviso; **no soluciona el audio**. La captura muestra que la voz de Youdao está siendo bloqueada por el navegador. La sección 8 explica la limitación.

## 4. Reactivo y adaptable a móvil

«Reactivo» puede significar dos cosas distintas:

### Comportamiento React

- El estado visible debe venir de `useState` o de props. Por ejemplo, `setIsRevealed(true)` vuelve a dibujar el componente con la respuesta.
- No cambies directamente el DOM ni modifiques arrays/objetos existentes. Crea una copia:

  ```js
  setWords((currentWords) =>
    currentWords.map((word) =>
      word.id === targetId ? { ...word, meaning: 'nuevo significado' } : word,
    ),
  )
  ```

- Usa IDs estables como `key` en listas (`key={word.id}`), no el índice si la lista puede cambiar.
- Calcula datos que se pueden derivar del estado en vez de guardar dos copias que puedan desincronizarse.
- Reserva `useEffect` para sincronizar con algo externo (temporizadores, audio, eventos) y limpia esos recursos al desmontar el componente.
- Mantén la persistencia en los hooks y módulos `src/data/`; no escribas en `localStorage` desde cada botón o pantalla.

### Diseño adaptable (responsive)

Las pantallas tienen reglas responsive en `theme.css`, `App.css` y `StudyGames.css`. Al añadir estilos:

- Prefiere `max-width`, porcentajes, `minmax(0, 1fr)` y `clamp()` a anchos rígidos.
- Usa `@media` para cambiar una cuadrícula a una columna cuando ya no quepa.
- Evita que una palabra larga, una tarjeta o un formulario ensanche toda la página; prueba `min-width: 0`, `overflow-wrap: anywhere` o un diseño apilado cuando tenga sentido.
- Prueba al menos un móvil estrecho (320–390 px), una tableta y escritorio. Comprueba que botones, controles y mensajes de error no se solapen.
- Respeta `prefers-reduced-motion`; las animaciones existentes ya tienen reglas para reducir movimiento.
- Mantén estados de foco visibles y etiquetas accesibles (`aria-label`, `aria-live`) al cambiar controles interactivos.

La apariencia adaptable se hace principalmente con CSS. La lógica React no debería duplicarse para móvil y escritorio; cambia la presentación con media queries siempre que sea posible.

## 5. Añadir un juego con código

Los juegos son componentes React independientes. `App.jsx` les entrega `{ words, title, onExit }`; `title` puede ser el nombre personalizado de la ronda. El catálogo de `src/games/registry.js` permite que aparezcan automáticamente en la pantalla de aprendizaje y en el creador de juegos.

### Paso A: crear el componente

Crea `src/games/PinyinRecallGame.jsx`. Este ejemplo mínimo muestra un carácter, revela su respuesta y avanza por la selección:

```jsx
import { useState } from 'react'
import { shuffle } from './utils'
import './StudyGames.css'

export default function PinyinRecallGame({ words, title, onExit }) {
  const [deck, setDeck] = useState(() => shuffle(words))
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const currentWord = deck[index]

  function advance() {
    if (!revealed) {
      setRevealed(true)
      return
    }

    setIndex((currentIndex) => currentIndex + 1)
    setRevealed(false)
  }

  function restart() {
    setDeck(shuffle(words))
    setIndex(0)
    setRevealed(false)
  }

  if (!words.length) {
    return <div className="empty-state"><h3>No hay palabras para estudiar</h3></div>
  }

  if (!currentWord) {
    return (
      <div className="page-content game-page">
        <button className="back-link" onClick={onExit}>← Volver</button>
        <section className="completion-card">
          <h2>Ronda completada</h2>
          <button className="primary-button" onClick={restart}>Empezar otra vez</button>
        </section>
      </div>
    )
  }

  return (
    <div className="page-content game-page study-game-page">
      <button className="back-link" onClick={onExit}>← Volver</button>
      <div className="game-header">
        <h1>{title || 'Recuerda el pinyin'}</h1>
        <p>Di la respuesta antes de revelarla.</p>
      </div>
      <section className="study-card flashcard" aria-live="polite">
        <span className="flashcard-counter">
          TARJETA {index + 1} / {deck.length}
        </span>
        <strong className="flashcard-hanzi">{currentWord.hanzi}</strong>
        {revealed ? (
          <div className="flashcard-answer">
            <span>{currentWord.pinyin}</span>
            <strong>{currentWord.meaning}</strong>
          </div>
        ) : (
          <p className="flashcard-prompt">¿Recuerdas su pronunciación y significado?</p>
        )}
        <button className="primary-button" onClick={advance}>
          {revealed ? 'Siguiente' : 'Mostrar respuesta'}
        </button>
      </section>
    </div>
  )
}
```

Usa este ejemplo como punto de partida, no como una mecánica obligatoria. Para lógica adicional, separa funciones puras (por ejemplo, generar preguntas) del JSX, como hace `QuizGame.jsx`. No guardes progreso en `localStorage` salvo que el juego realmente necesite conservarlo.

### Paso B: registrarlo

En `src/games/registry.js`, importa el componente y agrega una entrada al array `games`:

```js
import PinyinRecallGame from './PinyinRecallGame'

// Dentro del array games:
{
  id: 'pinyin-recall',
  title: 'Recuerda el pinyin',
  description: 'Intenta recordar la pronunciación antes de revelarla.',
  icon: 'bookOpen',
  minWords: 1,
  roundSize: 5,
  Component: PinyinRecallGame,
}
```

Cada `id` debe ser único y estable: los juegos guardados usan `gameType` para encontrar el tipo de juego. Cambiar o eliminar un ID puede dejar guardadas rondas antiguas cuyo tipo ya no existe.

- `minWords`: mínimo para poder iniciar el juego.
- `roundSize`: máximo de palabras cuando se seleccionan palabras manualmente en «Mis juegos».
- Si se elige un tema completo, el creador entrega todas las palabras del tema; el componente decide cómo presentar una selección grande. El juego de parejas, por ejemplo, las divide en rondas.
- `icon`: usa una clave existente en `src/components/Icon.jsx`; añade una nueva si hace falta.

No necesitas añadir un `if` del juego a `App.jsx`: el registro proporciona el componente. Solo modifica navegación o `App.jsx` si estás añadiendo una pantalla que no sea un juego del catálogo.

### Paso C: probar el juego

Ejecuta `npm run lint` y `npm run build`. Luego pruébalo desde la app con el mínimo de palabras, con un tema completo, con selección manual, al terminar una ronda y al salir/volver a entrar. Comprueba también un ancho móvil. Añade estilos nuevos en una hoja propia si el juego deja de encajar con los estilos compartidos.

## 6. Editar vocabulario y temas

Una palabra tiene esta forma:

```js
{
  id: 'nihao',
  hanzi: '你好',
  pinyin: 'nǐ hǎo',
  meaning: 'hola',
  topicId: 'general',
}
```

Las palabras de muestra están en `src/data/vocabulary.js`. El formulario está en `src/components/AddWordModal.jsx`; su estado y validaciones están en `src/hooks/useVocabulary.js`. Si añades un campo nuevo, actualiza el formulario, la forma de los datos guardados, las validaciones y cada pantalla que lo vaya a mostrar. Conserva los valores predeterminados para datos antiguos que todavía no tengan ese campo.

Los temas se gestionan desde `src/data/topics.js` y `src/hooks/useVocabulary.js`. «General» es un tema reservado: al borrar otro tema, sus palabras pasan a «General». Ajusta también los componentes relacionados si cambias esta regla.

La app usa estas claves de `localStorage`:

- `hanzi-match-words`
- `hanzi-match-topics`
- `hanzi-match-custom-games`

`localStorage` es específico del navegador, dispositivo y origen. Por ejemplo, `localhost` y el sitio de GitHub Pages tienen datos separados; limpiar los datos del navegador puede borrar el vocabulario de esa persona. Esta app no sincroniza ni comparte esos datos entre dispositivos.

## 7. Cambiar navegación o añadir una pantalla

Para cambiar una etiqueta o icono de navegación, edita el array `navigation` de `src/components/Sidebar.jsx`. Para añadir una pantalla nueva:

1. Crea el componente en `src/components/`.
2. Añade un identificador de página en la navegación o el control que la abra.
3. En `src/App.jsx`, añade el caso que renderiza el componente y pásale los datos/acciones necesarios.
4. Actualiza `getPageTitle` si necesita un título en la barra superior.
5. Añade los estilos junto al componente o a la hoja compartida adecuada.

Mantén la lógica de datos en hooks y las pantallas enfocadas en mostrar datos y llamar acciones. Así se puede modificar el diseño sin reescribir el almacenamiento.

## 8. Pronunciación y el aviso de la captura

El botón se implementa en `src/components/SpeechButton.jsx`; su apariencia y el mensaje de error están en `src/components/SpeechButton.css`. Actualmente intenta usar el endpoint público de Youdao. En las pruebas de este proyecto, el navegador bloqueó la respuesta con `ERR_BLOCKED_BY_ORB`, por lo que cambiar CSS puede recolocar el aviso, pero no reparar la reproducción.

Para una voz online fiable hace falta un servicio que permita reproducción desde el navegador o un proxy/API alojado aparte. GitHub Pages no ejecuta código de servidor. No pongas claves privadas en React ni en variables `VITE_*`: se incluyen en el JavaScript público del sitio. Antes de cambiar el proveedor, comprueba sus permisos CORS, límites, privacidad, requisitos de cuenta y costes; un servicio gratuito puede tener cuotas y dejar de funcionar.

## 9. Publicar y mantener

1. Guarda los cambios en el control de versiones; no incluyas claves ni secretos.
2. Ejecuta `npm run lint` y `npm run build`.
3. Prueba la compilación con `npm run preview`.
4. Comprueba las pantallas en escritorio y móvil, incluidos estados vacíos, errores y formularios.
5. Publica con `npm run deploy` y confirma que GitHub Pages esté configurado para la rama `gh-pages`, o publica `dist/` usando el método elegido.

Si el sitio carga pero los recursos dan 404 después de publicarlo, revisa que `base` en `vite.config.js` coincida exactamente con el nombre del repositorio.
