/** Four stages recovered from BudAI 43f44c9; memory copy reflects the current product. */
export const ORIGINAL_BRAIN_STAGES = [
  {
    sv: { title: "Skriv", body: "Gör ett första utkast av dina anteckningar.", preview: "Mejlutkast", result: "Vill du testa bokningsappen på fredag?" },
    en: { title: "Write", body: "Turn rough notes into a first draft.", preview: "Email draft", result: "Would you try the booking app on Friday?" },
  },
  {
    sv: { title: "Minne", body: "Välj vad BudAI ska komma ihåg.", preview: "Sparad preferens", result: "Håll testinstruktionerna korta." },
    en: { title: "Memory", body: "Control what BudAI remembers.", preview: "Saved preference", result: "Keep test instructions short." },
  },
  {
    sv: { title: "Beslut", body: "Sammanfatta alternativen och välj nästa steg.", preview: "Nästa steg", result: "Bjud in tre personer till första testet." },
    en: { title: "Decide", body: "Summarize your options and pick the next step.", preview: "Next step", result: "Invite three people to the first test." },
  },
  {
    sv: { title: "Röst & syn", body: "Prata med BudAI eller ladda upp en bild.", preview: "Bild bifogad", result: "Kan du läsa av tiderna på skissen?" },
    en: { title: "Voice & vision", body: "Talk to BudAI or upload an image.", preview: "Image attached", result: "Can you read the time slots in this sketch?" },
  },
];

export const BRAIN_STAGE_BOUNDARIES = [0.09, 0.215, 0.34, 0.465, 0.6, 0.765] as const;
