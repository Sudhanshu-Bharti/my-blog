import { LISTENBRAINZ_USER } from "@/lib/now-playing"
import { NowPlaying } from "./now-playing"
import { GitHubActivity } from "./github-activity"
import { skillCategories } from "@/lib/skills"
import { Section } from "./ui/section"
import { Reveal } from "./ui/reveal"

export function AboutMe() {
  return (
    <Section label="about" className="about-me">
      <Reveal as="p" i={1} className="lead">
        I like trying out new tech the second it drops, and lately I&apos;ve been going deep on C++ and low-level systems.
      </Reveal>

      <div className="facts">
        <Reveal i={2}>
          <h3>current focus</h3>
          <p className="prose-text">
            Was bored with the web, so I started learning C++ properly. It turns out you can do a lot when you control the memory yourself.
          </p>
        </Reveal>

        <Reveal i={3}>
          <h3>contact &amp; chat</h3>
          <p className="prose-text">
            For collabs or just to say hi:{" "}
            <a className="inline-link" href="https://discord.com/users/unionck" target="_blank" rel="noopener noreferrer">
              Discord
            </a>
          </p>
        </Reveal>

        {LISTENBRAINZ_USER && (
          <Reveal i={4}>
            <h3>now playing</h3>
            <NowPlaying />
          </Reveal>
        )}

        <Reveal i={5} className="stack">
          <h3>stack</h3>
          <dl>
            {skillCategories.map((c) => (
              <div key={c.name} style={{ display: "contents" }}>
                <dt>{c.name.toLowerCase()}</dt>
                <dd>{c.skills.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>

      <Reveal i={6} style={{ marginTop: 48 }}>
        <h3>github activity</h3>
        <GitHubActivity username="sudhanshu-bharti" />
      </Reveal>
    </Section>
  )
}
