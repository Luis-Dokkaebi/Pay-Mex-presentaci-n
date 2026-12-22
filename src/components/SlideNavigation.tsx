export function SlideNavigation({ names, index, goTo }: { names: string[]; index: number; goTo: (i: number) => void }) {
  return (
    <nav className="slide-nav" aria-label="Diapositivas">
      <button type="button" className="arrow" aria-label="Diapositiva anterior" disabled={index === 0} onClick={() => goTo(index - 1)}>‹</button>
      <ol>
        {names.map((name, i) => (
          <li key={name}>
            <button type="button" aria-current={i === index ? 'step' : undefined} onClick={() => goTo(i)}>
              <span className="nav-n">{i + 1}</span><span className="nav-name">{name}</span>
            </button>
          </li>
        ))}
      </ol>
      <button type="button" className="arrow" aria-label="Diapositiva siguiente" disabled={index === names.length - 1} onClick={() => goTo(index + 1)}>›</button>
    </nav>
  )
}
