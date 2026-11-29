/**
 * Christmas 2026 — door seed definitions used by the admin panel's "seed" action.
 * All copy is DRAFT (to be reviewed by Oliver before publishing).
 */
export type Accent = "cyan" | "purple" | "gold" | "emerald" | "rose";
export type DoorType = "offer" | "free" | "exclusive" | "digital" | "interactive" | "bonus";

export interface DoorSeed {
  day: number; doorType: DoorType; accent: Accent;
  titleSv: string; titleEn: string;
  subtitleSv: string; subtitleEn: string;
  bodySv: string; bodyEn: string;
  eyebrowSv: string; eyebrowEn: string;
  ctaLabelSv: string; ctaLabelEn: string;
  couponCode?: string; couponMaxUses?: number; couponValidDays?: number;
  requireEmail: "none" | "email";
}

const DOOR_SEEDS: DoorSeed[] = [
  {day:1,doorType:"offer",accent:"gold",eyebrowSv:"1 DEC",eyebrowEn:"1 DEC",titleSv:"15% på nya hemsidor",titleEn:"15% off new websites",subtitleSv:"Kickstarta december.",subtitleEn:"Kick off December.",bodySv:"Boka en ny hemsida i december och få 15% på projektavgiften. (Förslag)",bodyEn:"Book a new website in December and get 15% off. (Draft)",ctaLabelSv:"Begär offert",ctaLabelEn:"Request quote",couponCode:"JUL15",couponMaxUses:10,couponValidDays:31,requireEmail:"email"},
  {day:2,doorType:"free",accent:"cyan",eyebrowSv:"2 DEC",eyebrowEn:"2 DEC",titleSv:"Gratis webbgranskning",titleEn:"Free website audit",subtitleSv:"Personlig genomgång.",subtitleEn:"Personal review.",bodySv:"Skicka din URL och få konkreta tips. (Förslag)",bodyEn:"Send your URL and get concrete tips. (Draft)",ctaLabelSv:"Skicka URL",ctaLabelEn:"Send URL",requireEmail:"email"},
  {day:3,doorType:"digital",accent:"purple",eyebrowSv:"3 DEC",eyebrowEn:"3 DEC",titleSv:"Checklista: 27 punkter",titleEn:"Checklist: 27 points",subtitleSv:"PDF.",subtitleEn:"PDF.",bodySv:"Checklista för högkonverterande sajter.",bodyEn:"Checklist for high-converting sites.",ctaLabelSv:"Ladda ner",ctaLabelEn:"Download",requireEmail:"none"},
  {day:4,doorType:"interactive",accent:"emerald",eyebrowSv:"4 DEC",eyebrowEn:"4 DEC",titleSv:"Quiz: Digital mognad",titleEn:"Quiz: Digital maturity",subtitleSv:"3-minuters quiz.",subtitleEn:"3-minute quiz.",bodySv:"Få en personlig rekommendation.",bodyEn:"Get a personalised recommendation.",ctaLabelSv:"Starta",ctaLabelEn:"Start",requireEmail:"none"},
  {day:5,doorType:"exclusive",accent:"rose",eyebrowSv:"5 DEC",eyebrowEn:"5 DEC",titleSv:"3 platser: Prioriterad start",titleEn:"3 slots: Priority start",subtitleSv:"Hoppa före kön.",subtitleEn:"Jump the queue.",bodySv:"Säkra en projektstart i januari.",bodyEn:"Lock in a January project start.",ctaLabelSv:"Säkra plats",ctaLabelEn:"Claim slot",couponCode:"PRIORITY27",couponMaxUses:3,couponValidDays:2,requireEmail:"email"},
  {day:24,doorType:"offer",accent:"gold",eyebrowSv:"24 DEC",eyebrowEn:"24 DEC",titleSv:"Julafton: En överraskning",titleEn:"Christmas Eve: A surprise",subtitleSv:"Stor nyhet.",subtitleEn:"Big announcement.",bodySv:"Årets generösaste erbjudande.",bodyEn:"Our most generous offer.",ctaLabelSv:"Öppna",ctaLabelEn:"Open",requireEmail:"none"},
];
// Fill remaining days with minimal placeholders so admin seeding doesn't break
for (let d = 6; d <= 23; d++) {
  DOOR_SEEDS.push({day:d as any,doorType:"offer",accent:d%3===0?"purple":d%2===0?"cyan":"emerald",eyebrowSv:`${d} DEC`,eyebrowEn:`${d} DEC`,titleSv:`Lucka ${d}`,titleEn:`Door ${d}`,subtitleSv:"",subtitleEn:"",bodySv:"(Innehåll kommer)",bodyEn:"(Content coming)",ctaLabelSv:"Läs mer",ctaLabelEn:"Learn more",requireEmail:"email"} as any);
}
DOOR_SEEDS.sort((a,b)=>a.day-b.day);
export { DOOR_SEEDS };
