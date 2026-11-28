"use client";

/**
 * ProactiveInsights - "BudAI noticed" premium card.
 * Surfaces 1-2 high-signal observations with WHY they matter and HOW
 * to address them, computed client-side from profile content.
 */
import { useMemo } from "react";
import { motion } from "framer-motion";
import { Lightbulb, Target, ShieldCheck, TrendingUp, Users, ArrowRight } from "lucide-react";

interface Profile {
  key_features?: string[];
  suggested_features?: string[];
  business_risks?: string[];
  technical_risks?: string[];
  project_category?: string | null;
}

interface Insight {
  id: string;
  icon: React.ReactNode;
  tone: "opportunity" | "warning" | "info";
  titleSv: string;
  titleEn: string;
  whySv: string;
  whyEn: string;
  actionSv: string;
  actionEn: string;
}

function detectInsights(p: Profile): Insight[] {
  const allText = [
    ...(p.key_features || []),
    ...(p.suggested_features || []),
    ...(p.business_risks || []),
    ...(p.technical_risks || []),
  ].join(" ").toLowerCase();
  const cat = p.project_category || "";
  const insights: Insight[] = [];

  const mentions = (...words: string[]) =>
    words.some((w) => allText.includes(w.toLowerCase()));

  if (
    (mentions("bok", "book", "tidsbok", "schema", "scheduling") || cat === "booking_system") &&
    !mentions("påminn", "reminder", "calendar sync", "google calendar", "outlook")
  ) {
    insights.push({
      id: "booking-reminders",
      icon: <Target size={13} aria-hidden />,
      tone: "opportunity",
      titleSv: "Automatiska påminnelser minskar uteblivna besök med upp till 40%",
      titleEn: "Automated reminders reduce no-shows by up to 40%",
      whySv: "När kunder väljer tid men inte får en automatisk SMS/email-påminnelse uteblir i genomsnitt 15–25% av besöken.",
      whyEn: "When customers book a time but get no automated reminder, 15–25% of appointments are typically missed.",
      actionSv: "Överväg att lägga till automatiska påminnelser 24h och 2h innan besöket, samt synk mot Google/Outlook.",
      actionEn: "Consider adding automated reminders 24h and 2h before, plus Google/Outlook sync.",
    });
  }

  if (
    mentions("använd", "user", "konto", "account", "inlogg", "login", "auth", "profil") &&
    !mentions("gdpr", "data deletion", "consent", "samtycke", "säkerhet", "security", "kryptering", "encryption")
  ) {
    insights.push({
      id: "gdpr-data",
      icon: <ShieldCheck size={13} aria-hidden />,
      tone: "warning",
      titleSv: "Användardata utan GDPR-strategi är en juridisk risk",
      titleEn: "User data without a GDPR plan is a legal risk",
      whySv: "När ni lagrar användarkonton, personuppgifter eller betalinformation krävs tydlig datahantering, raderingsrutiner och kryptering.",
      whyEn: "Storing user accounts, personal data or payment info requires compliant handling, deletion routines, and encryption.",
      actionSv: "Vi rekommenderar att vi tidigt bygger in databorttag, kryptering och en enkel samtyckeshantering.",
      actionEn: "We recommend baking in data deletion, encryption, and simple consent handling early.",
    });
  }

  if (
    (cat === "ecommerce" || mentions("betal", "payment", "checkout", "kundvagn", "cart", "butik", "store", "shop")) &&
    !mentions("analytics", "spår", "track", "mät", "konvertering", "conversion", "retention", "reviews", "recension")
  ) {
    insights.push({
      id: "ecom-analytics",
      icon: <TrendingUp size={13} aria-hidden />,
      tone: "opportunity",
      titleSv: "Utan analytics går mycket av intäktspotentialen förlorad",
      titleEn: "Without analytics, much revenue potential is lost",
      whySv: "E-handlare som mäter trattdata, övergivna kundvagnar och kundens livstidsvärde ökar vanligtvis intäkterna med 20–40%.",
      whyEn: "E-commerce stores that track funnel data, abandoned carts and LTV typically grow revenue by 20–40%.",
      actionSv: "Bygg in GA4, kundåterkoppling och övergivna-vagn-email från start.",
      actionEn: "Build in GA4, customer feedback and abandoned-cart emails from the start.",
    });
  }

  if (
    (cat === "web_application" || cat === "saas_platform" || cat === "mobile_app") &&
    !mentions("onboard", "introduktion", "tutorial", "hjälp", "walkthrough", "first-time", "guidad")
  ) {
    insights.push({
      id: "onboarding",
      icon: <Users size={13} aria-hidden />,
      tone: "opportunity",
      titleSv: "Dålig onboarding får många användare att inte komma tillbaka",
      titleEn: "Poor onboarding causes many users not to return",
      whySv: "För komplexa produkter är det första besöket avgörande — en guidad onboarding dubblar ofta aktiveringsgraden.",
      whyEn: "For complex products, the first visit is critical — guided onboarding often doubles activation rates.",
      actionSv: "Överväg en progressiv onboarding med tooltips, tomma tillstånd och progressiva avslöjanden.",
      actionEn: "Consider progressive onboarding with tooltips, empty states and progressive disclosure.",
    });
  }

  if (
    !mentions("analytics", "feedback", "återkoppling", "mät", "track", "kpi", "nyckeltal") &&
    (cat === "web_application" || cat === "saas_platform" || cat === "ai_service" || cat === "booking_system" || cat === "ecommerce")
  ) {
    insights.push({
      id: "feedback-loops",
      icon: <Lightbulb size={13} aria-hidden />,
      tone: "info",
      titleSv: "Bygg in en återkopplingsloop från dag ett",
      titleEn: "Build a feedback loop from day one",
      whySv: "Produkter utan inbyggd feedback tar ofta 6 månader längre tid att nå produkt-marknadsanpassning.",
      whyEn: "Products without built-in feedback loops commonly take 6 months longer to reach product-market fit.",
      actionSv: "En enkel 'Var det här till hjälp?'-knapp eller ett kort NPS-formulär ger er data att fatta bättre beslut.",
      actionEn: "A simple 'Was this helpful?' button or short NPS survey gives you the data to make better decisions.",
    });
  }

  return insights;
}

export default function ProactiveInsights({
  profile,
  lang,
  onDiscuss,
}: {
  profile: Profile;
  lang: "sv" | "en";
  onDiscuss?: (text: string) => void;
}) {
  const isSv = lang === "sv";
  const insights = useMemo(() => detectInsights(profile).slice(0, 2), [profile]);

  if (insights.length === 0) return null;

  return (
    <div className="proactive-insights">
      <div className="pi-head">
        <Lightbulb size={12} aria-hidden style={{ color: "#fbbf24" }} />
        <span>{isSv ? "BudAI noterade" : "BudAI noticed"}</span>
      </div>
      <div className="pi-list">
        {insights.map((ins, i) => (
          <motion.div
            key={ins.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 + i * 0.15 }}
            className={`pi-card pi-${ins.tone}`}
          >
            <div className="pi-card-icon">{ins.icon}</div>
            <div className="pi-card-body">
              <h5>{isSv ? ins.titleSv : ins.titleEn}</h5>
              <p className="pi-why">
                <strong>{isSv ? "Varför det spelar roll:" : "Why it matters:"}</strong>{" "}
                {isSv ? ins.whySv : ins.whyEn}
              </p>
              <p className="pi-action">
                <strong>{isSv ? "Så här kan vi lösa det:" : "How we'd address it:"}</strong>{" "}
                {isSv ? ins.actionSv : ins.actionEn}
              </p>
              {onDiscuss && (
                <button
                  type="button"
                  className="pi-discuss"
                  onClick={() => onDiscuss(isSv ? `Berätta mer om: "${ins.titleSv}"` : `Tell me more: "${ins.titleEn}"`)}
                >
                  {isSv ? "Prata om detta" : "Talk about this"}
                  <ArrowRight size={11} aria-hidden />
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
