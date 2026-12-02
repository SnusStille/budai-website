"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Monitor, Sparkles } from "lucide-react";

/** An acknowledgement, not an access restriction: Playground remains usable on phones. */
export default function PhoneDesktopNotice({ sv, changeLanguage, onConfirm }: {
  sv: boolean;
  changeLanguage: (language: "sv" | "en") => void;
  onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    confirm.current?.focus({ preventScroll: true });
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !dialog.current) return;
      const controls = Array.from(dialog.current.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.current.contains(document.activeElement))) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.current.contains(document.activeElement))) {
        event.preventDefault(); first?.focus();
      }
    };
    const keepFocus = (event: FocusEvent) => {
      if (dialog.current && !dialog.current.contains(event.target as Node)) confirm.current?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", trap);
    document.addEventListener("focusin", keepFocus);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", trap);
      document.removeEventListener("focusin", keepFocus);
    };
  }, []);

  return (
    <div className="desktop-notice-overlay">
      <div ref={dialog} className="desktop-notice" role="dialog" aria-modal="true" aria-labelledby="desktop-notice-title" aria-describedby="desktop-notice-description">
        <div className="desktop-notice-top">
          <span>BUDAI <i /> {sv ? "MOBIL" : "MOBILE"}</span>
          <div className="phone-languages" role="group" aria-label={sv ? "Välj språk" : "Choose language"}>
            <button type="button" onClick={() => changeLanguage("sv")} aria-pressed={sv}>SV</button>
            <button type="button" onClick={() => changeLanguage("en")} aria-pressed={!sv}>EN</button>
          </div>
        </div>
        <div className="desktop-notice-art" aria-hidden="true">
          <div className="desktop-notice-orbit orbit-one" /><div className="desktop-notice-orbit orbit-two" />
          <div className="desktop-notice-screen"><Monitor size={42} strokeWidth={1.15} /><Sparkles size={15} className="desktop-notice-spark" /></div>
          <span className="desktop-notice-coordinate">SV / EN · READY</span>
        </div>
        <div className="desktop-notice-body">
          <p className="desktop-notice-kicker">{sv ? "SAMMA BUDAI · I DIN HAND" : "THE SAME BUDAI · IN YOUR HAND"}</p>
          <h2 id="desktop-notice-title">{sv ? <>Helheten.<br /><em>I fickformat.</em></> : <>The full picture.<br /><em>Pocket size.</em></>}</h2>
          <p id="desktop-notice-description">{sv ? "Den kompletta berättelsen är bäst på dator. Playground är redo här — med samma AI och ditt konto när du loggar in." : "The full interactive story is best on desktop. The Playground is ready here — with the same AI and your account when you sign in."}</p>
          <div className="desktop-notice-facts">
            <div><span>{sv ? "Hela upplevelsen" : "Full experience"}</span><strong>{sv ? "Dator" : "Desktop"}</strong></div>
            <div><span>Playground</span><strong>{sv ? "Redo här" : "Ready here"}</strong></div>
          </div>
          <button ref={confirm} className="desktop-notice-confirm" type="button" onClick={onConfirm}>{sv ? "Fortsätt till Playground" : "Continue to Playground"}<ArrowRight size={18} aria-hidden="true" /></button>
          <p className="desktop-notice-after">{sv ? "INGET KONTO BEHÖVS FÖR ATT BÖRJA" : "NO ACCOUNT NEEDED TO START"} <span>↗</span></p>
        </div>
      </div>
    </div>
  );
}
