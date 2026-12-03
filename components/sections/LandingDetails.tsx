"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/components/ui/LanguageContext";

type LocalTime = { hour: string; minute: string; part: "morning" | "afternoon" | "evening" };

function getStockholmTime(): LocalTime {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Stockholm",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  const hour = Number(value("hour"));
  return {
    hour: value("hour"),
    minute: value("minute"),
    part: hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening",
  };
}

const notes = {
  en: [
    { part: "morning" as const, title: "A quiet hello from Stockholm.", copy: "The city is waking up. So is your workspace." },
    { part: "afternoon" as const, title: "Good afternoon from Stockholm.", copy: "A little room for your next clear thought." },
    { part: "evening" as const, title: "A calm evening in Stockholm.", copy: "The day can wait. Your ideas are still welcome here." },
  ],
  sv: [
    { part: "morning" as const, title: "En stilla hälsning från Stockholm.", copy: "Staden vaknar. Och din arbetsyta." },
    { part: "afternoon" as const, title: "God eftermiddag från Stockholm.", copy: "Lite utrymme för nästa tydliga tanke." },
    { part: "evening" as const, title: "En lugn kväll i Stockholm.", copy: "Dagen kan vänta. Dina idéer är fortfarande välkomna här." },
  ],
};

/**
 * Three small human details, without turning the product into a greeting card:
 * a live Stockholm clock, a time-aware note, and a one-line founding principle.
 */
export default function LandingDetails() {
  const { lang } = useLang();
  const sv = lang === "sv";
  const [time, setTime] = useState<LocalTime | null>(null);

  useEffect(() => {
    setTime(getStockholmTime());
    const timer = window.setInterval(() => setTime(getStockholmTime()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const note = notes[lang].find((item) => item.part === time?.part) ?? notes[lang][1];

  return (
    <div className="landing-details" data-landing-details>
      <div className="landing-detail-time" title={sv ? "Aktuell tid i Stockholm" : "Current time in Stockholm"}>
        <span className="landing-detail-dot" aria-hidden="true" />
        <span>STOCKHOLM</span>
        <time dateTime={time ? `${time.hour}:${time.minute}` : undefined}>
          {time ? `${time.hour}:${time.minute}` : "--:--"}
        </time>
        <span className="sr-only">{sv ? "lokal tid i Stockholm" : "local time in Stockholm"}</span>
      </div>
      <div className="landing-detail-note">
        <p>{note.title}</p>
        <span>{note.copy}</span>
      </div>
      <div className="landing-detail-principle">
        <span aria-hidden="true">↳</span>
        <p>
          {sv
            ? "Byggt först i Sverige. Formgivet för lugnt, meningsfullt arbete."
            : "Built first in Sweden. Shaped for calm, meaningful work."}
        </p>
      </div>
    </div>
  );
}
