export type SkyPhase = "light" | "sunset" | "dark"

export const PHASES: SkyPhase[] = ["light", "sunset", "dark"]

export const PHASE_LABEL: Record<SkyPhase, string> = {
  light: "by day",
  sunset: "at dusk",
  dark: "tonight",
}

export const phaseForHour = (h: number): SkyPhase =>
  h >= 6 && h < 17 ? "light" : h >= 17 && h < 19 ? "sunset" : "dark"

export const istHour = (d: Date = new Date()): number =>
  Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hour12: false,
    }).format(d),
  ) % 24

// Runs in <head> before paint, so it must be self-contained; keep the hours in sync with phaseForHour.
export const PHASE_SCRIPT = `(function(){try{var h=Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",hour12:false}).format(new Date()))%24;document.documentElement.dataset.sky=h>=6&&h<17?"light":h>=17&&h<19?"sunset":"dark"}catch(e){document.documentElement.dataset.sky="light"}})()`

export const istDigits = (d: Date = new Date()): string =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false })
    .format(d)
    .replace(":", "")
    .replace(/^24/, "00")
