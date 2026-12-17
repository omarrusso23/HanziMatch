import Icon from './Icon'

const navigation = [
  { id: 'learn', label: 'Aprender', icon: 'sparkle' },
  { id: 'vocabulary', label: 'Mi vocabulario', icon: 'book' },
  { id: 'study', label: 'Estudiar', icon: 'bookOpen' },
  { id: 'games', label: 'Mis juegos', icon: 'cards' },
]

export default function Sidebar({ page, wordCount, onNavigate }) {
  return (
    <aside className="sidebar">
      <a
        className="brand"
        href="#"
        onClick={(event) => {
          event.preventDefault()
          onNavigate('learn')
        }}
      >
        <span className="brand-mark">文</span>
        <span className="brand-name">HANZI<span>MATCH</span></span>
      </a>

      <nav className="side-nav" aria-label="Navegación principal">
        {navigation.map((item) => (
          <button
            className={`nav-item ${page === item.id || (page === 'game' && item.id === 'learn') ? 'active' : ''}`}
            key={item.id}
            onClick={() => onNavigate(item.id)}
            aria-label={item.id === 'vocabulary' ? `${item.label}, ${wordCount} palabras` : item.label}
            title={item.label}
          >
            <Icon name={item.icon} size={19} />
            <span>{item.label}</span>
            {item.id === 'vocabulary' && <span className="nav-count">{wordCount}</span>}
          </button>
        ))}
      </nav>
      <div className="sidebar-motto">
        <span className="motto-seal">武</span>
        <div><strong>术 · 舞 · 文</strong><small>Artes marciales · danza · lenguaje</small></div>
      </div>
    </aside>
  )
}
