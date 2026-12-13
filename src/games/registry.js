import FlashcardsGame from './FlashcardsGame'
import MatchingGame from './MatchingGame'
import QuizGame from './QuizGame'

// Each game component receives the shared vocabulary and an exit callback.
const games = [
  {
    id: 'matching',
    title: 'Juego de parejas',
    description: 'Relaciona cada carácter chino con su significado.',
    icon: 'cards',
    minWords: 2,
    roundSize: 5,
    Component: MatchingGame,
  },
  {
    id: 'flashcards',
    title: 'Tarjetas de memoria',
    description: 'Recuerda el pinyin y el significado antes de revelarlos.',
    icon: 'bookOpen',
    minWords: 1,
    roundSize: 5,
    Component: FlashcardsGame,
  },
  {
    id: 'quiz',
    title: 'Reto de significados',
    description: 'Reconoce el carácter y elige su significado entre varias opciones.',
    icon: 'check',
    minWords: 2,
    roundSize: 5,
    Component: QuizGame,
  },
]

export default games
