"use client"

import { SpotifyPlayer } from "./spotify-player"
import { GitHubActivity } from "./github-activity"
import { SkillStack } from "./skill-stack"
import { skillCategories } from "@/lib/skills"
import { Reveal, RevealStagger } from "./reveal"

export function AboutMe() {
  return (
    <section className="mb-16 sm:mb-20 md:mb-24">
      <Reveal className="mb-6 sm:mb-8 md:mb-10">
        <div className="flex items-center gap-4">
          <span className="text-[var(--accent)] text-sm font-mono font-bold">004</span>
          <div className="h-px flex-1 bg-[var(--border)]" />
          <span className="text-xs font-mono text-[var(--fg-dim)] uppercase tracking-[0.15em]">
            about
          </span>
        </div>
      </Reveal>

      <Reveal className="mb-8 sm:mb-10 md:mb-12">
        <p className="text-[var(--fg)] text-[18px] sm:text-[20px] md:text-[22px] leading-relaxed max-w-2xl">
          I like trying out new tech the second it drops, and lately I&apos;ve been
          going deep on C++ and low-level systems.
        </p>
      </Reveal>

      <Reveal className="mb-10 sm:mb-12">
        <div className="grid sm:grid-cols-2 gap-x-10 gap-y-8 sm:gap-y-10">
          <div className="space-y-6">
            <div>
              <p className="text-[var(--fg-dim)] text-[11px] font-mono uppercase tracking-[0.15em] mb-2">
                contact & chat
              </p>
              <p className="text-[var(--fg-muted)] text-[14px] sm:text-[15px] leading-relaxed">
                For collabs or just to say hi:{' '}
                <a
                  href="https://discord.com/users/unionck"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent)] hover:underline font-medium"
                >
                  Discord
                </a>
              </p>
            </div>

            <div>
              <p className="text-[var(--fg-dim)] text-[11px] font-mono uppercase tracking-[0.15em] mb-2">
                current focus
              </p>
              <p className="text-[var(--fg-muted)] text-[13px] sm:text-[14px] leading-relaxed">
                Was bored with the web, so I started learning C++ properly. It
                turns out you can do a lot when you control the memory yourself.
              </p>
            </div>

            <div>
              <p className="text-[var(--fg-dim)] text-[11px] font-mono uppercase tracking-[0.15em] mb-3">
                now playing
              </p>
              <SpotifyPlayer />
            </div>
          </div>

          <div>
            <p className="text-[var(--fg-dim)] text-[11px] font-mono uppercase tracking-[0.15em] mb-3">
              stack
            </p>
            <SkillStack categories={skillCategories} />
          </div>
        </div>
      </Reveal>

      <div className="h-px bg-[var(--border)] mb-8 sm:mb-10" />

      <Reveal>
        <div>
          <p className="text-[var(--fg-dim)] text-[11px] font-mono uppercase tracking-[0.15em] mb-3">
            github activity
          </p>
          <GitHubActivity username="sudhanshu-bharti" />
        </div>
      </Reveal>
    </section>
  )
}
