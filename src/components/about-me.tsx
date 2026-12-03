import { SpotifyPlayer } from "./spotify-player"
import { GitHubActivity } from "./github-activity"
import { skillCategories } from "@/lib/skills"
import { Section } from "./ui/section"
import { Reveal } from "./ui/reveal"

const sub = { color: "var(--faint)", marginBottom: 6 } as const

export function AboutMe() {
  return (
    <Section label="about" className="about-me">
      <Reveal as="p" i={1} className="prose-text" style={{ paddingTop: 9 }}>
        I like trying out new tech the second it drops, and lately I&apos;ve been going deep on C++ and low-level systems.
      </Reveal>

      <Reveal i={2} style={{ marginTop: 28 }}>
        <div className="mono" style={sub}>current focus</div>
        <p className="prose-text">
          Was bored with the web, so I started learning C++ properly. It turns out you can do a lot when you control the memory yourself.
        </p>
      </Reveal>

      <Reveal i={3} style={{ marginTop: 28 }}>
        <div className="mono" style={sub}>contact &amp; chat</div>
        <p className="prose-text">
          For collabs or just to say hi:{" "}
          <a className="ul" style={{ fontWeight: 500 }} href="https://discord.com/users/unionck" target="_blank" rel="noopener noreferrer">
            Discord
          </a>
        </p>
      </Reveal>

      <Reveal i={4} style={{ marginTop: 28 }}>
        <div className="mono" style={sub}>now playing</div>
        <SpotifyPlayer />
      </Reveal>

      <Reveal i={5} style={{ marginTop: 28 }}>
        <div className="mono" style={sub}>stack</div>
        <dl style={{ display: "grid", gridTemplateColumns: "88px 1fr", gap: "4px 12px" }}>
          {skillCategories.map((c) => (
            <div key={c.name} style={{ display: "contents" }}>
              <dt className="mono" style={{ color: "var(--mid)" }}>{c.name.toLowerCase()}</dt>
              <dd style={{ color: "var(--fg)" }}>{c.skills.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <Reveal i={6} style={{ marginTop: 28 }}>
        <div className="mono" style={sub}>github activity</div>
        <GitHubActivity username="sudhanshu-bharti" />
      </Reveal>
    </Section>
  )
}
