import { Reveal } from "./ui/reveal"
import { SplitName } from "./ui/split-name"
import { Clock } from "./ui/clock"
import { CopyEmail } from "./ui/copy-email"

export function Header() {
  return (
    <header className="hero">
      <div className="hero-id">
        <Reveal as="a" i={1} className="avatar" href="https://github.com/sudhanshu-bharti" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, remote avatar */}
          <img src="https://github.com/sudhanshu-bharti.png?size=200" alt="Sudhanshu Bharti" width={64} height={64} />
        </Reveal>
        <SplitName text="Sudhanshu Bharti" className="hero-name" />
      </div>
      <Reveal as="p" i={3} className="hero-line">
        20-year-old CS undergrad building what might help, knowing it may not.
      </Reveal>
      <Reveal i={4} className="hero-meta">
        <a
          className="button"
          href="https://drive.google.com/file/d/1NzGhemYC099_I0vO0z2UaeHrgjs9rXy1/view?usp=sharing"
          target="_blank"
          rel="noopener noreferrer"
        >
          resume
        </a>
        <CopyEmail email="sudhanshubharti.dev@gmail.com" />
        <span className="where mono">
          new delhi, <Clock /> ist
        </span>
      </Reveal>
    </header>
  )
}
