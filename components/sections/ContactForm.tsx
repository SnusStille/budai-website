"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, Send, Sparkles } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import { trackBusinessEvent } from "@/lib/analytics/events";

const field = "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-muted/70 focus:border-accent-cyan/50 focus:outline-none focus:ring-1 focus:ring-accent-cyan/30";
const subjects = [
  ["General enquiry", "Allmän förfrågan"], ["BudAI access", "Åtkomst till BudAI"],
  ["AI development project", "AI-utvecklingsprojekt"], ["Automation", "Automatisering"],
  ["Partnership", "Samarbete"], ["Support", "Support"], ["Other", "Annat"],
] as const;

type FormState = "idle" | "sending" | "sent" | "error";

interface PendingProject {
  title?: string;
  summary?: string;
  score?: number;
  at?: string;
}

export default function ContactForm() {
  const { lang } = useLang();
  const sv = lang === "sv";
  const [pending, setPending] = useState<PendingProject | null>(null);
  const [carePlan, setCarePlan] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("labs:pendingProject");
      if (raw) {
        const data = JSON.parse(raw) as PendingProject;
        setPending(data);
      }
    } catch { /* ignore */ }
    // Read ?plan= from URL (from Care Tiers CTA)
    try {
      const params = new URLSearchParams(window.location.search);
      const plan = params.get("plan");
      if (plan && ["essentials", "growth", "partner"].includes(plan)) {
        setCarePlan(plan);
      }
    } catch { /* ignore */ }
  }, []);

  const buildPrefilledMessage = () => {
    if (!pending) return "";
    const parts: string[] = [];
    if (pending.title) {
      parts.push(sv ? `Projekt: ${pending.title}` : `Project: ${pending.title}`);
    }
    if (pending.summary) {
      parts.push(pending.summary);
    }
    if (typeof pending.score === "number") {
      parts.push(sv
        ? `\n(Denna förfrågan kommer från Stilledev Labs, brief ${pending.score}% komplett.)`
        : `\n(This enquiry comes from Stilledev Labs, brief ${pending.score}% complete.)`);
    }
    return parts.join("\n\n") + "\n\n";
  };

  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    subject: pending ? (sv ? "AI-utvecklingsprojekt" : "AI development project") : "General enquiry",
    message: "",
    consent: false,
    website: "",
    includeBrief: true,
  });

  // Set message after mount so pending data is available
  useEffect(() => {
    if ((pending || carePlan) && !form.message) {
      const planLines: Record<string, { sv: string; en: string }> = {
        essentials: { sv: "Jag är intresserad av BudAI Care Essentials (2 490 kr/mån).", en: "I'm interested in BudAI Care Essentials (€249/mo)." },
        growth: { sv: "Jag är intresserad av BudAI Care Growth (7 900 kr/mån).", en: "I'm interested in BudAI Care Growth (€790/mo)." },
        partner: { sv: "Jag är intresserad av BudAI Care Partner (från 19 000 kr/mån).", en: "I'm interested in BudAI Care Partner (from €1,900/mo)." },
      };
      const planLine = carePlan ? (sv ? planLines[carePlan]?.sv : planLines[carePlan]?.en) + "\n\n" : "";
      setForm((f) => ({
        ...f,
        subject: carePlan ? (sv ? "Care / månadsavtal" : "Care / retainer") : (sv ? "AI-utvecklingsprojekt" : "AI development project"),
        message: planLine + buildPrefilledMessage(),
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending, carePlan, sv]);

  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState("");
  const set = (key: string) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const target = event.target;
    setForm((current) => ({ ...current, [key]: target.type === "checkbox" ? (target as HTMLInputElement).checked : target.value }));
  };

  const toggleIncludeBrief = () => {
    setForm((f) => {
      const including = !f.includeBrief;
      const base = buildPrefilledMessage();
      return {
        ...f,
        includeBrief: including,
        message: including
          ? base + (f.message.startsWith(base) ? f.message.slice(base.length) : f.message)
          : f.message.startsWith(base) ? f.message.slice(base.length) : f.message,
      };
    });
  };

  const dismissPending = () => {
    try { localStorage.removeItem("labs:pendingProject"); } catch { /* ignore */ }
    setPending(null);
    setForm((f) => ({ ...f, message: "" }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          // Let the API know this came from Labs with project context
          source: pending ? "labs" : (carePlan ? "labs" : "contact_page"),
          project_title: pending?.title || undefined,
          project_score: pending?.score || undefined,
          care_plan: carePlan || undefined,
        }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string; dev?: boolean; stored?: boolean };
      if (response.ok && result.dev && result.stored !== true) {
        setError(sv ? "Det lokala testläget sparar inte förfrågningar, så meddelandet skickades inte." : "The local preview cannot store enquiries, so this message was not sent.");
        setState("error");
        return;
      }
      if (response.ok) {
        trackBusinessEvent("contact_form_submitted");
        try { localStorage.removeItem("labs:pendingProject"); } catch { /* ignore */ }
        setState("sent");
        return;
      }
      setError(response.status === 429
        ? (sv ? "För många försök. Prova igen senare." : "Too many submissions. Please try again later.")
        : result.error === "not_configured"
          ? (sv ? "Formuläret är tillfälligt otillgängligt." : "The form is temporarily unavailable.")
          : (sv ? "Formuläret kunde inte skickas. Försök igen." : "The form could not be submitted. Please try again."));
      setState("error");
    } catch {
      setError(sv ? "Nätverksfel. Försök igen." : "Network error. Please try again.");
      setState("error");
    }
  };

  if (state === "sent") return (
    <div className="rounded-2xl border border-accent-green/25 bg-accent-green/10 p-6 text-center" role="status" aria-live="polite">
      <CheckCircle2 className="mx-auto mb-3 h-8 w-8 text-accent-green" />
      <h2 className="font-semibold">{sv ? "Meddelande mottaget" : "Message received"}</h2>
      <p className="mt-1 text-sm text-muted">{sv ? "Tack — din förfrågan har sparats så att vi kan följa upp den. Vi återkommer inom 24 arbets­timmar." : "Thanks — your enquiry has been saved so we can follow up. We'll be in touch within 24 working hours."}</p>
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 sm:p-6">
      {carePlan && !pending && (
        <div className="flex items-start gap-3 rounded-xl border border-[#fbbf24]/20 bg-[#fbbf24]/5 p-3 text-sm">
          <Sparkles className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#fbbf24]" aria-hidden />
          <div>
            <p className="font-medium text-white">
              {sv
                ? `Intresserad av ${carePlan === "essentials" ? "Essentials" : carePlan === "growth" ? "Growth" : "Partner"}-paketet`
                : `Interested in the ${carePlan === "essentials" ? "Essentials" : carePlan === "growth" ? "Growth" : "Partner"} plan`}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {sv ? "Vi har förifyllt ämnet — berätta gärna mer om din verksamhet så återkommer vi med detaljer." : "We've pre-selected the subject — tell us about your business and we'll follow up with details."}
            </p>
          </div>
        </div>
      )}
      {pending && (
        <div className="flex items-start gap-3 rounded-xl border border-accent-cyan/20 bg-accent-cyan/5 p-3 text-sm">
          <Sparkles className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent-cyan" aria-hidden />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-white">
              {sv ? "Vi har din projektbrief från Labs" : "We have your project brief from Labs"}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {pending.title ? `"${pending.title}"` : ""}
              {typeof pending.score === "number" ? ` · ${pending.score}% komplett` : ""}
            </p>
            <label className="mt-2 flex items-center gap-2 text-xs text-muted/90">
              <input
                type="checkbox"
                checked={form.includeBrief}
                onChange={toggleIncludeBrief}
                className="accent-[#00e5ff]"
              />
              {sv ? "Bifoga projektsammanfattningen i meddelandet" : "Include the project summary in the message"}
            </label>
          </div>
          <button
            type="button"
            onClick={dismissPending}
            className="text-xs text-muted/60 hover:text-white/80"
            aria-label={sv ? "Ta bort" : "Dismiss"}
          >
            ×
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm"><span className="mb-1.5 block text-white/80">{sv ? "Namn" : "Name"} *</span><input required maxLength={120} className={field} value={form.name} onChange={set("name")} autoComplete="name" placeholder={sv ? "Ditt namn" : "Your name"} /></label>
        <label className="block text-sm"><span className="mb-1.5 block text-white/80">{sv ? "E-post" : "Email"} *</span><input required type="email" maxLength={254} className={field} value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@company.se" /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm"><span className="mb-1.5 block text-white/80">{sv ? "Företag" : "Company"}</span><input maxLength={160} className={field} value={form.company} onChange={set("company")} autoComplete="organization" placeholder={sv ? "Valfritt" : "Optional"} /></label>
        <label className="block text-sm"><span className="mb-1.5 block text-white/80">{sv ? "Ämne" : "Subject"}</span><select className={field} value={form.subject} onChange={set("subject")}>{subjects.map(([value, svLabel]) => <option key={value} value={value}>{sv ? svLabel : value}</option>)}</select></label>
      </div>
      <label className="block text-sm"><span className="mb-1.5 block text-white/80">{sv ? "Meddelande" : "Message"} *</span><textarea required rows={pending ? 8 : 6} maxLength={5000} className={field} value={form.message} onChange={set("message")} placeholder={sv ? "Hur kan vi hjälpa dig?" : "How can we help?"} /></label>
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" name="website" value={form.website} onChange={set("website")} />
      <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted"><input required type="checkbox" checked={form.consent} onChange={set("consent")} className="mt-0.5 accent-[#00e5ff]" />{sv ? "Jag godkänner att Stilledev behandlar mina kontaktuppgifter och mitt meddelande för att besvara förfrågan, enligt integritetspolicyn. *" : "I agree that Stilledev may process my contact details and message to answer this enquiry, as described in the privacy policy. *"}</label>
      {error && <div className="rounded-lg border border-red-400/25 bg-red-400/10 px-3 py-2 text-sm text-red-200" role="alert">{error}</div>}
      <button type="submit" disabled={state === "sending"} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-purple px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"><Send className="h-4 w-4" />{state === "sending" ? (sv ? "Skickar…" : "Sending…") : (sv ? "Skicka meddelande" : "Send message")}</button>
    </form>
  );
}
