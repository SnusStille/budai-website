"use client";

/**
 * SolutionDemoCard — picks and shows the right interactive mini-demo
 * based on project_category. Pure CSS previews, clearly labelled as
 * "example of what a deliverable in this category could look like".
 */
import { WebsiteDemo, WebAppDemo, GameDemo, RobloxDemo, AutomationDemo } from "./SolutionDemos";

const TITLES_SV: Record<string, string> = {
  website: "Företagswebbplats",
  web_application: "Dashboard / webbapp",
  saas_platform: "SaaS-tjänst",
  mobile_app: "Mobilapp",
  ai_service: "AI-automation",
  automation: "Arbetsflöde",
  integration: "Integration",
  ecommerce: "Butik",
  booking_system: "Bokningssystem",
  game_development: "Spel",
  fivem: "FiveM-server",
  roblox: "Roblox-spel",
};
const TITLES_EN: Record<string, string> = {
  website: "Business website",
  web_application: "Dashboard / web app",
  saas_platform: "SaaS service",
  mobile_app: "Mobile app",
  ai_service: "AI automation",
  automation: "Workflow",
  integration: "Integration",
  ecommerce: "Store",
  booking_system: "Booking system",
  game_development: "Game",
  fivem: "FiveM server",
  roblox: "Roblox game",
};

export default function SolutionDemoCard({
  category,
  lang,
  onExplore,
}: {
  category: string;
  lang: "sv" | "en";
  onExplore?: () => void;
}) {
  const isSv = lang === "sv";
  const title = (isSv ? TITLES_SV : TITLES_EN)[category] || category;
  const conceptLabel = isSv ? "Koncept · exempel" : "Concept · example";
  const exploreLabel = isSv ? "Prata med BudAI om detta" : "Talk to BudAI about this";
  const handleExplore = onExplore || (() => {});

  const demoProps = { onExplore: handleExplore, exploreLabel, conceptLabel, title, lang };

  switch (category) {
    case "roblox":
      return <RobloxDemo {...demoProps} />;
    case "fivem":
    case "game_development":
      return <GameDemo {...demoProps} />;
    case "ai_service":
    case "automation":
    case "integration":
      return <AutomationDemo {...demoProps} />;
    case "website":
    case "ecommerce":
    case "booking_system":
      return <WebsiteDemo {...demoProps} />;
    case "web_application":
    case "saas_platform":
    case "mobile_app":
    default:
      return <WebAppDemo {...demoProps} />;
  }
}
