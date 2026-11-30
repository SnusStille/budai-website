"use client";
import { LIMITS } from "@/lib/limits";
import { readConsent } from "@/lib/consent";
import { KEYBOARD_OVERLAP_THRESHOLD_PX, keyboardOverlap } from "@/lib/playground/viewport";

import SignalWorkflows from "@/components/experience/SignalWorkflows";

import VoiceOrb from "@/components/ui/VoiceOrb";
import Routines from "@/components/ui/Routines";
import DailyUsageMeter from "@/components/ui/DailyUsageMeter";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
  type ChangeEvent,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import {
  Send,
  User,
  StopCircle,
  Maximize2,
  Minimize2,
  X,
  Trash2,
  Plus,
  PanelLeft,
  ImagePlus,
  Mic,
  MicOff,
  LogIn,
  LogOut,
  BrainCircuit,
  Download,
  Wand2,
  Shield,
  Search,
  Pencil,
  Check,
  RotateCcw,
  AlertCircle,
  Sparkles,
  Eye,
  EyeOff,
  Clock,
  MessageSquarePlus,
  RefreshCw,
  Copy,
  ListTodo,
  Dices,
  PanelRightClose,
  PanelRight,
  FileDown,
  GripHorizontal,
  ThumbsUp,
  ThumbsDown,
  Share2,
  Settings2,
  ChevronDown,
  Command,
} from "lucide-react";
import PlaygroundArrival from "@/components/experience/PlaygroundArrival";
import BudAIWordmark from "@/components/ui/BudAIWordmark";
import BudAILogo from "@/components/ui/BudAILogo";
import AssistantMark from "@/components/ui/AssistantMark";
import { useLang } from "@/components/ui/LanguageContext";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  type ChatMessage,
  type Conversation,
  type MemoryItem,
  type AiActivity,
  type AttachmentDraft,
  type Mode,
  newId,
  titleFromMessages,
  memoryToPromptBlock,
  looksLikeImageGen,
} from "@/lib/playground/types";
import {
  loadLocalConversations,
  deleteLocalConversation,
  persistLocalMessages,
  loadSettings,
  saveSettings,
} from "@/lib/playground/localStore";
import * as cloud from "@/lib/playground/cloudStore";
import { MAX_PLAYGROUND_MESSAGE_CHARS, MAX_PLAYGROUND_HISTORY_MESSAGES, prepareHistory } from "@/lib/playground/messageBudget";
import { type WorkspaceDraft, readWorkspaceDraft, saveWorkspaceDraft, deleteWorkspaceDraft } from "@/lib/playground/workspaceStore";

/* ─── helpers ─────────────────────────────────────────── */

function renderInlineMd(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /(\*\*.+?\*\*|`.+?`|\*[^*\s][^*]*?\*|\[[^\]]+\]\((?:https?:\/\/|mailto:)[^)\s]+\))/g;
  return text.split(pattern).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**"))
      return (
        <strong key={`${keyPrefix}-b-${i}`} className="text-white font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    if (part.startsWith("`") && part.endsWith("`"))
      return (
        <code
          key={`${keyPrefix}-c-${i}`}
          className="px-1 py-0.5 rounded bg-white/10 text-accent-cyan text-[0.9em] font-mono"
        >
          {part.slice(1, -1)}
        </code>
      );
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2)
      return (
        <em key={`${keyPrefix}-em-${i}`} className="italic text-white/95">
          {part.slice(1, -1)}
        </em>
      );
    const linkMatch = part.match(/^\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^)\s]+)\)$/);
    if (linkMatch)
      return (
        <a
          key={`${keyPrefix}-a-${i}`}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-cyan underline decoration-accent-cyan/40 underline-offset-2 hover:text-white transition-colors"
        >
          {linkMatch[1]}
        </a>
      );
    return <span key={`${keyPrefix}-t-${i}`}>{part}</span>;
  });
}

function renderTextBlock(text: string, keyPrefix: string): ReactNode {
  const lines = text.split("\n");
  const nodes: ReactNode[] = [];
  let listBuf: { ordered: boolean; items: string[] } | null = null;

  const flushList = () => {
    if (!listBuf || !listBuf.items.length) {
      listBuf = null;
      return;
    }
    const Tag = listBuf.ordered ? "ol" : "ul";
    const cls = listBuf.ordered
      ? "list-decimal pl-5 my-2 space-y-1 text-white/90"
      : "list-disc pl-5 my-2 space-y-1 text-white/90";
    nodes.push(
      <Tag key={`${keyPrefix}-list-${nodes.length}`} className={cls}>
        {listBuf.items.map((it, i) => (
          <li key={i} className="leading-relaxed">
            {renderInlineMd(it, `${keyPrefix}-li-${i}`)}
          </li>
        ))}
      </Tag>
    );
    listBuf = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (
      raw.trim().startsWith("|") &&
      raw.trim().endsWith("|") &&
      i + 1 < lines.length &&
      /^\s*\|[\s:-]+\|/.test(lines[i + 1])
    ) {
      flushList();
      const parseRow = (r: string) =>
        r
          .trim()
          .slice(1, -1)
          .split("|")
          .map((c) => c.trim());
      const headers = parseRow(raw);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|") && lines[i].trim().endsWith("|")) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      i--;
      nodes.push(
        <div
          key={`${keyPrefix}-tbl-${i}`}
          className="my-2.5 overflow-x-auto rounded-xl border border-white/10 bg-black/35"
        >
          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.04]">
                {headers.map((h, hi) => (
                  <th key={hi} className="px-3 py-2 font-semibold text-accent-cyan">
                    {renderInlineMd(h, `${keyPrefix}-th-${hi}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri} className="border-b border-white/[0.05] last:border-0">
                  {r.map((cell, ci) => (
                    <td key={ci} className="px-3 py-2 text-white/85 align-top">
                      {renderInlineMd(cell, `${keyPrefix}-td-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }
    const bullet = raw.match(/^\s*[-*•]\s+(.+)$/);
    const numbered = raw.match(/^\s*(\d+)[.)]\s+(.+)$/);
    const heading = raw.match(/^#{1,3}\s+(.+)$/);
    const quote = raw.match(/^>\s?(.*)$/);

    if (bullet) {
      if (!listBuf || listBuf.ordered) {
        flushList();
        listBuf = { ordered: false, items: [] };
      }
      listBuf.items.push(bullet[1]);
      continue;
    }
    if (numbered) {
      if (!listBuf || !listBuf.ordered) {
        flushList();
        listBuf = { ordered: true, items: [] };
      }
      listBuf.items.push(numbered[2]);
      continue;
    }
    flushList();

    if (heading) {
      nodes.push(
        <div
          key={`${keyPrefix}-h-${i}`}
          role="heading"
          aria-level={(raw.match(/^#{1,3}/)?.[0].length ?? 1) + 2}
          className="font-semibold text-white mt-2 mb-1 tracking-tight"
        >
          {renderInlineMd(heading[1], `${keyPrefix}-h-${i}`)}
        </div>
      );
      continue;
    }
    if (quote) {
      nodes.push(
        <div
          key={`${keyPrefix}-q-${i}`}
          className="border-l-2 border-accent-cyan/40 pl-3 my-1.5 text-muted italic"
        >
          {renderInlineMd(quote[1], `${keyPrefix}-q-${i}`)}
        </div>
      );
      continue;
    }
    if (raw.trim() === "") {
      nodes.push(<div key={`${keyPrefix}-sp-${i}`} className="h-2" />);
      continue;
    }
    nodes.push(
      <div key={`${keyPrefix}-p-${i}`} className="leading-relaxed">
        {renderInlineMd(raw, `${keyPrefix}-p-${i}`)}
      </div>
    );
  }
  flushList();
  return <div className="space-y-0.5">{nodes}</div>;
}

const SLASH = [
  { cmd: "/summarize", d: ["Summarize", "Sammanfatta"], en: "Summarize this in 3 bullet points:\n\n", sv: "Sammanfatta detta i tre punkter:\n\n" },
  { cmd: "/email", d: ["Write an email", "Skriv ett mejl"], en: "Write a short, friendly email about: ", sv: "Skriv ett kort, vänligt mejl om: " },
  { cmd: "/plan", d: ["Make a plan", "Gör en plan"], en: "Make a clear step-by-step plan for: ", sv: "Gör en tydlig steg-för-steg-plan för: " },
  { cmd: "/translate", d: ["Translate", "Översätt"], en: "Translate this to Swedish, keep the tone:\n\n", sv: "Översätt detta till engelska, behåll tonen:\n\n" },
  { cmd: "/table", d: ["Make a table", "Gör en tabell"], en: "Turn this into a clear table:\n\n", sv: "Gör om detta till en tydlig tabell:\n\n" },
  { cmd: "/explain", d: ["Explain simply", "Förklara enkelt"], en: "Explain simply, with an example: ", sv: "Förklara enkelt, med ett exempel: " },
  { cmd: "/fix", d: ["Fix my text", "Förbättra min text"], en: "Fix the grammar and improve the style of this text:\n\n", sv: "Rätta grammatiken och förbättra stilen i texten:\n\n" },
];

const PERSONAS = [
  { id: "default", en: "Default", sv: "Standard" },
  { id: "writer", en: "Writer", sv: "Skribent" },
  { id: "analyst", en: "Analyst", sv: "Analytiker" },
  { id: "coder", en: "Coder", sv: "Kodare" },
  { id: "translator", en: "Translator", sv: "Översättare" },
];

function CopyCode({ code }: { code: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="text-[10px] text-muted hover:text-accent-cyan transition-colors"
      onClick={() => {
        void navigator.clipboard.writeText(code).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1500);
        });
      }}
    >
      {done ? "Copied ✓" : "Copy"}
    </button>
  );
}

/** While streaming, an unfinished ``` fence must still render as a code block. */
function closeFences(t: string): string {
  return (t.match(/```/g) || []).length % 2 === 1 ? t + "\n```" : t;
}

const MD_CACHE = new Map<string, ReactNode[]>();
function renderMarkdown(text: string): ReactNode[] {
  const hit = MD_CACHE.get(text);
  if (hit) return hit;
  const out = renderMarkdownRaw(text);
  if (text.length < 20000) {
    MD_CACHE.set(text, out);
    if (MD_CACHE.size > 300) MD_CACHE.delete(MD_CACHE.keys().next().value as string);
  }
  return out;
}

function renderMarkdownRaw(text: string): ReactNode[] {
  const parts = text.split(/(```[\s\S]*?```)/g);
  return parts.map((block, bi) => {
    if (block.startsWith("```") && block.endsWith("```")) {
      const inner = block.slice(3, -3);
      const nl = inner.indexOf("\n");
      const langHint = nl > 0 ? inner.slice(0, nl).trim() : "";
      const code = nl > 0 ? inner.slice(nl + 1) : inner;
      return (
        <div key={`code-${bi}`} className="my-2.5 rounded-xl overflow-hidden border border-white/10 bg-black/50 shadow-inner">
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/[0.06] bg-white/[0.03]">
            <span className="text-[10px] font-mono text-muted">{langHint || "code"}</span>
            <CopyCode code={code} />
          </div>
          <pre className="p-3 overflow-x-auto text-[12px] font-mono text-white/85 leading-relaxed">
            <code>{code}</code>
          </pre>
        </div>
      );
    }
    return <div key={`txt-${bi}`}>{renderTextBlock(block, `b${bi}`)}</div>;
  });
}

function fileToBase64(file: File): Promise<{ b64: string; media: string }> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const res = String(r.result || "");
      const m = res.match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
      if (!m) reject(new Error("bad image"));
      else resolve({ b64: m[2], media: m[1] });
    };
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

function activityLabel(a: AiActivity, lang: "sv" | "en"): string {
  const map: Record<AiActivity, [string, string]> = {
    idle: ["", ""],
    thinking: ["Tänker…", "Thinking…"],
    reading_image: ["Läser bild…", "Reading image…"],
    analyzing: ["Analyserar…", "Analyzing…"],
    generating_image: ["Skapar bild…", "Creating image…"],
    remembering: ["Sparar minne…", "Saving memory…"],
    listening: ["Lyssnar…", "Listening…"],
    typing: ["Skriver…", "Writing…"],
    error: ["Fel", "Error"],
  };
  return lang === "sv" ? map[a][0] : map[a][1];
}

function groupByDate(
  items: Pick<Conversation, "id" | "title" | "updatedAt">[],
  lang: "sv" | "en"
) {
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startYday = startToday - 86400000;
  const startWeek = startToday - 7 * 86400000;
  const buckets: { label: string; items: typeof items }[] = [
    { label: lang === "sv" ? "Idag" : "Today", items: [] },
    { label: lang === "sv" ? "Igår" : "Yesterday", items: [] },
    { label: lang === "sv" ? "Senaste 7 dagarna" : "Previous 7 days", items: [] },
    { label: lang === "sv" ? "Äldre" : "Older", items: [] },
  ];
  for (const c of items) {
    if (c.updatedAt >= startToday) buckets[0].items.push(c);
    else if (c.updatedAt >= startYday) buckets[1].items.push(c);
    else if (c.updatedAt >= startWeek) buckets[2].items.push(c);
    else buckets[3].items.push(c);
  }
  return buckets.filter((b) => b.items.length);
}


function isWorkspaceWorthy(content: string): boolean {
  if (!content || content.length < 280) return false;
  if (/```[\s\S]*?```/.test(content)) return true;
  const lines = content.split("\n").filter((l) => l.trim());
  const structured =
    lines.filter((l) => /^(\s*[-*•]|\s*\d+[.)]|#{1,3}\s)/.test(l)).length >= 4;
  return structured || content.length >= 520;
}

function workspaceTitle(content: string, lang: "sv" | "en"): string {
  const m = content.match(/^#{1,3}\s+(.+)$/m);
  if (m) return m[1].trim().slice(0, 64);
  const code = content.match(/```(\w+)?/);
  if (code)
    return lang === "sv"
      ? `Kod${code[1] ? ` · ${code[1]}` : ""}`
      : `Code${code[1] ? ` · ${code[1]}` : ""}`;
  const first = content.replace(/\s+/g, " ").trim().slice(0, 48);
  return first + (content.length > 48 ? "…" : "");
}


const INTENT_PRESETS = {
  sv: [
    { id: "chat", label: "Chatt", hint: "Vardaglig hjälp", prefix: "", mode: "single" as const },
    { id: "research", label: "Research", hint: "Strukturerad analys · ingen webbsökning", prefix: "Arbeta som research-assistent utan webbsökning. Hitta inte på källor eller citat. Separera underlag från antaganden och ange vad som behöver verifieras. Strukturera med: Sammanfattning, Nyckelpunkter, Antaganden, Nästa steg.\n\nFråga: ", mode: "single" as const },
    { id: "create", label: "Skapa", hint: "Text & pitch", prefix: "Skriv i skarp, publicerbar ton. Ge en färdig leverans (inte meta-råd).\n\nUppgift: ", mode: "single" as const },
    { id: "analyze", label: "Analys", hint: "Beslut & risk", prefix: "Analysera systematiskt. Använd rubriker, bullets och tydlig rekommendation.\n\nCase: ", mode: "single" as const },
    { id: "dual", label: "2 vinklar", hint: "Välj mellan svar", prefix: "", mode: "dual" as const },
  ],
  en: [
    { id: "chat", label: "Chat", hint: "Everyday help", prefix: "", mode: "single" as const },
    { id: "research", label: "Research", hint: "Structured analysis · no web search", prefix: "Act as a research assistant without web access. Do not invent sources or citations. Separate provided evidence from assumptions and identify what needs verification. Structure with: Summary, Key points, Assumptions, Next steps.\n\nQuestion: ", mode: "single" as const },
    { id: "create", label: "Create", hint: "Copy & drafts", prefix: "Write in a sharp, publishable voice. Deliver a finished piece (not meta-advice).\n\nTask: ", mode: "single" as const },
    { id: "analyze", label: "Analyze", hint: "Decisions & risk", prefix: "Analyze systematically. Use headings, bullets, and a clear recommendation.\n\nCase: ", mode: "single" as const },
    { id: "dual", label: "2 angles", hint: "Pick a reply", prefix: "", mode: "dual" as const },
  ],
} as const;

const CAPABILITY_CARDS = {
  sv: [
    {
      icon: "vision" as const,
      title: "Se en bild",
      blurb: "Bifoga & analysera",
      prompt: "Analysera den här bilden och berätta vad du ser — detaljerat.",
      needsImage: true,
    },
    {
      icon: "voice" as const,
      title: "Prata in",
      blurb: "Röst till text",
      prompt: "",
      voice: true,
    },
    {
      icon: "memory" as const,
      title: "Kom ihåg mig",
      blurb: "Långtidsminne",
      prompt: "Jag heter Alex och jobbar med produkt i Stockholm. Hjälp mig planera veckan.",
    },
    {
      icon: "create" as const,
      title: "Skapa",
      blurb: "Text & pitch",
      prompt: "Skriv en kort, varm produktpitch för BudAI på svenska — tre meningar.",
    },
    {
      icon: "analyze" as const,
      title: "Analysera",
      blurb: "Beslut & SWOT",
      prompt: "Ge mig en ärlig SWOT för att rulla ut AI-assistenter i ett svenskt SME.",
    },
    {
      icon: "plan" as const,
      title: "Planera dagen",
      blurb: "Fokusblock",
      prompt:
        "Jag har 6 timmar djupjobb idag, två möten och en deadline imorgon. Bygg en realistisk dagsplan med prioriteringar och buffertar.",
    },
    {
      icon: "gen" as const,
      title: "Skapa bild",
      blurb: "Kommer snart",
      prompt: "Skapa en bild av en futuristisk stockholmsk skyline i skymning",
      gen: true,
    },
  ],
  en: [
    {
      icon: "vision" as const,
      title: "See an image",
      blurb: "Attach & analyze",
      prompt: "Analyze this image and tell me what you see — in detail.",
      needsImage: true,
    },
    {
      icon: "voice" as const,
      title: "Speak",
      blurb: "Voice to text",
      prompt: "",
      voice: true,
    },
    {
      icon: "memory" as const,
      title: "Remember me",
      blurb: "Long-term memory",
      prompt: "My name is Alex and I work in product in Stockholm. Help me plan the week.",
    },
    {
      icon: "create" as const,
      title: "Create",
      blurb: "Copy & pitch",
      prompt: "Write a short, warm product pitch for BudAI in three sentences.",
    },
    {
      icon: "analyze" as const,
      title: "Analyze",
      blurb: "Decisions & SWOT",
      prompt: "Give me an honest SWOT for rolling out AI assistants in a Swedish SME.",
    },
    {
      icon: "plan" as const,
      title: "Plan my day",
      blurb: "Focus blocks",
      prompt:
        "I have 6 hours of deep work today, two meetings, and a deadline tomorrow. Build a realistic day plan with priorities and buffers.",
    },
    {
      icon: "gen" as const,
      title: "Create image",
      blurb: "Coming soon",
      prompt: "Create an image of a futuristic Stockholm skyline at dusk",
      gen: true,
    },
  ],
};



const INSPIRE_PROMPTS = {
  sv: [
    "Skriv en skarp 5-punkts agenda för mitt första kundmöte om AI-assistenter — varm men proffsig.",
    "Jag drunknar i mejl. Ge mig ett 20-minuters system för att rensa inboxen utan att missa det viktiga.",
    "Omvandla den här idén till en one-pager: BudAI hjälper svenska SME att fatta snabbare beslut.",
    "Ge mig tre ärliga invändningar en CFO har mot AI-verktyg — och hur jag bemöter varje.",
    "Bygg en veckoplan: 3 deep-work-block, 2 möten, 1 review. Inkludera buffertar.",
    "Skriv ett kort, respektfullt nej-mejl till en förfrågan jag inte kan ta just nu.",
    "Förklara GDPR-minded AI för en icke-teknisk VD på 8 meningar.",
    "Jag ska pitcha BudAI på 60 sekunder. Manus + pauser + en stark avslutning.",
  ],
  en: [
    "Write a sharp 5-point agenda for my first client meeting about AI assistants — warm but professional.",
    "I'm drowning in email. Give me a 20-minute system to clear the inbox without missing what matters.",
    "Turn this idea into a one-pager: BudAI helps Swedish SMEs make faster decisions.",
    "Give me three honest CFO objections to AI tools — and how I answer each.",
    "Build a week plan: 3 deep-work blocks, 2 meetings, 1 review. Include buffers.",
    "Write a short, respectful no-email to a request I can't take right now.",
    "Explain GDPR-minded AI to a non-technical CEO in 8 sentences.",
    "I need a 60-second BudAI pitch. Script + pauses + a strong close.",
  ],
} as const;

/* ─── component ───────────────────────────────────────── */

export default function AIPlayground({ phoneOnly = false }: { phoneOnly?: boolean }) {
  const { t, lang } = useLang();
  const auth = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Tell the hero brain when the AI is working: busy while the last message is the user's (awaiting reply).
  useEffect(() => {
    const last = messages[messages.length - 1];
    const busy = last?.role === "user";
    window.dispatchEvent(new CustomEvent("budai:activity", { detail: { level: busy ? 1 : 0 } }));
  }, [messages]);
  const [input, setInput] = useState("");
  const inputRef = useRef(input);
  const languageRef = useRef(lang);
  inputRef.current = input;
  languageRef.current = lang;
  const [persona, setPersona] = useState("default");
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [slashIdx, setSlashIdx] = useState(0);
  const stickRef = useRef(true);
  const [atBottom, setAtBottom] = useState(true);
  const titleRef = useRef("");

  useEffect(() => {
    try {
      const d = sessionStorage.getItem("budai_draft");
      if (d) setInput((cur) => cur || d);
      const p = localStorage.getItem("budai_persona");
      if (p && PERSONAS.some((x) => x.id === p)) setPersona(p);
      const fb = localStorage.getItem("budai_msg_feedback");
      if (fb) {
        const parsed = JSON.parse(fb) as Record<string, "up" | "down" | undefined>;
        if (parsed && typeof parsed === "object") setFeedback(parsed);
      }
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        sessionStorage.setItem("budai_draft", input);
      } catch {
        /* ignore */
      }
    }, 500);
    return () => window.clearTimeout(id);
  }, [input]);
  useEffect(() => {
    try {
      localStorage.setItem("budai_persona", persona);
    } catch {
      /* ignore */
    }
  }, [persona]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [savedBranch, setSavedBranch] = useState<ChatMessage[] | null>(null);

  useEffect(() => {
    let focusTimer: ReturnType<typeof setTimeout>;
    const onPrompt = (e: Event) => {
      const text = (e as CustomEvent<string>).detail;
      if (typeof text !== "string") return;
      if (inputRef.current.trim() && inputRef.current !== text && !window.confirm(languageRef.current === "sv" ? "Ersätta ditt oskickade meddelande?" : "Replace your unsent message?")) {
        // A caller using a cancelable event can stay in place when the draft wins.
        e.preventDefault();
        return;
      }
      setInput(text);
      clearTimeout(focusTimer);
      focusTimer = setTimeout(() => document.querySelector<HTMLTextAreaElement>("#playground textarea")?.focus({ preventScroll: true }), 450);
    };
    window.addEventListener("budai:prompt", onPrompt);
    return () => { clearTimeout(focusTimer); window.removeEventListener("budai:prompt", onPrompt); };
  }, []);
  const [activity, setActivity] = useState<AiActivity>("idle");
  useEffect(() => {
    const busyNow = activity !== "idle";
    window.dispatchEvent(new CustomEvent("budai:busy", { detail: busyNow }));
    if (busyNow) {
      if (!titleRef.current || titleRef.current.startsWith("● ")) {
        titleRef.current = document.title.startsWith("● ") ? "Stilledev.se · BudAI" : document.title;
      }
      document.title = lang === "sv" ? "● BudAI tänker…" : "● BudAI is thinking…";
    } else if (titleRef.current) {
      document.title = titleRef.current;
      titleRef.current = "";
    }
  }, [activity, lang]);
  const [typingText, setTypingText] = useState("");
  const [mode, setMode] = useState<Mode>("single");
  const [intentId, setIntentId] = useState<string>("chat");
  const [feedback, setFeedback] = useState<Record<string, "up" | "down" | undefined>>({});
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [answerLang, setAnswerLang] = useState<"sv" | "en">(lang);
  const [inspireSpin, setInspireSpin] = useState(false);
  const [workspace, setWorkspace] = useState<WorkspaceDraft | null>(null);
  const [workspaceVisible, setWorkspaceVisible] = useState(true);
  const [workspacePreview, setWorkspacePreview] = useState(false);
  const [savedWorkspace, setSavedWorkspace] = useState<WorkspaceDraft | null>(null);
  const workspaceOwner = auth.isMember && auth.user ? `user:${auth.user.id}` : "guest";
  const workspaceOwnerRef = useRef(workspaceOwner);
  useEffect(() => {
    setSavedWorkspace(readWorkspaceDraft(workspaceOwner));
    if (workspaceOwnerRef.current !== workspaceOwner) {
      // Never carry a previous account's in-memory document into another account.
      setWorkspace(null);
      workspaceOwnerRef.current = workspaceOwner;
    }
  }, [workspaceOwner]);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const modeMenuRef = useRef<HTMLDetailsElement | null>(null);
  const [phoneOptionsOpen, setPhoneOptionsOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileDrawer, setMobileDrawer] = useState(false);
  const [history, setHistory] = useState<
    Pick<Conversation, "id" | "title" | "updatedAt" | "createdAt" | "temporary" | "pinned">[]
  >([]);
  const [convoId, setConvoId] = useState<string | null>(null);
  const [creatingChat, setCreatingChat] = useState(false);
  const [memory, setMemory] = useState<MemoryItem[]>([]);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [temporary, setTemporary] = useState(false);
  const [attach, setAttach] = useState<AttachmentDraft | null>(null);
  const [listening, setListening] = useState(false);
  const [genMode, setGenMode] = useState(false);
  const [imageGenEnabled, setImageGenEnabled] = useState(false);
  const [modelTier,setModelTier]=useState<"quality"|"fast"|"deep">("quality");
  const [modelOptions,setModelOptions]=useState<Array<{id:"quality"|"fast"|"deep";label:string}>>([{id:"quality",label:"Quality"}]);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: "ok" | "warn" | "err"; text: string } | null>(null);
  const [search, setSearch] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState("");
  const [memoryToast, setMemoryToast] = useState(false);
  const [editingMem, setEditingMem] = useState<string | null>(null);
  const [editMemText, setEditMemText] = useState("");
  const [newMemText, setNewMemText] = useState("");
  const [dualPick, setDualPick] = useState<
    Record<string, { title: string; body: string }[] | undefined>
  >({});
  const [lastFailed, setLastFailed] = useState<{
    text: string;
    image?: AttachmentDraft | null;
    gen?: boolean;
  } | null>(null);

  const workspaceDialogRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRequestRef = useRef<{
    controller: AbortController;
    reader?: ReadableStreamDefaultReader<Uint8Array>;
    partial: string;
  } | null>(null);
  const navigationRef = useRef(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const recogRef = useRef<{ stop: () => void } | null>(null);
  const persistTimer = useRef(0);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const bootRef = useRef(false);

  const busy = activity !== "idle" && activity !== "error" && activity !== "listening";

  // A request belongs to one active conversation. Invalidate synchronously before
  // aborting so late fetch, stream and animation callbacks cannot alter another chat.
  const cancelActiveRequest = useCallback((preservePartial: boolean) => {
    const request = activeRequestRef.current;
    activeRequestRef.current = null;
    if (request) {
      request.controller.abort();
      void request.reader?.cancel().catch(() => undefined);
      const partial = request.partial.trim();
      if (preservePartial && partial) {
        const stopped = languageRef.current === "sv" ? "_[Svaret avbröts]_" : "_[Response stopped]_";
        setMessages(prev => [...prev, { id: newId("m"), role: "assistant", content: `${partial}\n\n${stopped}`, ts: Date.now() }]);
      }
    }
    setActivity("idle");
    setTypingText("");
  }, []);
  useEffect(() => () => {
    const request = activeRequestRef.current;
    activeRequestRef.current = null;
    request?.controller.abort();
    void request?.reader?.cancel().catch(() => undefined);
  }, []);

  const workspaceMessageId = workspace?.msgId;
  useEffect(() => {
    if (!workspaceMessageId || !workspaceVisible || !window.matchMedia("(max-width: 1023px)").matches) return;
    const dialog = workspaceDialogRef.current;
    if (!dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    dialog.querySelector<HTMLButtonElement>("[data-workspace-close]")?.focus({ preventScroll: true });
    const onTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]), textarea:not([disabled]), a[href]'))
        .filter(element => element.getClientRects().length > 0);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    };
    dialog.addEventListener("keydown", onTab);
    return () => { dialog.removeEventListener("keydown", onTab); previous?.focus({ preventScroll: true }); };
  }, [workspaceMessageId, workspaceVisible]); // Only when the sheet opens, not on each edit.

  // On phones, keep keyboard and assistive-technology focus inside chat history.
  useEffect(() => {
    if (!phoneOnly || !mobileDrawer) return;
    const dialog = mobileDrawerRef.current;
    if (!dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    dialog.querySelector<HTMLButtonElement>("[data-drawer-close]")?.focus({ preventScroll: true });
    const onTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href]'))
        .filter(element => element.getClientRects().length > 0);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    };
    dialog.addEventListener("keydown", onTab);
    return () => {
      dialog.removeEventListener("keydown", onTab);
      if (dialog.contains(document.activeElement) || document.activeElement === document.body) previous?.focus({ preventScroll: true });
    };
  }, [phoneOnly, mobileDrawer]);

  const showToast = useCallback((kind: "ok" | "warn" | "err", text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 4200);
  }, []);

  /** D3: a rating is always stored locally, and only transmitted when the
   * visitor accepted optional data collection. The toast says which happened. */
  const rateMessage = useCallback((msgId: string, rating: "up" | "down") => {
    setFeedback((f) => {
      const next = { ...f, [msgId]: rating };
      try { localStorage.setItem("budai_msg_feedback", JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
    if (readConsent() !== "accepted") {
      showToast("ok", lang === "sv" ? "Tack — sparat lokalt, inget skickas" : "Thanks — saved locally, nothing sent");
      return;
    }
    void (async () => {
      try {
        const res = await fetch("/api/feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "rating",
            rating,
            message: `Message rating: ${rating}`,
            messageId: msgId,
            model: modelTier,
            lang,
            page: "/playground",
          }),
        });
        if (!res.ok) throw new Error("feedback failed");
        showToast("ok", lang === "sv" ? "Tack — din bedömning skickades" : "Thanks — feedback sent");
      } catch {
        showToast("warn", lang === "sv" ? "Sparat lokalt — kunde inte skickas just nu" : "Saved locally — could not send right now");
      }
    })();
  }, [lang, modelTier, showToast]);

  useEffect(()=>()=>{recogRef.current?.stop();recogRef.current=null;},[]);

  /* boot sidebar on desktop */
  useEffect(() => {
    if (window.innerWidth >= 1024) setSidebarOpen(true);
  }, []);

  /* D12: iOS Safari keeps the layout viewport height when the keyboard opens,
   * which can cover the fixed composer. Publish the *visible* height so CSS can
   * shrink the surface instead of hiding the input behind the keyboard. */
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => {
      const root = document.documentElement;
      const overlap = keyboardOverlap(window.innerHeight, vv.height, vv.offsetTop);
      root.style.setProperty("--pg-keyboard-overlap", `${overlap}px`);
      root.style.setProperty("--pg-visual-height", `${Math.round(vv.height)}px`);
      root.dataset.pgKeyboard = overlap > KEYBOARD_OVERLAP_THRESHOLD_PX ? "open" : "closed";
    };
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      const root = document.documentElement;
      root.style.removeProperty("--pg-keyboard-overlap");
      root.style.removeProperty("--pg-visual-height");
      delete root.dataset.pgKeyboard;
    };
  }, []);

  /* Keep answer language aligned with site lang until user overrides */
  useEffect(() => {
    setAnswerLang(lang);
  }, [lang]);

  /* Feature flags — image gen only if server has OPENAI_API_KEY */
  useEffect(() => {
    let cancelled = false;
    fetch("/api/features")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) {
          setImageGenEnabled(!!d.imageGeneration);
          if(Array.isArray(d.models)) {
            const options=d.models.filter((o:{id?:string})=>o&&["quality","fast","deep"].includes(o.id??"")).map((o:{id:"quality"|"fast"|"deep"})=>({id:o.id,label:o.id==="quality"?"Quality":o.id==="fast"?"Fast":"Deep"}));
            if(options.length){setModelOptions(options);try{const stored=localStorage.getItem("budai_model_tier");if(options.some((o:{id:string})=>o.id===stored))setModelTier(stored as "quality"|"fast"|"deep");}catch{/* optional storage */}}
          }
        }
      })
      .catch(() => {
        if (!cancelled) setImageGenEnabled(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /* auth flash */
  useEffect(() => {
    if (auth.authFlash === "signed-in") {
      showToast("ok", lang === "sv" ? "Inloggad" : "Signed in");
      auth.clearAuthFlash();
    }
  }, [auth.authFlash, auth, lang, showToast]);

  const reloadSidebar = useCallback(async () => {
    if (auth.isMember) {
      try {
        const list = await cloud.listConversations(40);
        setHistory(list);
        setMemory(await cloud.fetchMemories());
        setMemoryEnabled(await cloud.getMemoryEnabled());
      } catch (e) {
        console.warn(e);
      }
    } else {
      setHistory(
        loadLocalConversations().map((c) => ({
          id: c.id,
          title: c.title,
          updatedAt: c.updatedAt,
          createdAt: c.createdAt,
          temporary: c.temporary,
          pinned: c.pinned,
        }))
      );
      setMemory([]);
    }
  }, [auth.isMember]);

  useEffect(() => {
    if (!auth.ready) return;
    void reloadSidebar();
    // On login transition: clear guest draft into fresh state
    if (!bootRef.current) {
      bootRef.current = true;
      return;
    }
  }, [auth.ready, auth.isMember, reloadSidebar]);

  // When membership flips, reset active thread to avoid leaking guest into cloud id
  const prevMember = useRef(auth.isMember);
  useEffect(() => {
    if (prevMember.current !== auth.isMember) {
      prevMember.current = auth.isMember;
      navigationRef.current++;
      cancelActiveRequest(false);
      setSavedBranch(null);
      setMessages([]);
      setConvoId(null);
      setTemporary(false);
      void reloadSidebar();
    }
  }, [auth.isMember, reloadSidebar, cancelActiveRequest]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // An empty phone conversation starts at its welcome, not halfway down its ideas.
    if (phoneOnly && messages.length === 0 && activity === "idle") { el.scrollTop = 0; stickRef.current = true; return; }
    if (messages[messages.length - 1]?.role === "user") stickRef.current = true;
    if (stickRef.current) el.scrollTop = el.scrollHeight; // don't yank the view if the reader scrolled up
  }, [messages, typingText, activity, phoneOnly]);

  const authHeaders = useCallback(async (): Promise<HeadersInit> => {
    const h: Record<string, string> = { "Content-Type": "application/json" };
    const sbToken = auth.session?.access_token;
    if (sbToken) h.Authorization = `Bearer ${sbToken}`;
    return h;
  }, [auth.session]);

  const checkQuota = (kind: "messages" | "images" | "generations") => {
    if (auth.remaining[kind] <= 0) {
      showToast(
        "warn",
        lang === "sv"
          ? kind === "messages"
            ? "Daglig gräns nådd. Logga in för mer."
            : "Kräver konto eller högre gräns."
          : kind === "messages"
            ? "Daily limit reached. Sign in for more."
            : "Needs an account or higher limit."
      );
      if (auth.isGuest) auth.openAuth(lang === "sv" ? "Lås upp mer BudAI" : "Unlock more BudAI");
      return false;
    }
    return true;
  };

  const bumpServer = async (kind: "messages" | "images" | "generations") => {
    // /api/playground and /api/generate-image enforce and increment daily server quotas directly;
    // update client-side UX state immediately without a duplicate /api/usage POST round-trip.
    auth.bumpUsage(kind);
  };

  /** Ensure we have a conversation id before first message (New Chat fix) */
  const ensureConversation = useCallback(async (isCurrent: () => boolean): Promise<string | null> => {
    if (convoId) return convoId;
    if (temporary) {
      const id = newId("tmp");
      setConvoId(id);
      return id;
    }
    if (auth.isMember) {
      const id = await cloud.createConversation(lang === "sv" ? "Ny chatt" : "New chat");
      if (!isCurrent()) return null;
      if (!id) {
        showToast("err", lang === "sv" ? "Kunde inte skapa chatt" : "Could not create chat");
        return null;
      }
      setConvoId(id);
      void reloadSidebar();
      return id;
    }
    const id = newId("local");
    setConvoId(id);
    return id;
  }, [convoId, temporary, auth.isMember, lang, reloadSidebar, showToast]);

  const persistMessages = useCallback(
    async (list: ChatMessage[], id: string | null) => {
      if (!list.length || !id) return id;
      if (temporary) return id;
      if (auth.isMember) {
        const result = await cloud.syncMessages(id, list);
        if (!result.ok) showToast("err", lang === "sv" ? "Kunde inte synkronisera historiken. Försök igen." : "Could not sync history. Please try again.");
        void reloadSidebar();
        return id;
      }
      const convo = persistLocalMessages(id, list);
      setHistory(
        loadLocalConversations().map((c) => ({
          id: c.id,
          title: c.title,
          updatedAt: c.updatedAt,
          createdAt: c.createdAt,
          temporary: c.temporary,
          pinned: c.pinned,
        }))
      );
      return convo.id;
    },
    [auth.isMember, temporary, reloadSidebar, showToast, lang]
  );

  // Debounced persist after messages change
  useEffect(() => {
    if (!messages.length || !convoId) return;
    window.clearTimeout(persistTimer.current);
    persistTimer.current = window.setTimeout(() => {
      void persistMessages(messages, convoId);
    }, 600);
    return () => window.clearTimeout(persistTimer.current);
  }, [messages, convoId, persistMessages]);

  type ActiveRequest = NonNullable<typeof activeRequestRef.current>;
  const isActiveRequest = (request: ActiveRequest) => activeRequestRef.current === request;
  const beginRequest = (): ActiveRequest | null => {
    if (activeRequestRef.current) return null;
    const request: ActiveRequest = { controller: new AbortController(), partial: "" };
    activeRequestRef.current = request;
    return request;
  };

  const typeResponse = async (fullText: string, request: ActiveRequest, extra?: Partial<ChatMessage>) => {
    if (!isActiveRequest(request)) return;
    setActivity("typing");
    setTypingText("");
    const words = fullText.split(/(\s+)/);
    let current = "";
    for (let i = 0; i < words.length; i++) {
      if (!isActiveRequest(request)) return;
      current += words[i];
      request.partial = current;
      if (i % 2 === 0 || i === words.length - 1) {
        setTypingText(current);
        await new Promise((r) => setTimeout(r, 4 + Math.random() * 6));
      }
    }
    if (!isActiveRequest(request)) return;
    request.partial = "";
    setTypingText("");
    setActivity("idle");
    const mid = newId("m");
    setMessages((prev) => [...prev, { id: mid, role: "assistant", content: fullText, ts: Date.now(), ...extra }]);
    if (!workspace && isWorkspaceWorthy(fullText) && typeof window !== "undefined" && window.innerWidth >= 1024) {
      setWorkspaceVisible(true);
      setWorkspacePreview(false);
      setWorkspace({ msgId: mid, title: workspaceTitle(fullText, lang), body: fullText });
    }
  };

  const contextBlock = () => {
    if (!auth.isMember || !memoryEnabled || temporary || !memory.length) return "";
    return memoryToPromptBlock(memory, lang);
  };

  const stopAll = (preservePartial = true) => {
    cancelActiveRequest(preservePartial);
    if (recogRef.current) {
      try {
        recogRef.current.stop();
      } catch {
        /* */
      }
      setListening(false);
    }
  };

  const pushError = (text: string, retry?: { text: string; image?: AttachmentDraft | null; gen?: boolean }) => {
    setTypingText("");
    setActivity("idle");
    setMessages((prev) => [
      ...prev,
      {
        id: newId("m"),
        role: "assistant",
        content: text,
        ts: Date.now(),
        error: true,
      },
    ]);
    if (retry) setLastFailed(retry);
  };

  // Live token streaming from /api/playground (text/plain; "\u0000{json}" trailer carries memory/error)
  const readStream = async (res: Response, retry: Parameters<typeof pushError>[1], request: ActiveRequest) => {
    const reader = res.body!.getReader();
    request.reader = reader;
    const dec = new TextDecoder();
    let acc = "";
    setActivity("typing");
    setTypingText("");
    let latest = "";
    let queued = false;
    let finished = false;
    for (;;) {
      const { done, value } = await reader.read();
      if (!isActiveRequest(request)) return;
      if (done) break;
      acc += dec.decode(value, { stream: true });
      const cut = acc.indexOf("\u0000");
      latest = cut === -1 ? acc : acc.slice(0, cut);
      request.partial = latest;
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          if (!finished && isActiveRequest(request)) setTypingText(latest);
        });
      }
    }
    acc += dec.decode();
    const cut = acc.indexOf("\u0000");
    const text = (cut === -1 ? acc : acc.slice(0, cut)).trim();
    let meta: { memory?: string; error?: string } = {};
    if (cut !== -1) {
      try { meta = JSON.parse(acc.slice(cut + 1)); } catch { /* ignore */ }
    }
    finished = true;
    request.partial = "";
    setTypingText("");
    setActivity("idle");
    if (text) {
      const mid = newId("m");
      setMessages((prev) => [...prev, { id: mid, role: "assistant", content: text, ts: Date.now() }]);
      if (!meta.error && !workspace && isWorkspaceWorthy(text) &&
          (intentId === "create" || intentId === "research" || intentId === "analyze") &&
          typeof window !== "undefined" && window.innerWidth >= 1024) {
        setWorkspaceVisible(true);
        setWorkspacePreview(false);
        setWorkspace({ msgId: mid, title: workspaceTitle(text, lang), body: text });
      }
    }
    if (meta.error || !text) {
      pushError(lang === "sv" ? "Svaret kunde inte slutföras. Försök igen." : "The response could not be completed. Please try again.", retry);
      return;
    }
    await bumpServer("messages");
    if (retry?.image) await bumpServer("images");
    if (!isActiveRequest(request)) return;
    if (meta.memory && auth.isMember && !temporary) {
      setMemoryToast(true);
      window.setTimeout(() => setMemoryToast(false), 2800);
      void reloadSidebar();
    }
  };

  const runPrompt = async (text: string, opts?: { image?: AttachmentDraft | null; forceGen?: boolean; base?: ChatMessage[]; consumeComposer?: boolean; retryMessageId?: string }) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    const img = opts?.image !== undefined ? opts.image : opts?.consumeComposer ? attach : null;
    const wantGen =
      imageGenEnabled && (opts?.forceGen || (opts?.consumeComposer && genMode) || looksLikeImageGen(trimmed));
    if (wantGen && !img) {
      setGenMode(false);
      return runImageGen(trimmed, !!opts?.consumeComposer);
    }
    // If user asked to generate but feature off — honest message, no fake image
    if (!imageGenEnabled && !img && looksLikeImageGen(trimmed)) {
      // fall through as normal chat; model can explain limits
    }

    const intent =
      (INTENT_PRESETS[lang] || INTENT_PRESETS.en).find((x) => x.id === intentId) || INTENT_PRESETS.en[0];
    if (intent.prefix.length + trimmed.length > MAX_PLAYGROUND_MESSAGE_CHARS) {
      showToast("warn", lang === "sv" ? "Meddelandet är för långt för valt läge. Korta texten innan du skickar." : "The message is too long for this mode. Shorten it before sending.");
      return;
    }
    if (!checkQuota("messages")) return;

    if (img && auth.isGuest) {
      auth.openAuth(lang === "sv" ? "Bildanalys kräver konto" : "Image analysis needs an account");
      return;
    }
    if (img && !checkQuota("images")) return;

    const request = beginRequest();
    if (!request) return;
    setActivity(img ? "reading_image" : "thinking");
    let timeout: number | undefined;
    try {
      const cid = await ensureConversation(() => isActiveRequest(request));
      if (!isActiveRequest(request) || !cid) return;

      const userMsg: ChatMessage = {
        id: opts?.retryMessageId ?? newId("m"),
        role: "user",
        content: trimmed,
        ts: Date.now(),
        imageUrl: img?.preview,
      };
      const nextList = [...(opts?.base ?? messages), userMsg];
      setMessages(nextList);
      if (opts?.consumeComposer) {
        setInput(current => current === text ? "" : current);
        setAttach(current => current === img ? null : current);
      }
      setLastFailed(null);

      // Build API history from nextList
      const apiHistory = prepareHistory(nextList
        .filter((m) => !m.error)
        .map((m) => ({
          role: (m.role === "user" ? "user" : "assistant") as "user" | "assistant",
          content: m.content,
        })), lang).messages;

      const headers = await authHeaders();
      if (!isActiveRequest(request)) return;
      timeout = window.setTimeout(() => request.controller.abort(), 90_000);

      const apiMessages = apiHistory.map((m, i, arr) => {
        if (i === arr.length - 1 && m.role === "user" && intent.prefix) {
          return { ...m, content: intent.prefix + m.content };
        }
        return m;
      });

      const res = await fetch("/api/playground", {
        method: "POST",
        headers,
        signal: request.controller.signal,
        body: JSON.stringify({
          messages: apiMessages,
          lang: answerLang,
          modelTier,
          dual: mode === "dual" || intent.id === "dual",
          concise: mode === "concise",
          stream: !(mode === "dual" || intent.id === "dual"),
          persona,
          context: contextBlock(),
          guest: auth.isGuest ? auth.guestKey : undefined,
          imageBase64: img?.b64,
          imageMediaType: img?.media,
          temporary: temporary || !memoryEnabled,
        }),
      });
      if (!isActiveRequest(request)) return;

      if (res.ok && (res.headers.get("content-type") || "").includes("text/plain") && res.body) {
        await readStream(res, { text: trimmed, image: img }, request);
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!isActiveRequest(request)) return;

      if (res.status === 429 || data.code === "limit") {
        pushError(data.error || "Limit", { text: trimmed, image: img });
        auth.openAuth();
        return;
      }
      if (res.status === 403) {
        pushError(data.error || "Forbidden", { text: trimmed, image: img });
        auth.openAuth(data.error);
        return;
      }
      if (res.status === 401) {
        pushError(
          lang === "sv" ? "Sessionen gick ut. Logga in igen." : "Session expired. Sign in again.",
          { text: trimmed, image: img }
        );
        auth.openAuth();
        return;
      }
      if (!res.ok) {
        pushError(
          data.error ||
            (lang === "sv" ? "Något gick fel. Försök igen." : "Something went wrong. Try again."),
          { text: trimmed, image: img }
        );
        return;
      }

      if (data.memory && auth.isMember && !temporary) {
        setMemoryToast(true);
        window.setTimeout(() => setMemoryToast(false), 2800);
        void reloadSidebar();
      }

      await bumpServer("messages");
      if (img) await bumpServer("images");
      if (!isActiveRequest(request)) return;

      if (data.dual && data.replies?.length >= 2) {
        setActivity("idle");
        const mid = newId("m");
        setDualPick((d) => ({ ...d, [mid]: data.replies }));
        setMessages((prev) => [
          ...prev,
          {
            id: mid,
            role: "assistant",
            content: data.replies[0].body,
            ts: Date.now(),
          },
        ]);
      } else {
        await typeResponse(data.reply || "…", request);
      }
    } catch (e) {
      if (!isActiveRequest(request)) return;
      const partial = request.partial.trim();
      if (partial) {
        request.partial = "";
        setMessages(prev => [...prev, { id: newId("m"), role: "assistant", content: partial, ts: Date.now() }]);
      }
      const aborted = e instanceof Error && e.name === "AbortError";
      pushError(
        aborted
          ? lang === "sv"
            ? "Timeout — försök igen."
            : "Timed out — try again."
          : lang === "sv"
            ? "Nätverksfel. Kontrollera anslutningen."
            : "Network error. Check your connection.",
        { text: trimmed, image: img }
      );
    } finally {
      window.clearTimeout(timeout);
      if (isActiveRequest(request)) {
        activeRequestRef.current = null;
        setActivity("idle");
      }
    }
  };

  const runImageGen = async (prompt: string, consumeComposer = false, base?: ChatMessage[], retryMessageId?: string) => {
    const trimmed = prompt.trim();
    if (!trimmed || busy) return;
    if (!imageGenEnabled) {
      showToast(
        "warn",
        lang === "sv"
          ? "Bildgenerering kommer snart — bifoga en bild för analys i stället."
          : "Image generation coming soon — attach an image to analyze instead."
      );
      setGenMode(false);
      return;
    }
    if (auth.isGuest) {
      auth.openAuth(lang === "sv" ? "Bildgenerering kräver konto" : "Image generation needs an account");
      return;
    }
    if (!checkQuota("generations")) return;

    const request = beginRequest();
    if (!request) return;
    setActivity("generating_image");
    let timeout: number | undefined;
    try {
      const cid = await ensureConversation(() => isActiveRequest(request));
      if (!isActiveRequest(request) || !cid) return;

      setMessages((prev) => [
        ...(base ?? prev),
        { id: retryMessageId ?? newId("m"), role: "user", content: trimmed, ts: Date.now() },
      ]);
      if (consumeComposer) setInput(current => current === prompt ? "" : current);
      setGenMode(false);
      setLastFailed(null);

      const headers = await authHeaders();
      if (!isActiveRequest(request)) return;
      timeout = window.setTimeout(() => request.controller.abort(), 90_000);
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers,
        signal: request.controller.signal,
        body: JSON.stringify({ prompt: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!isActiveRequest(request)) return;
      if (res.status === 501) {
        await typeResponse(
          lang === "sv"
            ? "Bildgenerering är inte aktiverad här ännu (OPENAI_API_KEY saknas). Text-chatten fungerar."
            : "Image generation isn’t enabled here yet (OPENAI_API_KEY missing). Text chat still works.",
          request
        );
        return;
      }
      if (!res.ok) {
        pushError(
          data.error || (lang === "sv" ? "Kunde inte generera." : "Could not generate."),
          { text: trimmed, gen: true }
        );
        if (data.code === "auth") auth.openAuth();
        return;
      }
      const url = data.imageUrl
        ? data.imageUrl
        : data.imageBase64
          ? `data:image/png;base64,${data.imageBase64}`
          : null;
      if (!url) {
        pushError(lang === "sv" ? "Ingen bild returnerades." : "No image returned.", {
          text: trimmed,
          gen: true,
        });
        return;
      }
      await bumpServer("generations");
      if (!isActiveRequest(request)) return;
      setActivity("idle");
      setMessages((prev) => [
        ...prev,
        {
          id: newId("m"),
          role: "assistant",
          content:
            lang === "sv"
              ? "Här är din bild. Vill du ha en variation eller beskriva något mer?"
              : "Here’s your image. Want a variation or to describe something more?",
          ts: Date.now(),
          imageUrl: url,
          generated: true,
        },
      ]);
    } catch (e) {
      if (!isActiveRequest(request)) return;
      const timedOut = e instanceof Error && e.name === "AbortError";
      pushError(timedOut ? (lang === "sv" ? "Timeout — försök igen." : "Timed out — try again.") : (lang === "sv" ? "Nätverksfel." : "Network error."), { text: trimmed, gen: true });
    } finally {
      window.clearTimeout(timeout);
      if (isActiveRequest(request)) {
        activeRequestRef.current = null;
        setActivity("idle");
      }
    }
  };


  const exportThread = () => {
    if (!messages.length) {
      showToast("err", lang === "sv" ? "Ingen tråd att exportera" : "No thread to export");
      return;
    }
    const lines = messages.map((m) => {
      const who = m.role === "user" ? "You" : m.role === "assistant" ? "BudAI" : m.role;
      return `## ${who}\n${m.content}\n`;
    });
    const threadTitle =
      history.find((c) => c.id === convoId)?.title ||
      (lang === "sv" ? "Chatt" : "Chat");
    const md = `# BudAI · ${threadTitle}\n\n${lines.join("\n")}\n`;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `budai-${threadTitle.toLowerCase().replace(/[^a-z0-9]+/gi, "-").slice(0, 40) || "chat"}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("ok", lang === "sv" ? "Tråd exporterad (.md)" : "Thread exported (.md)");
  };

  // Copies locally; unlike Share link this never publishes the conversation.
  const copyThread = async () => {
    if (!messages.length) return;
    const transcript = messages.map((m) => {
      const who = m.role === "user" ? (lang === "sv" ? "Du" : "You") : m.role === "assistant" ? "BudAI" : m.role;
      const image = m.imageUrl ? (lang === "sv" ? "\n[Bild utelämnad]" : "\n[Image omitted]") : "";
      return `${who}:\n${m.content}${image}`;
    }).join("\n\n");
    try {
      await navigator.clipboard.writeText(transcript);
      showToast("ok", lang === "sv" ? "Chatten kopierad – ingen länk skapades" : "Chat copied – no link created");
    } catch {
      showToast("err", lang === "sv" ? "Kunde inte kopiera chatten" : "Could not copy chat");
    }
  };

  const shareThread = async () => {
    if (!messages.length) {
      showToast("err", lang === "sv" ? "Ingen tråd att dela" : "No thread to share");
      return;
    }
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: history.find((c) => c.id === convoId)?.title || "Shared chat",
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.id) throw new Error("share");
      await navigator.clipboard.writeText(`${window.location.origin}/s/${data.id}`);
      showToast("ok", lang === "sv" ? "Länk kopierad" : "Link copied");
    } catch {
      showToast("err", lang === "sv" ? "Kunde inte dela" : "Could not share");
    }
  };

  const exportRich = (kind: "pdf" | "doc") => {
    if (!messages.length) {
      showToast("err", lang === "sv" ? "Ingen tråd att exportera" : "No thread to export");
      return;
    }
    const title = history.find((c) => c.id === convoId)?.title || (lang === "sv" ? "Chatt" : "Chat");
    const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const body = messages
      .map((m) => `<h3>${m.role === "user" ? "You" : "BudAI"}</h3><div style="white-space:pre-wrap">${esc(m.content)}</div>`)
      .join("");
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>BudAI · ${esc(title)}</title><style>body{font-family:Arial,sans-serif;max-width:720px;margin:40px auto;line-height:1.55;color:#111}h1{font-size:22px}h3{font-size:12px;color:#555;margin:22px 0 6px;text-transform:uppercase;letter-spacing:.06em}</style></head><body><h1>BudAI · ${esc(title)}</h1>${body}</body></html>`;
    if (kind === "doc") {
      const url = URL.createObjectURL(new Blob(["\ufeff", html], { type: "application/msword" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "budai-chat.doc";
      a.click();
      URL.revokeObjectURL(url);
      showToast("ok", lang === "sv" ? "Exporterad (.doc)" : "Exported (.doc)");
    } else {
      const w = window.open("", "_blank");
      if (!w) {
        showToast("err", lang === "sv" ? "Tillåt popup-fönster" : "Allow pop-ups to export PDF");
        return;
      }
      w.document.write(html);
      w.document.close();
      w.focus();
      window.setTimeout(() => w.print(), 300);
    }
  };

  const runWorkspaceAction = (instruction: string, closeMobile = false) => {
    if (!workspace || !workspace.body.trim()) return;
    if (workspace.body.length > 3200) {
      showToast("warn", lang === "sv" ? "Utkastet är för långt för en åtgärd. Korta det till 3 200 tecken eller kopiera en del till chatten." : "The draft is too long for an action. Shorten it to 3,200 characters or copy part into chat.");
      return;
    }
    if (closeMobile) setWorkspaceVisible(false);
    // An unrelated pending image must not be attached to a document action.
    void runPrompt(`${instruction}\n\n---\n${workspace.body}`, { image: null });
  };

  const saveDraft = () => {
    if (!workspace || temporary) return;
    if (savedWorkspace && savedWorkspace.msgId !== workspace.msgId &&
      !confirm(lang === "sv" ? "Ersätta utkastet som redan är sparat på den här enheten?" : "Replace the draft already saved on this device?")) return;
    if (!saveWorkspaceDraft(workspaceOwner, workspace)) {
      showToast("err", lang === "sv" ? "Kunde inte spara utkastet på enheten." : "Could not save the draft on this device.");
      return;
    }
    setSavedWorkspace({ ...workspace });
    showToast("ok", lang === "sv" ? "Utkast sparat på den här enheten" : "Draft saved on this device");
  };
  const resumeSavedDraft = () => {
    if (!savedWorkspace) return;
    if (workspace && (workspace.msgId !== savedWorkspace.msgId || workspace.body !== savedWorkspace.body) &&
      !confirm(lang === "sv" ? "Ersätta det öppna utkastet med det sparade?" : "Replace the open draft with the saved draft?")) return;
    setWorkspace(savedWorkspace);
    setWorkspaceVisible(true);
    setWorkspacePreview(false);
  };
  const removeSavedDraft = () => {
    if (!confirm(lang === "sv" ? "Radera utkastet från den här enheten?" : "Delete the draft from this device?")) return;
    if (deleteWorkspaceDraft(workspaceOwner)) setSavedWorkspace(null);
    else showToast("err", lang === "sv" ? "Kunde inte radera utkastet." : "Could not delete the draft.");
  };

  const openWorkspace = (msgId: string, content: string) => {
    if (workspace?.msgId === msgId) { setWorkspaceVisible(true); return; }
    if (workspace && workspace.body !== messages.find(m => m.id === workspace.msgId)?.content &&
      !confirm(lang === "sv" ? "Ersätta det öppna utkastet? Spara eller ladda ner det först om du vill behålla ändringarna." : "Replace the open draft? Save or download it first to keep your changes.")) return;
    setWorkspaceVisible(true);
    setWorkspacePreview(false);
    setWorkspace({
      msgId,
      title: workspaceTitle(content, lang),
      body: content,
    });
  };


  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const inField = tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement)?.isContentEditable;
      if (e.key === "Escape") {
        if (lightbox) { setLightbox(null); return; }
        if (memoryOpen) { setMemoryOpen(false); return; }
        if (showShortcuts) { setShowShortcuts(false); return; }
        if (toolsOpen) { setToolsOpen(false); return; }
        if (modeMenuOpen) { setModeMenuOpen(false); if (modeMenuRef.current) modeMenuRef.current.open = false; return; }
        if (workspace && workspaceVisible) { setWorkspaceVisible(false); return; }
        if (mobileDrawer) { setMobileDrawer(false); return; }
        if (activeRequestRef.current) cancelActiveRequest(true);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "n" && !inField) {
        e.preventDefault();
        void newChat();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "/" && !inField) {
        e.preventDefault();
        setShowShortcuts(true);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "e" && !inField) {
        e.preventDefault();
        exportThread();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b" && !inField) {
        e.preventDefault();
        if (workspace) { setWorkspaceVisible(v => !v); return; }
        setWorkspace((w) => {
          if (w) return w;
          const last = [...messages].reverse().find((m) => m.role === "assistant" && m.content);
          if (!last) return null;
          setWorkspaceVisible(true);
          return { msgId: last.id, title: workspaceTitle(last.content, lang), body: last.content };
        });
        return;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightbox, memoryOpen, showShortcuts, toolsOpen, workspace, workspaceVisible, mobileDrawer, messages, lang]);

  const replaceComposer = (text: string) => {
    if (input.trim() && input !== text && !confirm(lang === "sv" ? "Ersätta ditt oskickade meddelande?" : "Replace your unsent message?")) return false;
    setInput(text);
    taRef.current?.focus({ preventScroll: true });
    return true;
  };

  const runInspire = () => {
    if (busy) return;
    const pool = INSPIRE_PROMPTS[answerLang] || INSPIRE_PROMPTS.en;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!replaceComposer(pick)) return;
    setInspireSpin(true);
    window.setTimeout(() => setInspireSpin(false), 600);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && !attach) return;
    if (genMode && imageGenEnabled) void runImageGen(input || "image", true);
    else void runPrompt(input || (attach ? (lang === "sv" ? "Vad ser du?" : "What do you see?") : ""), { consumeComposer: true });
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      showToast("warn", lang === "sv" ? "Endast bilder just nu" : "Images only for now");
      return;
    }
    if (f.size > 4 * 1024 * 1024) {
      showToast("warn", "Max 4 MB");
      return;
    }
    if (auth.isGuest) {
      auth.openAuth(lang === "sv" ? "Bifoga bild med konto" : "Attach images with an account");
      return;
    }
    try {
      const { b64, media } = await fileToBase64(f);
      if (attach?.preview?.startsWith("blob:")) URL.revokeObjectURL(attach.preview);
      setAttach({
        id: newId("a"),
        kind: "image",
        preview: URL.createObjectURL(f),
        b64,
        media,
        name: f.name,
        size: f.size,
      });
    } catch {
      showToast("err", lang === "sv" ? "Kunde inte läsa filen" : "Could not read file");
    }
  };

  const toggleMic = () => {
    const w = window as Window & {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: ((ev: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: ((ev: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      showToast(
        "warn",
        lang === "sv"
          ? "Röst stöds inte i den här webbläsaren (prova Chrome)."
          : "Voice not supported in this browser (try Chrome)."
      );
      return;
    }
    if (listening && recogRef.current) {
      recogRef.current.stop();
      setListening(false);
      setActivity("idle");
      return;
    }
    try {
      // Recognition results replace their own interim text, not an existing draft.
      const draftBeforeDictation = inputRef.current;
      const r = new SR();
      r.lang = lang === "sv" ? "sv-SE" : "en-US";
      r.interimResults = true;
      r.continuous = false;
      r.onresult = (ev) => {
        let t = "";
        for (let i = 0; i < ev.results.length; i++) {
          const row = ev.results[i];
          if (row?.[0]?.transcript) t += row[0].transcript;
        }
        const separator = draftBeforeDictation && t && !/\s$/.test(draftBeforeDictation) ? " " : "";
        setInput(draftBeforeDictation + separator + t);
      };
      r.onerror = (ev) => {
        setListening(false);
        setActivity("idle");
        const err = ev?.error || "";
        if (err === "not-allowed") {
          showToast(
            "err",
            lang === "sv" ? "Mikrofon nekad i webbläsaren." : "Microphone permission denied."
          );
        } else if (err && err !== "aborted") {
          showToast("warn", lang === "sv" ? "Röstfel — försök igen." : "Voice error — try again.");
        }
      };
      r.onend = () => {
        setListening(false);
        setActivity("idle");
      };
      recogRef.current = r;
      setListening(true);
      setActivity("listening");
      r.start();
    } catch {
      setListening(false);setActivity("idle");
      showToast("err", lang === "sv" ? "Kunde inte starta mikrofon." : "Could not start microphone.");
    }
  };

  const workspaceHasUnsavedChanges = () => {
    if (!workspace) return false;
    if (savedWorkspace?.msgId === workspace.msgId && savedWorkspace.body === workspace.body) return false;
    return workspace.body !== messages.find(m => m.id === workspace.msgId)?.content;
  };
  const confirmLeavingWorkspace = () => !workspaceHasUnsavedChanges() || confirm(lang === "sv"
    ? "Lämna det redigerade utkastet? Spara eller ladda ner det först om du vill behålla ändringarna."
    : "Leave the edited draft? Save or download it first to keep your changes.");

  const confirmLeavingComposer = () => !(input.trim() || attach) || confirm(lang === "sv"
    ? "Lämna ditt oskickade meddelande och eventuell bilaga?"
    : "Discard your unsent message and any attachment?");

  const newChat = async (opts?: { temporary?: boolean }) => {
    if (creatingChat || !confirmLeavingWorkspace() || !confirmLeavingComposer()) return;
    const navigation = ++navigationRef.current;
    // Flush the debounced snapshot before leaving so a fast switch cannot lose the last turn.
    window.clearTimeout(persistTimer.current);
    void persistMessages(messages, convoId);
    setCreatingChat(true);
    stopAll(false);
    setSavedBranch(null);
    setAttach(null);
    setGenMode(false);
    setInput("");
    setDualPick({});
    setLastFailed(null);
    setWorkspace(null);
    setToolsOpen(false);
    setFeedback({});
    setTemporary(!!opts?.temporary);

    try {
      if (auth.isMember && !opts?.temporary) {
        const id = await cloud.createConversation(lang === "sv" ? "Ny chatt" : "New chat");
        if (navigation !== navigationRef.current) return;
        if (!id) {
          showToast("err", lang === "sv" ? "Kunde inte skapa chatt" : "Could not create chat");
          setCreatingChat(false);
          return;
        }
        setConvoId(id);
        setMessages([]);
        await reloadSidebar();
      } else {
        const id = newId(opts?.temporary ? "tmp" : "local");
        setConvoId(id);
        setMessages([]);
      }
      setMobileDrawer(false);
      taRef.current?.focus({ preventScroll: true });
    } finally {
      setCreatingChat(false);
    }
  };

  const loadConvo = async (id: string) => {
    if (!confirmLeavingWorkspace() || !confirmLeavingComposer()) return;
    const navigation = ++navigationRef.current;
    window.clearTimeout(persistTimer.current);
    void persistMessages(messages, convoId);
    stopAll(false);
    setSavedBranch(null);
    setDualPick({});
    setLastFailed(null);
    setWorkspace(null);
    setTemporary(false);
    if (auth.isMember) {
      const c = await cloud.loadConversation(id);
      if (navigation !== navigationRef.current) return;
      if (!c) {
        showToast("err", lang === "sv" ? "Kunde inte ladda chatt" : "Could not load chat");
        return;
      }
      setConvoId(c.id);
      setMessages(c.messages);
    } else {
      const c = loadLocalConversations().find((x) => x.id === id);
      if (!c) return;
      setConvoId(c.id);
      setMessages(c.messages);
    }
    setInput("");
    setAttach(null);
    setMobileDrawer(false);
    if (window.innerWidth < 1024) setSidebarOpen(false);
  };

  const removeConvo = async (id: string) => {
    const navigation = navigationRef.current;
    if (auth.isMember) await cloud.deleteConversation(id);
    else deleteLocalConversation(id);
    if (convoId === id && navigation === navigationRef.current) {
      navigationRef.current++;
      stopAll(false);
      setSavedBranch(null);
      setConvoId(null);
      setMessages([]);
    }
    void reloadSidebar();
  };

  const commitRename = async (id: string) => {
    const title = renameVal.trim().slice(0, 80);
    setRenamingId(null);
    if (!title) return;
    if (auth.isMember) await cloud.renameConversation(id, title);
    else {
      const list = loadLocalConversations();
      const c = list.find((x) => x.id === id);
      if (c) {
        c.title = title;
        c.updatedAt = Date.now();
        persistLocalMessages(id, c.messages, { title });
      }
    }
    void reloadSidebar();
  };

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return history;
    return history.filter((c) => c.title.toLowerCase().includes(q));
  }, [history, search]);

  const grouped = useMemo(() => groupByDate(filteredHistory, lang), [filteredHistory, lang]);
  const caps = useMemo(
    () => CAPABILITY_CARDS[lang].filter((c) => !("gen" in c && c.gen) || imageGenEnabled),
    [lang, imageGenEnabled]
  );
  const isEmpty = messages.length === 0 && activity === "idle";
  const rem = auth.remaining.messages;
  const lim = auth.limits.messagesPerDay;

  const autoResize = () => {
    const el = taRef.current;
    if (!el) return;
    const y = window.scrollY;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
    if (window.scrollY !== y) window.scrollTo(0, y); // collapsing the textarea must not move the page
  };

  /* ─── sidebar content (desktop + mobile drawer) ─── */
  const SidebarBody = (
    <div className="flex flex-col h-full min-h-0">
      <div className="p-3 border-b border-white/[0.06] space-y-2">
        <button
          type="button"
          disabled={creatingChat}
          onClick={() => void newChat()}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-accent-cyan/90 to-accent-purple/90 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          {lang === "sv" ? "Ny chatt" : "New chat"}
        </button>
        {phoneOnly && (
          <button
            type="button"
            onClick={() => { exportThread(); setMobileDrawer(false); }}
            disabled={!messages.length}
            className="w-full flex items-center justify-center gap-2 min-h-11 rounded-xl border border-white/[0.08] text-xs text-white/80 disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            {lang === "sv" ? "Exportera chatt (.md)" : "Export chat (.md)"}
          </button>
        )}
        {phoneOnly && (
          <button type="button" onClick={() => { void copyThread(); setMobileDrawer(false); }} disabled={!messages.length}
            className="w-full flex items-center justify-center gap-2 min-h-11 rounded-xl border border-white/[0.08] text-xs text-white/80 disabled:opacity-40">
            <Copy className="w-4 h-4" />{lang === "sv" ? "Kopiera chatt" : "Copy chat"}
          </button>
        )}
        {auth.isMember && (
          <button
            type="button"
            onClick={() => void newChat({ temporary: true })}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] text-muted hover:text-white border border-white/[0.06]"
            title={lang === "sv" ? "Ingen minnessparning" : "No memory saved"}
          >
            <Clock className="w-3 h-3" />
            {lang === "sv" ? "Tillfällig chatt" : "Temporary chat"}
          </button>
        )}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === "sv" ? "Sök…" : "Search…"}
            className="w-full pl-8 pr-2 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06] text-[12px] text-white placeholder:text-muted/50 focus:outline-none focus:border-accent-cyan/30"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-3 min-h-0">
        {grouped.length === 0 && (
          <p className="text-[11px] text-muted/50 px-2 py-4 leading-relaxed">
            {auth.isGuest
              ? lang === "sv"
                ? "Gästhistorik sparas tillfälligt på enheten."
                : "Guest history is temporary on this device."
              : lang === "sv"
                ? "Inga chattar ännu — starta en ny."
                : "No chats yet — start a new one."}
          </p>
        )}
        {grouped.map((g) => (
          <div key={g.label}>
            <div className="text-[10px] uppercase tracking-wider text-muted/50 px-2 mb-1">{g.label}</div>
            <div className="space-y-0.5">
              {g.items.map((c) => (
                <div
                  key={c.id}
                  className={`group flex gap-0.5 rounded-xl px-1.5 py-1.5 ${
                    convoId === c.id
                      ? "bg-accent-cyan/10 border border-accent-cyan/20"
                      : "hover:bg-white/[0.03] border border-transparent"
                  }`}
                >
                  {renamingId === c.id ? (
                    <form
                      className="flex-1 flex gap-1"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void commitRename(c.id);
                      }}
                    >
                      <input
                        autoFocus
                        value={renameVal}
                        onChange={(e) => setRenameVal(e.target.value)}
                        className="flex-1 min-w-0 px-1.5 py-1 rounded-md bg-black/40 border border-white/10 text-[12px] text-white"
                      />
                      <button type="submit" className="p-1 text-accent-cyan">
                        <Check className="w-3 h-3" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => void loadConvo(c.id)}
                        className="flex-1 min-w-0 text-left px-1"
                      >
                        <div className="text-[12px] text-white/85 truncate">{c.title}</div>
                      </button>
                      <button
                        type="button"
                        aria-label={lang === "sv" ? "Byt namn på chatt" : "Rename chat"}
                        className="opacity-70 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 p-1 text-muted hover:text-white"
                        onClick={() => {
                          setRenamingId(c.id);
                          setRenameVal(c.title);
                        }}
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        aria-label={lang === "sv" ? "Radera chatt" : "Delete chat"}
                        className="opacity-70 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 p-1 text-muted hover:text-red-300"
                        onClick={() => void removeConvo(c.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="p-2 border-t border-white/[0.06] space-y-1">
        <button
          type="button"
          onClick={() => setMemoryOpen(true)}
          className="w-full flex items-center gap-2 px-2 py-2 rounded-xl text-[11px] text-muted hover:text-white hover:bg-white/[0.04]"
        >
          <BrainCircuit className="w-3.5 h-3.5 text-accent-purple" />
          {lang === "sv" ? "Minne" : "Memory"}
          <span className="ml-auto font-mono text-accent-purple">
            {auth.isMember ? memory.length : lang === "sv" ? "Konto" : "Account"}
          </span>
          {auth.isMember && !memoryEnabled && <EyeOff className="w-3 h-3 text-muted" />}
        </button>
        <div className="px-2 py-1 text-[10px] text-muted/40 font-mono">
          {rem}/{lim} {lang === "sv" ? "msg idag" : "msg today"}
        </div>
      </div>
    </div>
  );

  const slashOn = /^\/[a-z]*$/i.test(input) && !attach;
  const slashItems = slashOn ? SLASH.filter((c) => c.cmd.startsWith(input.toLowerCase())) : [];
  const applySlash = (i: number) => {
    const it = slashItems[i % Math.max(1, slashItems.length)];
    if (!it) return;
    setInput(lang === "sv" ? it.sv : it.en);
    setSlashIdx(0);
    window.setTimeout(() => taRef.current?.focus({ preventScroll: true }), 0);
  };

  return (
    <section
      id="playground"
      className="playground-experience relative py-8 sm:py-10 md:py-12 [overflow-anchor:none]"
    >
      <div className="product-ambient-light" aria-hidden="true" />

      <div className="max-w-[1500px] mx-auto px-2 sm:px-4 lg:px-6 relative z-10">
        {phoneOnly ? (
          <div className="playground-introduction">
            <span className="section-badge text-accent-cyan">{lang === "sv" ? "DIN PLAYGROUND" : "YOUR PLAYGROUND"}</span>
            <h2>{lang === "sv" ? "Vad tänker du på?" : "What’s on your mind?"}</h2>
            <p>{lang === "sv" ? "Skriv, planera eller brainstorma. Testa som gäst eller logga in." : "Write, plan or brainstorm. Try it as a guest or sign in."}</p>
          </div>
        ) : (
        <div className="playground-introduction text-center mb-4 sm:mb-5">
          <span className="section-badge text-accent-cyan mb-4"><span className="font-mono text-[10px]" aria-hidden="true">02 /</span>{t.playground.badge}</span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-1">
            {t.playground.title}{" "}
            <span className="text-gradient">{t.playground.titleHighlight}</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted">{lang === "sv"
            ? `Du har sett vad som är möjligt — gör nu något eget. Skriv, planera, sammanfatta eller analysera på svenska och engelska. Prova direkt som gäst (${LIMITS.guest.messagesPerDay} meddelanden/dag) eller logga in gratis (${LIMITS.member.messagesPerDay}/dag) för minne du kan styra, historik och bildanalys.`
            : `You've seen what's possible — now make something of your own. Write, plan, summarize, or analyze in Swedish and English. Try free right now as a guest (${LIMITS.guest.messagesPerDay} messages/day) or sign in free (${LIMITS.member.messagesPerDay}/day) for memory you control, history, and image analysis.`}</p>
        </div>
        )}

        <PlaygroundArrival expanded={expanded} overlay={voiceOpen||showShortcuts||!!lightbox||mobileDrawer||memoryOpen}>
          <div
            id={phoneOnly ? "phone-chat" : undefined}
            data-playground-surface
            className={`playground-surface rounded-2xl sm:rounded-3xl overflow-hidden flex ${
              expanded
                ? "fixed inset-0 sm:inset-3 z-[80] rounded-none sm:rounded-3xl"
                : "h-[min(88dvh,940px)] min-h-[520px]"
            }`}
          >
            {/* Desktop sidebar */}
            <AnimatePresence initial={false}>
              {sidebarOpen && (
                <motion.aside
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 240, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="hidden md:flex flex-col border-r border-white/[0.06] bg-[#07070e] shrink-0 overflow-hidden"
                  style={{ maxWidth: 240 }}
                >
                  {SidebarBody}
                </motion.aside>
              )}
            </AnimatePresence>

            {/* Main column + optional Workspace */}
            <div className="flex-1 flex min-w-0 min-h-0">
            <div className="flex-1 flex flex-col min-w-0 min-h-0">
              {/* Header */}
              <div data-phone-chat-header={phoneOnly || undefined} className="flex items-center justify-between gap-2 px-2.5 sm:px-3 py-2 border-b border-white/[0.06] bg-[#080810]/90 shrink-0">
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (window.innerWidth < 768) setMobileDrawer(true);
                      else setSidebarOpen((v) => !v);
                    }}
                    className="p-2 rounded-lg border border-white/[0.06] text-muted hover:text-white"
                    aria-label={phoneOnly ? (lang === "sv" ? "Chatthistorik" : "Chat history") : "Sidebar"}
                    aria-expanded={phoneOnly ? mobileDrawer : undefined}
                    aria-controls={phoneOnly && mobileDrawer ? "phone-chat-history" : undefined}
                  >
                    <PanelLeft className="w-4 h-4" />
                  </button>
                  <BudAILogo size="xs" animated mode={activity !== "idle" ? "thinking" : "idle"} />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate flex items-center gap-1.5">
                      <BudAIWordmark />
                      <span
                        data-phone-guest-status={phoneOnly || undefined}
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md border ${
                          auth.isMember
                            ? "text-accent-cyan border-accent-cyan/25 bg-accent-cyan/10"
                            : "text-muted border-white/10"
                        }`}
                      >
                        {auth.isMember
                          ? lang === "sv"
                            ? "konto"
                            : "account"
                          : lang === "sv"
                            ? "gäst"
                            : "guest"}
                      </span>
                      {temporary && (
                        <span className="text-[10px] text-amber-200/90 border border-amber-400/25 px-1.5 py-0.5 rounded-md">
                          {lang === "sv" ? "tillfällig" : "temp"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  {busy ? (
                    <button
                      type="button"
                      onClick={() => stopAll()}
                      aria-label={lang === "sv" ? "Stoppa svaret" : "Stop response"}
                      className="p-2 rounded-lg text-red-300/80 hover:text-red-200 hover:bg-red-500/10"
                      title="Stop"
                    >
                      <StopCircle className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void newChat()}
                      aria-label={lang === "sv" ? "Starta ny chatt" : "Start new chat"}
                      className="p-2 rounded-lg text-muted hover:text-white hover:bg-white/5"
                      title={lang === "sv" ? "Ny chatt" : "New chat"}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  )}
                  {!phoneOnly && (
                    <button
                      type="button"
                      onClick={exportThread}
                      disabled={!messages.length}
                      aria-label={lang === "sv" ? "Exportera" : "Export"}
                      className="p-2 rounded-lg text-muted hover:text-white hover:bg-white/5 disabled:opacity-30"
                      title={lang === "sv" ? "Exportera (.md)" : "Export (.md)"}
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  )}
                  {!auth.isMember && !phoneOnly && (
                    <button
                      type="button"
                      onClick={() => auth.openAuth()}
                      aria-label={lang === "sv" ? "Logga in" : "Sign in"}
                      className="ml-1 flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-accent-cyan/15 border border-accent-cyan/25 text-accent-cyan text-[11px] font-semibold"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{lang === "sv" ? "Logga in" : "Sign in"}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={expanded ? "Minimera" : "Maximera"}
                    onClick={() => setExpanded((e) => !e)}
                    className="p-2 rounded-lg text-muted hover:text-white hover:bg-white/5"
                  >
                    {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                  {/* Single "more" button — copy / PDF / Word / share / shortcuts / logout */}
                  <details className="relative pg-header-more">
                    <summary
                      className="flex cursor-pointer list-none items-center justify-center w-8 h-8 rounded-lg text-muted hover:text-white hover:bg-white/5 [&::-webkit-details-marker]:hidden"
                      aria-label={lang === "sv" ? "Mer" : "More"}
                    >
                      <span className="flex gap-0.5" aria-hidden>
                        <span className="w-1 h-1 rounded-full bg-current" />
                        <span className="w-1 h-1 rounded-full bg-current" />
                        <span className="w-1 h-1 rounded-full bg-current" />
                      </span>
                    </summary>
                    <div className="absolute right-0 z-30 mt-1 w-48 rounded-xl border border-white/[0.08] bg-[#07070e]/95 p-1 shadow-2xl backdrop-blur-xl">
                      <button
                        type="button"
                        disabled={!messages.length}
                        onClick={(e) => { void copyThread(); e.currentTarget.closest("details")?.removeAttribute("open"); }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-white/80 hover:bg-white/5 disabled:opacity-30"
                      >
                        <Copy className="w-3.5 h-3.5 opacity-70" />
                        {lang === "sv" ? "Kopiera chatt" : "Copy chat"}
                      </button>
                      <button
                        type="button"
                        disabled={!messages.length}
                        onClick={(e) => { exportRich("doc"); e.currentTarget.closest("details")?.removeAttribute("open"); }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-white/80 hover:bg-white/5 disabled:opacity-30"
                      >
                        <FileDown className="w-3.5 h-3.5 opacity-70" />
                        Word (.doc)
                      </button>
                      <button
                        type="button"
                        disabled={!messages.length}
                        onClick={(e) => { exportRich("pdf"); e.currentTarget.closest("details")?.removeAttribute("open"); }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-white/80 hover:bg-white/5 disabled:opacity-30"
                      >
                        <FileDown className="w-3.5 h-3.5 opacity-70" />
                        PDF
                      </button>
                      <button
                        type="button"
                        disabled={!messages.length}
                        onClick={(e) => { void shareThread(); e.currentTarget.closest("details")?.removeAttribute("open"); }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-white/80 hover:bg-white/5 disabled:opacity-30"
                      >
                        <Share2 className="w-3.5 h-3.5 opacity-70" />
                        {lang === "sv" ? "Dela länk" : "Share link"}
                      </button>
                      <div className="my-1 h-px bg-white/5" />
                      <button
                        type="button"
                        onClick={(e) => { setShowShortcuts(true); e.currentTarget.closest("details")?.removeAttribute("open"); }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-white/80 hover:bg-white/5"
                      >
                        <Command className="w-3.5 h-3.5 opacity-70" />
                        {lang === "sv" ? "Genvägar" : "Shortcuts"}
                        <span className="ml-auto text-[10px] text-muted/50 font-mono">⌘/</span>
                      </button>
                      {auth.isMember && (
                        <button
                          type="button"
                          onClick={(e) => { void auth.signOut(); e.currentTarget.closest("details")?.removeAttribute("open"); }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-white/60 hover:bg-white/5 hover:text-white/80"
                        >
                          <LogOut className="w-3.5 h-3.5 opacity-70" />
                          {lang === "sv" ? "Logga ut" : "Sign out"}
                        </button>
                      )}
                    </div>
                  </details>
                </div>
              </div>

              {(savedWorkspace || (workspace && !workspaceVisible)) && <div className="flex items-center gap-3 px-3 py-2 border-b border-white/[0.06] text-[11px] text-white/70" data-workspace-return>
                {workspace && !workspaceVisible && <button type="button" className="text-accent-cyan hover:text-white" onClick={() => setWorkspaceVisible(true)}>{lang === "sv" ? "Återgå till öppet utkast" : "Return to open draft"}</button>}
                {savedWorkspace && !temporary && <><button type="button" className="text-accent-cyan hover:text-white" onClick={resumeSavedDraft}>{lang === "sv" ? "Öppna sparat utkast" : "Open saved draft"}</button><button type="button" className="text-white/60 hover:text-white" onClick={removeSavedDraft}>{lang === "sv" ? "Radera sparat" : "Delete saved"}</button><span className="hidden sm:inline">{lang === "sv" ? "Endast på denna enhet" : "On this device only"}</span></>}
              </div>}
              {intentId === "research" && <p className="px-3 py-2 text-xs text-white/70 border-b border-white/[0.06]" role="status">{lang === "sv" ? "Research strukturerar analysen men söker inte på webben. Kontrollera fakta och källor själv." : "Research structures the analysis but does not search the web. Verify facts and sources yourself."}</p>}
              {/* Controls strip: single Mode dropdown + model / language / short on the right */}
              <div className="flex items-center gap-1 px-3 py-1.5 border-b border-white/[0.04] shrink-0">
                {/* Single Mode dropdown — replaces the 5-pill clutter */}
                <details
                  ref={modeMenuRef}
                  className="relative pg-mode-menu"
                  open={modeMenuOpen}
                  onToggle={(e) => setModeMenuOpen((e.currentTarget as HTMLDetailsElement).open)}
                >
                  <summary
                    className="flex cursor-pointer list-none items-center gap-1 px-2 py-1 rounded-md text-[12px] text-white/80 hover:bg-white/5 [&::-webkit-details-marker]:hidden"
                    aria-label={lang === "sv" ? "Välj läge" : "Choose mode"}
                  >
                    <span className="text-accent-cyan">
                      {(INTENT_PRESETS[lang] || INTENT_PRESETS.en).find((x) => x.id === intentId)?.label}
                    </span>
                    <ChevronDown className={`w-3 h-3 text-muted/60 transition-transform ${modeMenuOpen ? "rotate-180" : ""}`} />
                  </summary>
                  <div className="absolute left-0 z-30 mt-1 w-44 rounded-lg border border-white/[0.08] bg-[#07070e]/95 p-1 shadow-2xl backdrop-blur-xl">
                    {(INTENT_PRESETS[lang] || INTENT_PRESETS.en).map((it) => (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() => {
                          setIntentId(it.id);
                          setMode(it.id === "dual" ? "dual" : mode === "concise" ? "concise" : "single");
                          setModeMenuOpen(false);
                          if (modeMenuRef.current) modeMenuRef.current.open = false;
                        }}
                        className={`flex w-full items-start gap-2 rounded-md px-2.5 py-1.5 text-left text-[12px] ${
                          intentId === it.id ? "bg-accent-cyan/10 text-accent-cyan" : "text-white/75 hover:bg-white/5"
                        }`}
                      >
                        <span className="font-medium">{it.label}</span>
                      </button>
                    ))}
                    <p className="px-2.5 pt-1 pb-0.5 text-[10px] text-muted/40 leading-snug">
                      {(INTENT_PRESETS[lang] || INTENT_PRESETS.en).find((x) => x.id === intentId)?.hint}
                    </p>
                  </div>
                </details>

                <span className="flex-1" aria-hidden />

                {/* Model indicator */}
                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-muted/50 shrink-0">
                  <span className="w-1 h-1 rounded-full bg-accent-green shrink-0" />
                  {modelOptions.length>1
                    ? <select aria-label={lang==="sv"?"AI-modell":"AI model"} value={modelTier} onChange={e=>{const id=e.target.value as "quality"|"fast"|"deep";setModelTier(id);try{localStorage.setItem("budai_model_tier",id);}catch{/* optional */}}} className="pg-model-picker bg-transparent outline-none text-[10px]">{modelOptions.map(o=><option key={o.id} value={o.id}>{lang==="sv"?({quality:"Kvalitet",fast:"Snabb",deep:"Djup"}[o.id]):o.label}</option>)}</select>
                    : "BudAI"
                  }
                </span>
                {/* Language toggle */}
                <div
                  className="flex p-px gap-px shrink-0"
                  role="group"
                  aria-label={lang === "sv" ? "Svarspråk" : "Answer language"}
                >
                  {(["en", "sv"] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setAnswerLang(code)}
                      aria-pressed={answerLang === code}
                      className={`px-1.5 py-0.5 text-[10px] font-semibold rounded ${
                        answerLang === code
                          ? "text-accent-cyan"
                          : "text-muted/40 hover:text-white/70"
                      }`}
                    >
                      {code.toUpperCase()}
                    </button>
                  ))}
                </div>
                {/* Short toggle */}
                <button
                  type="button"
                  onClick={() => setMode((m) => (m === "concise" ? "single" : "concise"))}
                  aria-pressed={mode === "concise"}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-medium shrink-0 ${
                    mode === "concise"
                      ? "text-accent-cyan"
                      : "text-muted/40 hover:text-white/70"
                  }`}
                  title={lang === "sv" ? "Korta svar" : "Short replies"}
                >
                  {lang === "sv" ? "Kort" : "Short"}
                </button>
              </div>

              {/* Messages / empty */}
              <div
                ref={scrollRef}
                role="log"
                onScroll={(e) => {
                  const el = e.currentTarget;
                  const near = el.scrollHeight - el.scrollTop - el.clientHeight < 160;
                  stickRef.current = near;
                  setAtBottom(near);
                }}
                aria-live="polite"
                className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 min-h-0"
                style={{ WebkitOverflowScrolling: "touch" }}
              >
                {isEmpty && (
                  <div data-phone-empty={phoneOnly || undefined} className="flex flex-col items-center justify-center min-h-[300px] sm:min-h-[380px] px-2 relative">
                    <div className="absolute inset-0 pointer-events-none opacity-40">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-accent-cyan/10 blur-3xl" />
                      <div className="absolute top-1/3 left-1/3 w-40 h-40 rounded-full bg-accent-purple/10 blur-3xl" />
                    </div>
                    {phoneOnly ? <div className="phone-empty-welcome">
                      <span>BUDAI / {lang === "sv" ? "FÖRHANDSVISNING" : "PREVIEW"}</span>
                      <h3>{lang === "sv" ? "Vad skapar vi idag?" : "What shall we make?"}</h3>
                      <p>{lang === "sv" ? "Skriv nedan eller börja med en idé." : "Write below or start with an idea."}</p>
                      <div className="phone-quick-ideas" role="group" aria-label={lang === "sv" ? "Snabba idéer" : "Quick ideas"}>
                        {caps.filter(c => c.icon === "create" || c.icon === "analyze" || c.icon === "plan").map(c =>
                          <button key={c.icon} type="button" aria-label={`${lang === "sv" ? "Börja med" : "Start with"}: ${c.title}`} onClick={() => replaceComposer(c.prompt)}>{c.title}</button>
                        )}
                      </div>
                      <small>{lang === "sv" ? "Fler idéer nedanför ↓" : "More ideas below ↓"}</small>
                    </div> : <>
                    <div className="mb-6 relative">
                      <BudAILogo size="xl" animated />
                    </div>
                    <div className="inline-flex items-center gap-1.5 mb-3 px-2.5 py-1 rounded-full border border-accent-green/25 bg-accent-green/10 text-[10px] font-mono text-accent-green">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse" />
                      {lang === "sv" ? "UTVECKLARPREVIEW · SV / EN" : "DEVELOPER PREVIEW · SV / EN"}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white mb-1.5 tracking-tight relative">
                      {lang === "sv" ? "Vad arbetar vi med idag?" : "What are we working on?"}
                    </h3>
                    <p className="text-sm text-muted mb-6 text-center max-w-md leading-relaxed">
                      {lang === "sv"
                        ? "Skriv, analysera, planera eller bifoga en bild på svenska och engelska — längre strukturerade svar öppnas i Workspace."
                        : "Write, analyze, plan, or attach an image in Swedish and English — longer structured outputs open in Workspace."}
                    </p>
                    </>}
                    <SignalWorkflows lang={lang} onSelect={(prompt, intent) => {
                      if (!replaceComposer(prompt)) return;
                      setIntentId(intent);
                      setMode("single");
                    }} />
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 w-full max-w-xl">
                      {caps.map((c) => (
                        <button
                          key={c.title}
                          type="button"
                          onClick={() => {
                            if ("voice" in c && c.voice) {
                              toggleMic();
                              return;
                            }
                            if ("needsImage" in c && c.needsImage) {
                              if (!replaceComposer(c.prompt)) return;
                              fileRef.current?.click();
                              return;
                            }
                            if ("gen" in c && c.gen) {
                              if (!imageGenEnabled) {
                                showToast(
                                  "warn",
                                  lang === "sv"
                                    ? "Bildgenerering kommer snart."
                                    : "Image generation coming soon."
                                );
                                return;
                              }
                              if (!replaceComposer(c.prompt)) return;
                              setGenMode(true);
                              return;
                            }
                            replaceComposer(c.prompt);
                          }}
                          className="pg-suggest-chip text-left rounded-2xl border border-white/[0.09] bg-gradient-to-b from-white/[0.06] to-white/[0.02] hover:border-accent-cyan/40 hover:from-accent-cyan/[0.08] hover:to-accent-purple/[0.04] p-3.5 transition-all duration-200 group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center text-accent-cyan mb-2.5 group-hover:scale-105 transition-transform">
                            {c.icon === "vision" && <Eye className="w-4 h-4" />}
                            {c.icon === "gen" && <Wand2 className="w-4 h-4" />}
                            {c.icon === "voice" && <Mic className="w-4 h-4" />}
                            {c.icon === "memory" && <BrainCircuit className="w-4 h-4" />}
                            {c.icon === "create" && <Sparkles className="w-4 h-4" />}
                            {c.icon === "analyze" && <Shield className="w-4 h-4" />}
                            {c.icon === "plan" && <ListTodo className="w-4 h-4" />}
                          </div>
                          <div className="text-[13px] font-semibold text-white/90">{c.title}</div>
                          {"blurb" in c && c.blurb ? (
                            <div className="text-[10px] text-muted mt-0.5">{c.blurb}</div>
                          ) : null}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={runInspire}
                      disabled={busy}
                      className="mt-5 group inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-accent-cyan/25 bg-gradient-to-r from-accent-cyan/10 to-accent-purple/10 hover:from-accent-cyan/20 hover:to-accent-purple/20 text-sm text-white/90 transition-all shadow-[0_0_30px_rgba(0,229,255,0.08)]"
                    >
                      <Dices className="w-4 h-4 text-accent-cyan group-hover:rotate-12 transition-transform" />
                      <span className="font-medium">
                        {lang === "sv" ? "Inspirera mig" : "Surprise me"}
                      </span>
                      <span className="text-[10px] text-muted font-mono hidden sm:inline">
                        {lang === "sv" ? "förslag att redigera" : "editable suggestion"}
                      </span>
                    </button>
                  </div>
                )}

                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-2.5 pg-msg-enter ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                  >
                    {msg.role === "user" ? (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10">
                        <User className="w-4 h-4 text-white/70" />
                      </div>
                    ) : (
                      <AssistantMark size={34} state={msg.id === messages[messages.length - 1]?.id && activity !== "idle" ? "talking" : "idle"} />
                    )}
                    <div
                      className={`min-w-0 max-w-[min(100%,820px)] space-y-2 ${
                        msg.role === "user" ? "items-end" : ""
                      }`}
                    >
                      {msg.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setLightbox(msg.imageUrl!)}
                          className="block overflow-hidden rounded-xl border border-white/10 max-w-[min(100%,280px)] shadow-lg"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={msg.imageUrl} alt="" className="w-full h-auto" />
                        </button>
                      )}

                      {dualPick[msg.id] && dualPick[msg.id]!.length >= 2 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {dualPick[msg.id]!.map((opt, oi) => (
                            <button
                              key={oi}
                              type="button"
                              onClick={() => {
                                setMessages((p) =>
                                  p.map((m) =>
                                    m.id === msg.id ? { ...m, content: opt.body } : m
                                  )
                                );
                                setDualPick((d) => {
                                  const n = { ...d };
                                  delete n[msg.id];
                                  return n;
                                });
                                if (isWorkspaceWorthy(opt.body)) {
                                  openWorkspace(msg.id, opt.body);
                                }
                              }}
                              className="text-left p-3.5 rounded-2xl border border-white/[0.1] bg-gradient-to-b from-white/[0.06] to-white/[0.02] hover:border-accent-cyan/40 hover:shadow-[0_8px_32px_rgba(0,229,255,0.12)] transition-all"
                            >
                              <div className="text-xs font-semibold text-accent-cyan mb-1">
                                {opt.title}
                              </div>
                              <div className="text-[13px] text-white/80 line-clamp-6">
                                {renderMarkdown(opt.body)}
                              </div>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <>
                        {msg.role === "assistant" && (
                          <p className="flex items-center gap-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-accent-cyan/80">
                            BudAI <span className="font-normal normal-case tracking-normal text-muted">· {lang === "sv" ? "Byggroboten" : "Builder Bot"}</span>
                          </p>
                        )}
                        <div
                          className={`px-3.5 py-2.5 rounded-2xl text-[13px] sm:text-sm border leading-relaxed ${
                            msg.role === "user"
                              ? "bg-accent-cyan/10 border-accent-cyan/20 text-white whitespace-pre-wrap"
                              : msg.error
                                ? "bg-red-500/10 border-red-400/25 text-red-100 whitespace-pre-wrap"
                                : "bg-white/[0.04] border-white/[0.07] text-white/90"
                          }`}
                        >
                          {msg.error && (
                            <AlertCircle className="w-3.5 h-3.5 inline mr-1.5 mb-0.5 text-red-300" />
                          )}
                          {renderMarkdown(msg.content)}
                        </div></>
                      )}
                      {msg.role === "user" && !msg.imageUrl && activity === "idle" && editingId !== msg.id && (
                        <button
                          type="button"
                          onClick={() => { setEditingId(msg.id); setEditText(msg.content); }}
                          className="pg-msg-tool mt-1 text-[10px] text-muted/60 hover:text-accent-cyan"
                        >
                          {lang === "sv" ? "Redigera" : "Edit"}
                        </button>
                      )}
                      {editingId === msg.id && (
                        <div className="mt-2 w-full max-w-md space-y-2">
                          <textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            rows={3}
                            className="w-full rounded-xl border border-accent-cyan/30 bg-black/40 p-3 text-sm text-white outline-none"
                          />
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setEditingId(null)} className="pg-msg-tool px-3 py-1.5 text-xs text-muted hover:text-white">
                              {lang === "sv" ? "Avbryt" : "Cancel"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const idx = messages.findIndex((m) => m.id === msg.id);
                                if (idx < 0 || !editText.trim()) return;
                                setSavedBranch(messages);
                                setEditingId(null);
                                void runPrompt(editText.trim(), { base: messages.slice(0, idx) });
                              }}
                              className="pg-msg-tool rounded-lg bg-accent-cyan px-3 py-1.5 text-xs font-semibold text-[#020205]"
                            >
                              {lang === "sv" ? "Skicka om" : "Resend"}
                            </button>
                          </div>
                        </div>
                      )}

                      {msg.error && lastFailed && (
                        <button
                          type="button"
                          onClick={() => {
                            const f = lastFailed;
                            // Replace the failed turn rather than adding the same user prompt twice.
                            const errorIndex = messages.findIndex(m => m.id === msg.id);
                            let userIndex = errorIndex - 1;
                            while (userIndex >= 0 && messages[userIndex].role !== "user") userIndex--;
                            const base = userIndex >= 0 ? messages.slice(0, userIndex) : messages.filter(m => m.id !== msg.id);
                            const retryMessageId = userIndex >= 0 ? messages[userIndex].id : undefined;
                            if (f.gen) void runImageGen(f.text, false, base, retryMessageId);
                            else void runPrompt(f.text, { image: f.image, base, retryMessageId });
                          }}
                          className="pg-msg-tool inline-flex items-center gap-1.5 text-[11px] text-accent-cyan hover:text-white"
                        >
                          <RefreshCw className="w-3 h-3" />
                          {lang === "sv" ? "Försök igen" : "Retry"}
                        </button>
                      )}

                      {msg.role === "assistant" && !msg.error && !dualPick[msg.id] && (
                        <div className="pg-msg-tools flex flex-wrap gap-1.5 opacity-80 hover:opacity-100 transition-opacity">
                          {isWorkspaceWorthy(msg.content) && (
                            <button
                              type="button"
                              onClick={() => openWorkspace(msg.id, msg.content)}
                              className="pg-msg-tool inline-flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded-lg border border-accent-cyan/25 bg-accent-cyan/10 text-accent-cyan hover:bg-accent-cyan/15"
                            >
                              <PanelRight className="w-3 h-3" />
                              {lang === "sv" ? "Workspace" : "Workspace"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(msg.content);
                                showToast("ok", lang === "sv" ? "Kopierat" : "Copied");
                              } catch {
                                showToast("err", "Copy failed");
                              }
                            }}
                            className="pg-msg-tool inline-flex items-center gap-1 text-[10px] text-muted hover:text-white px-1.5 py-1"
                          >
                            <Copy className="w-3 h-3" />
                            {lang === "sv" ? "Kopiera" : "Copy"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const idx = messages.findIndex((m) => m.id === msg.id);
                              let userIdx = -1;
                              for (let i = idx - 1; i >= 0; i--) {
                                if (messages[i].role === "user") {
                                  userIdx = i;
                                  break;
                                }
                              }
                              if (userIdx < 0 || messages[userIdx].imageUrl) return;
                              void runPrompt(messages[userIdx].content, { base: messages.slice(0, userIdx) });
                            }}
                            className="pg-msg-tool inline-flex items-center gap-1 text-[10px] text-muted hover:text-white px-1.5 py-1"
                          >
                            <RefreshCw className="w-3 h-3" />
                            {lang === "sv" ? "Generera om" : "Regenerate"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const instruction = lang === "sv"
                                ? "Fortsätt på det här svaret — gå djupare och gör det mer konkret."
                                : "Continue this answer — go deeper and make it more concrete.";
                              if (msg.content.length > 3200) {
                                showToast("warn", lang === "sv" ? "Svaret är för långt för åtgärden. Öppna Workspace och välj en kortare del." : "This answer is too long for the action. Open Workspace and select a shorter part.");
                                return;
                              }
                              void runPrompt(`${instruction}\n\n---\n${msg.content}`, { image: null });
                            }}
                            className="pg-msg-tool inline-flex items-center gap-1 text-[10px] text-muted hover:text-white px-1.5 py-1"
                          >
                            <Sparkles className="w-3 h-3" />
                            {lang === "sv" ? "Fortsätt" : "Continue"}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const snippet = `${msg.content}\n\n— BudAI (stilledev.se)`;
                                if (typeof navigator.share === "function") {
                                  await navigator.share({ title: "BudAI", text: snippet });
                                  return;
                                }
                                await navigator.clipboard.writeText(snippet);
                                showToast(
                                  "ok",
                                  lang === "sv" ? "Svar kopierat — klistra in var du vill" : "Reply copied — paste anywhere"
                                );
                              } catch {
                                /* user cancelled or clipboard error */
                              }
                            }}
                            className="pg-msg-tool inline-flex items-center gap-1 text-[10px] text-muted hover:text-white px-1.5 py-1"
                          >
                            <Share2 className="w-3 h-3" />
                            {lang === "sv" ? "Dela" : "Share"}
                          </button>
                          <button
                            type="button"
                            aria-label={lang === "sv" ? "Bra svar" : "Helpful reply"}
                            aria-pressed={feedback[msg.id] === "up"}
                            onClick={() => rateMessage(msg.id, "up")}
                            className={`pg-msg-tool inline-flex items-center gap-1 text-[10px] px-1.5 py-1 ${
                              feedback[msg.id] === "up" ? "text-accent-green" : "text-muted hover:text-white"
                            }`}
                            title="Good"
                          >
                            <ThumbsUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            aria-label={lang === "sv" ? "Mindre bra svar" : "Unhelpful reply"}
                            aria-pressed={feedback[msg.id] === "down"}
                            onClick={() => rateMessage(msg.id, "down")}
                            className={`pg-msg-tool inline-flex items-center gap-1 text-[10px] px-1.5 py-1 ${
                              feedback[msg.id] === "down" ? "text-red-300" : "text-muted hover:text-white"
                            }`}
                            title="Bad"
                          >
                            <ThumbsDown className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      {msg.generated && msg.imageUrl && (
                        <div className="pg-msg-tools flex flex-wrap gap-2">
                          <a
                            href={msg.imageUrl}
                            download="budai-image.png"
                            className="pg-msg-tool inline-flex items-center gap-1 text-[10px] text-muted hover:text-white"
                          >
                            <Download className="w-3 h-3" /> Download
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              void runImageGen(
                                lang === "sv"
                                  ? `Variation av: ${messages.find((m) => m.role === "user" && m.ts <= msg.ts)?.content || "bilden"}`
                                  : `Variation of: ${messages.find((m) => m.role === "user" && m.ts <= msg.ts)?.content || "the image"}`
                              )
                            }
                            className="pg-msg-tool inline-flex items-center gap-1 text-[10px] text-muted hover:text-white"
                          >
                            <RotateCcw className="w-3 h-3" />
                            {lang === "sv" ? "Variation" : "Variation"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {activity === "idle" &&
                  messages.length > 0 &&
                  messages[messages.length - 1].role === "assistant" &&
                  !messages[messages.length - 1].error && (
                    <div className="flex flex-wrap gap-1.5 pl-10 pt-0.5">
                      {(lang === "sv"
                        ? [
                            ["Kortare", "Gör det kortare."],
                            ["Mer detaljer", "Lägg till mer detaljer."],
                            ["Mer formellt", "Skriv om det i en mer formell ton."],
                            ["Som lista", "Gör om det till en tydlig lista."],
                            ["Handlingsplan", "Gör om det till en konkret handlingsplan med prioriteringar och nästa steg."],
                            ["På engelska", "Översätt det till engelska med samma ton."],
                          ]
                        : [
                            ["Shorter", "Make that shorter."],
                            ["More detail", "Add more detail."],
                            ["More formal", "Rewrite that in a more formal tone."],
                            ["As a list", "Turn that into a clear list."],
                            ["Action plan", "Turn that into a concrete action plan with priorities and next steps."],
                            ["In Swedish", "Translate that to Swedish keeping the same tone."],
                          ]
                      ).map(([label, prompt]) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => void runPrompt(prompt)}
                          className="rounded-full border border-white/[0.08] bg-white/[0.02] px-2.5 py-1 text-[11px] text-muted transition-colors hover:border-accent-cyan/35 hover:text-accent-cyan"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}

                {/* Live activity — cinematic thinking */}
                {(typingText || (busy && activity !== "typing")) && (
                  <div className="flex gap-2.5">
                    <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-accent-cyan/90 to-accent-purple/90 p-[2px] shrink-0 shadow-[0_0_24px_rgba(0,229,255,0.35)]">
                      <div className="w-full h-full rounded-[10px] bg-[#07070e] flex items-center justify-center overflow-hidden">
                        <AssistantMark size={26} state="thinking" />
                      </div>
                      {busy && !typingText && (
                        <span className="absolute -inset-1 rounded-xl border border-accent-cyan/30 logo-pulse-ring pointer-events-none" />
                      )}
                    </div>
                    <div className="relative bg-gradient-to-br from-white/[0.06] to-white/[0.02] px-3.5 py-2.5 rounded-2xl border border-accent-cyan/20 text-sm text-white/90 min-w-[140px] max-w-[min(100%,520px)] overflow-hidden shadow-[0_0_40px_rgba(0,229,255,0.08)]">
                      <div className="absolute inset-0 pointer-events-none opacity-40">
                        <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent_20%,rgba(0,229,255,0.12)_45%,transparent_70%)] playground-shimmer" />
                      </div>
                      {typingText ? (
                        <div className="relative whitespace-pre-wrap leading-relaxed">
                          {renderMarkdownRaw(closeFences(typingText))}
                          <span className="inline-block w-1.5 h-4 ml-0.5 align-middle rounded-sm bg-accent-cyan/80 animate-pulse" aria-hidden />
                        </div>
                      ) : (
                        <div className="relative space-y-2">
                          <div className="flex items-center gap-2 text-[12px] text-accent-cyan font-medium">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-cyan opacity-50" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-cyan" />
                            </span>
                            {activityLabel(activity, lang)}
                          </div>
                          <div className="flex gap-1">
                            {[0, 1, 2, 3, 4].map((d) => (
                              <span
                                key={d}
                                className="h-1 flex-1 rounded-full bg-white/[0.06] overflow-hidden"
                              >
                                <span
                                  className="block h-full rounded-full bg-gradient-to-r from-accent-cyan to-accent-purple"
                                  style={{
                                    width: "40%",
                                    animation: `playground-bar 1.1s ease-in-out ${d * 0.12}s infinite alternate`,
                                  }}
                                />
                              </span>
                            ))}
                          </div>
                          <p className="text-[10px] text-muted/70 font-mono">
                            {lang === "sv"
                              ? "BudAI Core · nordic path"
                              : "BudAI Core · nordic path"}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Composer */}
              <div className="shrink-0 border-t border-white/[0.08] pg-composer-shell p-2.5 sm:p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                {attach && (
                  <div className="mb-2 flex items-center gap-2">
                    <div className="relative inline-block">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={attach.preview}
                        alt={attach.name}
                        className="h-16 w-16 object-cover rounded-xl border border-white/15"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (attach.preview.startsWith("blob:")) URL.revokeObjectURL(attach.preview);
                          setAttach(null);
                        }}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-black border border-white/20 flex items-center justify-center"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-[11px] text-muted">
                      <div className="text-white/80 truncate max-w-[160px]">{attach.name}</div>
                      <div>{(attach.size / 1024).toFixed(0)} KB · ready</div>
                      <button
                        type="button"
                        className="text-accent-cyan hover:underline"
                        onClick={() => fileRef.current?.click()}
                      >
                        {lang === "sv" ? "Byt" : "Replace"}
                      </button>
                    </div>
                  </div>
                )}

                {genMode && imageGenEnabled && (
                  <div className="mb-2 text-[11px] text-accent-purple flex items-center gap-1.5 px-1">
                    <Wand2 className="w-3.5 h-3.5" />
                    {lang === "sv"
                      ? "Bildgenerering — beskriv vad som ska skapas"
                      : "Image generation — describe what to create"}
                  </div>
                )}
                {listening && (
                  <div className="mb-2 text-[11px] text-accent-green flex items-center gap-1.5 px-1">
                    <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
                    {lang === "sv" ? "Lyssnar — prata nu" : "Listening — speak now"}
                  </div>
                )}

                {toolsOpen && (
                  <div data-phone-tools={phoneOnly || undefined} className="mb-2 flex flex-wrap gap-1 px-2 py-1.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                    {phoneOnly && (
                      <button
                        type="button"
                        onClick={() => { runInspire(); setToolsOpen(false); }}
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] text-muted hover:text-accent-cyan disabled:opacity-40"
                      >
                        <Dices className="w-3.5 h-3.5" />
                        {lang === "sv" ? "Inspirera" : "Surprise"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        fileRef.current?.click();
                        setToolsOpen(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] text-muted hover:text-accent-cyan"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      {lang === "sv" ? "Bifoga bild" : "Attach image"}
                    </button>
                    <button
                      type="button"
                      onClick={toggleMic}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] ${
                        listening
                          ? "text-accent-green bg-accent-green/10"
                          : "text-muted hover:text-accent-green"
                      }`}
                    >
                      <Mic className="w-3.5 h-3.5" />
                      {lang === "sv" ? "Röst" : "Voice"}
                    </button>
                    {imageGenEnabled && (
                      <button
                        type="button"
                        onClick={() => {
                          setGenMode((g) => !g);
                          setToolsOpen(false);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] ${
                          genMode
                            ? "text-accent-cyan bg-accent-cyan/10"
                            : "text-muted hover:text-accent-cyan"
                        }`}
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        {lang === "sv" ? "Skapa bild" : "Create image"}
                      </button>
                    )}
                  </div>
                )}

                {slashItems.length > 0 && (
                  <div role="listbox" className="mb-2 overflow-hidden rounded-xl border border-white/10 bg-[#07070e]/95 shadow-2xl">
                    {slashItems.map((c, i) => (
                      <button
                        key={c.cmd}
                        type="button"
                        role="option"
                        aria-selected={i === slashIdx % slashItems.length}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          applySlash(i);
                        }}
                        className={`flex w-full items-center justify-between gap-4 px-3.5 py-2 text-left text-xs transition-colors ${
                          i === slashIdx % slashItems.length ? "bg-accent-cyan/10 text-white" : "text-white/70 hover:bg-white/5"
                        }`}
                      >
                        <span className="font-mono text-accent-cyan">{c.cmd}</span>
                        <span className="text-muted">{lang === "sv" ? c.d[1] : c.d[0]}</span>
                      </button>
                    ))}
                  </div>
                )}
                {!atBottom && messages.length > 0 && (
                  <div className="mb-2 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        stickRef.current = true;
                        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
                      }}
                      className="rounded-full border border-accent-cyan/30 bg-accent-cyan/10 px-3 py-1 text-[11px] text-accent-cyan hover:bg-accent-cyan/20 transition-colors"
                    >
                      ↓ {lang === "sv" ? "Senaste" : "Latest"}
                    </button>
                  </div>
                )}
                {savedBranch && (
                  <div className="mb-2 flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] text-muted">
                    <span>{lang === "sv" ? "Tidigare version sparad" : "Earlier version saved"}</span>
                    <button type="button" className="text-accent-cyan hover:text-white" onClick={() => { setMessages(savedBranch); setSavedBranch(null); }}>
                      {lang === "sv" ? "Återställ" : "Restore"}
                    </button>
                  </div>
                )}
                {/* Desktop: compact usage indicator (quiet) */}
                {!phoneOnly && (
                  <div className="flex items-center justify-between px-1 pt-1 text-[10px] text-muted/40">
                    <DailyUsageMeter rem={rem} lim={lim} sv={lang === "sv"} interactive={false} compact />
                    {persona !== "default" && (
                      <span className="text-accent-cyan/70">{PERSONAS.find(p => p.id === persona)?.[lang]}</span>
                    )}
                  </div>
                )}
                {/* Mobile: composer bar */}
                {phoneOnly && <div className="phone-composer-bar">
                  <button type="button" className="phone-options-toggle" aria-expanded={phoneOptionsOpen} aria-controls="phone-chat-options" onClick={() => setPhoneOptionsOpen(open => !open)}>
                    <Settings2 size={15} aria-hidden="true" />
                    {lang === "sv" ? "Fler val" : "More options"}
                    <ChevronDown size={14} aria-hidden="true" className={phoneOptionsOpen ? "phone-options-chevron-open" : undefined} />
                  </button>
                  <DailyUsageMeter rem={rem} lim={lim} sv={lang === "sv"} interactive={false} compact />
                </div>}
                {phoneOnly && !phoneOptionsOpen && persona !== "default" && <p className="phone-active-persona">{lang === "sv" ? "Valt läge" : "Active persona"}: {PERSONAS.find(p => p.id === persona)?.[lang]}</p>}
                <div id={phoneOnly ? "phone-chat-options" : undefined} data-phone-more-options={phoneOnly || undefined} className={phoneOnly && !phoneOptionsOpen ? "hidden" : "mb-2 flex flex-wrap items-center gap-1.5"} role="group" aria-label={lang === "sv" ? "Personlighet och verktyg" : "Persona and tools"}>
                  <label className="flex items-center gap-1.5 rounded-full border border-white/[0.08] pl-3 pr-1 text-[11px] text-muted">
                    <span>{lang === "sv" ? "Läge" : "Persona"}</span>
                    <select
                      value={persona}
                      onChange={(e) => setPersona(e.target.value)}
                      aria-label={lang === "sv" ? "Personlighet" : "Persona"}
                      className="bg-transparent py-1 pr-2 text-[11px] text-accent-cyan outline-none [&>option]:bg-[#07070e]"
                    >
                      {PERSONAS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {lang === "sv" ? p.sv : p.en}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="ml-auto flex flex-wrap items-center gap-2">
                    <Routines input={input} sv={lang === "sv"} phoneOnly={phoneOnly} onRun={(t) => void runPrompt(t)} />
                    <button type="button" onClick={() => setVoiceOpen(true)} className="rounded-full border border-white/[0.08] px-3 py-1 text-[11px] text-muted hover:text-white transition-colors">
                      {lang === "sv" ? "Röstläge" : "Voice mode"}
                    </button>
                  </div>
                </div>
                <VoiceOrb
                  open={voiceOpen}
                  sv={lang === "sv"}
                  busy={activity !== "idle"}
                  reply={[...messages].reverse().find((m) => m.role === "assistant")?.content || ""}
                  onSend={(t) => void runPrompt(t)}
                  onClose={() => setVoiceOpen(false)}
                />
                {messages.filter(m => !m.error).length > MAX_PLAYGROUND_HISTORY_MESSAGES - 1 && <p className="mb-2 text-[11px] text-white/65" role="note">{lang === "sv" ? "Nästa anrop använder de senaste 11 meddelandena; hela tråden finns kvar här." : "The next request uses the last 11 messages; the full thread stays here."}</p>}
                {messages.filter(m => !m.error).slice(-(MAX_PLAYGROUND_HISTORY_MESSAGES - 1)).some(m => m.content.length > MAX_PLAYGROUND_MESSAGE_CHARS) && <p className="mb-2 text-[11px] text-white/65" role="note">{lang === "sv" ? "Långa tidigare meddelanden förkortas i nästa anrop; hela tråden finns kvar här." : "Long earlier messages are shortened in the next request; the full thread stays here."}</p>}
                {input.trim().length + ((INTENT_PRESETS[lang] || INTENT_PRESETS.en).find(x => x.id === intentId)?.prefix.length || 0) > MAX_PLAYGROUND_MESSAGE_CHARS - 500 && <p id="composer-limit" className="mb-2 text-[11px] text-white/70" role="status">{lang === "sv" ? "Tecken inklusive instruktion för läget" : "Characters including mode instructions"}: {input.trim().length + ((INTENT_PRESETS[lang] || INTENT_PRESETS.en).find(x => x.id === intentId)?.prefix.length || 0)} / {MAX_PLAYGROUND_MESSAGE_CHARS}</p>}
                <form
                  onSubmit={onSubmit}
                  className={`flex gap-1.5 items-end rounded-2xl transition-colors ${
                    dragOver ? "ring-2 ring-accent-cyan/40 bg-accent-cyan/[0.04]" : ""
                  }`}
                  onDragEnter={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    const f = e.dataTransfer.files?.[0];
                    if (f && f.type.startsWith("image/")) {
                      const dt = new DataTransfer();
                      dt.items.add(f);
                      if (fileRef.current) {
                        fileRef.current.files = dt.files;
                        void onFile({ target: fileRef.current } as unknown as React.ChangeEvent<HTMLInputElement>);
                      }
                    } else if (f) {
                      showToast(
                        "warn",
                        lang === "sv" ? "Bara bilder just nu (PDF snart)." : "Images only for now (PDF soon)."
                      );
                    }
                  }}
                >
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void onFile(e)}
                  />
                  <button
                    type="button"
                    onClick={() => setToolsOpen((v) => !v)}
                    aria-label={lang === "sv" ? "Verktyg" : "Tools"}
                    className={`shrink-0 h-11 w-10 rounded-xl border flex items-center justify-center ${
                      toolsOpen
                        ? "border-accent-cyan/35 bg-accent-cyan/10 text-accent-cyan"
                        : "border-white/[0.08] text-muted hover:text-accent-cyan"
                    }`}
                    title={lang === "sv" ? "Verktyg" : "Tools"}
                    aria-expanded={toolsOpen}
                  >
                    <Plus className={`w-4 h-4 transition-transform ${toolsOpen ? "rotate-45" : ""}`} />
                  </button>
                  <textarea
                    onPaste={(e) => {
                        const f = Array.from(e.clipboardData.files).find((x) => x.type.startsWith("image/"));
                        if (!f || !fileRef.current) return;
                        e.preventDefault();
                        const dt = new DataTransfer();
                        dt.items.add(f);
                        fileRef.current.files = dt.files;
                        void onFile({ target: fileRef.current } as unknown as React.ChangeEvent<HTMLInputElement>);
                      }}
                      ref={taRef}
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      setSlashIdx(0);
                      autoResize();
                    }}
                    onKeyDown={(e) => {
                      if (slashItems.length) {
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          setSlashIdx((i) => (i + 1) % slashItems.length);
                          return;
                        }
                        if (e.key === "ArrowUp") {
                          e.preventDefault();
                          setSlashIdx((i) => (i - 1 + slashItems.length) % slashItems.length);
                          return;
                        }
                        if (e.key === "Tab" || e.key === "Enter") {
                          e.preventDefault();
                          applySlash(slashIdx);
                          return;
                        }
                      }
                      if (e.key === "Enter" && !e.shiftKey && !phoneOnly) {
                        e.preventDefault();
                        if ((input.trim() || attach) && !busy) {
                          if (genMode && imageGenEnabled) void runImageGen(input, true);
                          else
                            void runPrompt(
                              input ||
                                (attach
                                  ? lang === "sv"
                                    ? "Vad ser du?"
                                    : "What do you see?"
                                  : ""),
                              { consumeComposer: true }
                            );
                        }
                      }
                    }}
                    rows={1}
                    aria-label={lang === "sv" ? "Meddelande till BudAI" : "Message BudAI"}
                    placeholder={
                      genMode
                        ? lang === "sv"
                          ? "Beskriv bilden…"
                          : "Describe the image…"
                        : lang === "sv"
                          ? "Skriv till BudAI…"
                          : "Message BudAI…"
                    }
                    disabled={busy}
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-2xl bg-white/[0.03] border border-white/[0.07] text-[14px] text-white placeholder:text-muted/50 focus:outline-none focus:border-accent-cyan/30 resize-none min-h-[44px] max-h-[140px]"
                  />
                  {/* Surprise/inspire — icon-only to save space */}
                  {!phoneOnly && <button
                    type="button"
                    onClick={runInspire}
                    disabled={busy}
                    aria-label={lang === "sv" ? "Inspirera mig" : "Surprise me"}
                    title={lang === "sv" ? "Inspirera mig" : "Surprise me"}
                    className={`shrink-0 h-11 w-11 rounded-xl flex items-center justify-center transition-colors ${
                      inspireSpin
                        ? "text-accent-cyan bg-accent-cyan/10"
                        : "text-muted/50 hover:text-accent-cyan hover:bg-accent-cyan/5"
                    } disabled:opacity-40`}
                  >
                    <Dices className={`w-4 h-4 ${inspireSpin ? "animate-spin" : ""}`} />
                  </button>}
                  {busy ? (
                    <button
                      type="button"
                      onClick={() => stopAll()}
                      aria-label={lang === "sv" ? "Avbryt" : "Stop"}
                      className="shrink-0 h-11 w-11 rounded-xl flex items-center justify-center text-red-300/70 hover:text-red-200 hover:bg-red-500/10"
                    >
                      <StopCircle className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      aria-label={lang === "sv" ? "Skicka" : "Send"}
                      disabled={(!input.trim() && !attach) || busy}
                      className="pg-send-btn shrink-0 h-11 w-11 rounded-xl flex items-center justify-center disabled:opacity-30"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  )}
                </form>
                {/* Footer hints — very subtle, single line */}
                <div className="mt-1 flex items-center gap-3 text-[10px] text-muted/30 px-1">
                  {auth.isGuest && (
                    <span>{rem}/{lim} {lang === "sv" ? "idag" : "today"}</span>
                  )}
                  <span className="ml-auto">{lang === "sv" ? "Preview — dela inte känslig data" : "Preview — don't share sensitive data"}</span>
                </div>
              </div>
            </div>

              {/* BudAI Workspace — substantial outputs side panel */}
              {workspace && workspaceVisible && (
                <aside className="hidden lg:flex w-[min(42%,420px)] shrink-0 flex-col border-l border-white/[0.08] bg-[#07070e] min-h-0">
                  <div className="flex items-center gap-2 px-3 py-2.5 border-b border-white/[0.06] shrink-0">
                    <GripHorizontal className="w-3.5 h-3.5 text-muted/50" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] uppercase tracking-[0.14em] text-accent-cyan/80 font-medium">
                        Workspace
                      </div>
                      <div className="text-xs text-white/90 font-semibold truncate">{workspace.title}</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(workspace.body);
                          showToast("ok", lang === "sv" ? "Kopierat" : "Copied");
                        } catch {
                          showToast("err", "Copy failed");
                        }
                      }}
                      className="p-1.5 rounded-lg text-muted hover:text-white border border-transparent hover:border-white/10"
                      title="Copy"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const blob = new Blob([workspace.body], { type: "text/markdown;charset=utf-8" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `budai-workspace-${Date.now()}.md`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="p-1.5 rounded-lg text-muted hover:text-white border border-transparent hover:border-white/10"
                      title={lang === "sv" ? "Ladda ner Markdown (.md)" : "Download Markdown (.md)"}
                    >
                      <FileDown className="w-3.5 h-3.5" />
                    </button>
                    {/\|\s*---/.test(workspace.body) && (
                      <button
                        type="button"
                        onClick={() => {
                          const tableLines = workspace.body
                            .split("\n")
                            .map((l) => l.trim())
                            .filter((l) => l.startsWith("|") && l.endsWith("|") && !/^\|\s*[:-\s|]+\|$/.test(l));
                          const csv = tableLines
                            .map((row) =>
                              row
                                .slice(1, -1)
                                .split("|")
                                .map((c) => `"${c.trim().replace(/"/g, '""')}"`)
                                .join(",")
                            )
                            .join("\n");
                          const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `budai-table-${Date.now()}.csv`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="px-1.5 py-1 rounded-lg font-mono text-[10px] text-accent-cyan hover:text-white border border-accent-cyan/25 bg-accent-cyan/10"
                        title={lang === "sv" ? "Exportera tabell som CSV" : "Export table as CSV"}
                      >
                        CSV
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setWorkspaceVisible(false)}
                      className="p-1.5 rounded-lg text-muted hover:text-white"
                      aria-label="Close workspace"
                    >
                      <PanelRightClose className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 text-[13px] text-white/90 leading-relaxed workspace-scroll">
                    <div className="workspace-draft-controls">
                      <span>{temporary ? (lang === "sv" ? "Tillfällig chatt · lokal sparning avstängd" : "Temporary chat · device saving disabled") : (lang === "sv" ? "Spara utkast på den här enheten" : "Save draft on this device")}</span>
                      <button type="button" onClick={saveDraft} disabled={temporary || !workspace.body.trim()}>{lang === "sv" ? "Spara" : "Save"}</button>
                      <button type="button" onClick={() => setWorkspacePreview(v => !v)} aria-pressed={workspacePreview}>{workspacePreview ? (lang === "sv" ? "Redigera" : "Edit") : (lang === "sv" ? "Förhandsvisa" : "Preview")}</button>
                    </div>
                    {workspacePreview ? <div className="workspace-preview">{renderMarkdown(workspace.body)}</div> : <textarea id="workspace-edit-desktop" aria-label={lang === "sv" ? "Redigera workspace" : "Edit workspace"} value={workspace.body} onChange={e => setWorkspace(w => w ? { ...w, body: e.target.value } : w)} className="w-full min-h-[280px] resize-y bg-transparent text-white/90 leading-relaxed outline-none focus:ring-1 focus:ring-accent-cyan/60 rounded" />}
                  </div>
                  <div className="shrink-0 p-2.5 border-t border-white/[0.06] grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const improve =
                          lang === "sv"
                            ? "Förbättra workspace-resultatet: gör det skarpare, mer strukturerat och mer handlingsbart."
                            : "Improve the workspace result: make it sharper, more structured, and more actionable.";
                        runWorkspaceAction(improve);
                      }}
                      disabled={busy}
                      className="text-[11px] font-medium py-1.5 px-2 rounded-xl border border-accent-cyan/25 bg-accent-cyan/10 text-accent-cyan hover:bg-accent-cyan/15 disabled:opacity-40"
                    >
                      {lang === "sv" ? "Förbättra" : "Improve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const toggleBilingual =
                          lang === "sv"
                            ? "Översätt detta workspace-resultat mellan svenska och engelska med exakt samma struktur och ton."
                            : "Translate this workspace result between Swedish and English while keeping the exact structure and tone.";
                        runWorkspaceAction(toggleBilingual);
                      }}
                      disabled={busy}
                      className="text-[11px] font-medium py-1.5 px-2 rounded-xl border border-accent-purple/30 bg-accent-purple/10 text-accent-purple hover:bg-accent-purple/15 disabled:opacity-40"
                    >
                      SV ↔ EN
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const checklist =
                          lang === "sv"
                            ? "Gör om detta workspace-resultat till en konkret checklista med tydliga nästa steg."
                            : "Turn this workspace result into an actionable checklist with clear next steps.";
                        runWorkspaceAction(checklist);
                      }}
                      disabled={busy}
                      className="text-[11px] font-medium py-1.5 px-2 rounded-xl border border-white/[0.08] text-muted hover:text-white disabled:opacity-40"
                    >
                      {lang === "sv" ? "Checklista" : "Checklist"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        replaceComposer(workspace.body);
                      }}
                      className="text-[11px] font-medium py-1.5 px-2 rounded-xl border border-white/[0.08] text-muted hover:text-white"
                    >
                      {lang === "sv" ? "Redigera i chatt" : "Edit in chat"}
                    </button>
                  </div>
                </aside>
              )}
            </div>
          </div>
        </PlaygroundArrival>
        {!phoneOnly && <div className="product-output" data-playground-bridge aria-hidden="true">
          <div className="product-bridge-head">
            <span className="product-bridge-kicker">
              {lang === "sv" ? "02 → 03 · SIGNALÖVERFÖRING · LIVE ARBETSYTA → FÖRMÅGEARKITEKTUR" : "02 → 03 · SIGNAL HANDOFF · LIVE WORKSPACE → CAPABILITY ARCHITECTURE"}
            </span>
            <span className="product-bridge-target">
              {lang === "sv" ? "FRÅN PLAYGROUND TILL VERKSTADEN" : "FROM PLAYGROUND TO THE WORKSHOP"}
            </span>
          </div>
          <div className="product-bridge-spine">
            <span className="product-bridge-node">
              <b className="product-bridge-dot" />
              {lang === "sv" ? "02 · PLAYGROUND · LIVE-SESSION" : "02 · PLAYGROUND · LIVE SESSION"}
            </span>
            <div className="product-bridge-ticks">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
            <span className="product-bridge-node">
              <b className="product-bridge-dot" />
              {lang === "sv" ? "03 · VERKSTADEN · 6 INSTRUMENT" : "03 · THE WORKSHOP · 6 INSTRUMENTS"}
            </span>
          </div>
          <div className="product-bridge-channels">
            {(lang === "sv"
              ? ["Skriv", "Automatisera", "Besluta", "SV / EN", "Minne", "Syn & röst"]
              : ["Write", "Automate", "Decide", "SV / EN", "Memory", "Vision & voice"]
            ).map((label, i) => (
              <span
                key={i}
                className="product-bridge-channel"
                onPointerEnter={() => window.dispatchEvent(new CustomEvent("budai:capability-focus", { detail: i }))}
                onPointerLeave={() => window.dispatchEvent(new CustomEvent("budai:capability-focus", { detail: -1 }))}
                onClick={() => {
                  window.dispatchEvent(new CustomEvent("budai:capability-focus", { detail: i }));
                  document.querySelector("[data-capability-system]")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <b>0{i + 1}</b>
                <span>{label}</span>
              </span>
            ))}
          </div>
          <div className="product-bridge-conduit">
            <span className="product-bridge-conduit-line">
              <b className="product-bridge-conduit-pulse" />
            </span>
            <small className="product-bridge-conduit-label">
              {lang === "sv" ? "6 KANALER KONVERGERAR I KAPITEL 03 ↓" : "6 CHANNELS CONVERGE INTO CHAPTER 03 ↓"}
            </small>
          </div>
        </div>}
      </div>


      {/* Mobile workspace sheet */}
      {typeof document !== "undefined" && createPortal(<AnimatePresence>
        {workspace && workspaceVisible && (
          <motion.div
            key="workspace-mobile-sheet"
            ref={workspaceDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={lang === "sv" ? "Workspace" : "Workspace"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[91] lg:hidden flex flex-col justify-end"
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/65 backdrop-blur-sm"
              aria-label="Close"
              onClick={() => setWorkspaceVisible(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "40%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="relative max-h-[85vh] rounded-t-3xl border border-white/[0.1] bg-[#07070e] flex flex-col shadow-2xl"
            >
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06]">
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] uppercase tracking-wider text-accent-cyan">Workspace</div>
                  <div className="text-sm font-semibold text-white truncate">{workspace.title}</div>
                </div>
                <button
                  type="button"
                  aria-label={lang === "sv" ? "Kopiera workspace" : "Copy workspace"}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(workspace.body);
                      showToast("ok", lang === "sv" ? "Kopierat" : "Copied");
                    } catch {
                      /* */
                    }
                  }}
                  className="p-2 text-muted hover:text-white"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label={lang === "sv" ? "Ladda ner Markdown" : "Download Markdown"}
                  onClick={() => {
                    const blob = new Blob([workspace.body], { type: "text/markdown;charset=utf-8" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `budai-workspace-${Date.now()}.md`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="p-2 text-muted hover:text-white"
                >
                  <FileDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label={lang === "sv" ? "Stäng workspace" : "Close mobile workspace"}
                  data-workspace-close
                  onClick={() => setWorkspaceVisible(false)}
                  className="p-2 text-muted hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 text-sm text-white/90">
                <div className="workspace-draft-controls">
                  <span>{temporary ? (lang === "sv" ? "Tillfällig chatt · lokal sparning avstängd" : "Temporary chat · device saving disabled") : (lang === "sv" ? "Spara utkast på den här enheten" : "Save draft on this device")}</span>
                  <button type="button" onClick={saveDraft} disabled={temporary || !workspace.body.trim()}>{lang === "sv" ? "Spara" : "Save"}</button>
                  <button type="button" onClick={() => setWorkspacePreview(v => !v)} aria-pressed={workspacePreview}>{workspacePreview ? (lang === "sv" ? "Redigera" : "Edit") : (lang === "sv" ? "Förhandsvisa" : "Preview")}</button>
                </div>
                {workspacePreview ? <div className="workspace-preview">{renderMarkdown(workspace.body)}</div> : <textarea id="workspace-edit-mobile" aria-label={lang === "sv" ? "Redigera workspace" : "Edit workspace"} value={workspace.body} onChange={e => setWorkspace(w => w ? { ...w, body: e.target.value } : w)} className="w-full min-h-[240px] resize-y bg-transparent text-white/90 leading-relaxed outline-none focus:ring-1 focus:ring-accent-cyan/60 rounded" />}
              </div>
              <div className="shrink-0 p-3 border-t border-white/[0.06] grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const improve =
                      lang === "sv"
                        ? "Förbättra workspace-resultatet: gör det skarpare, mer strukturerat och mer handlingsbart."
                        : "Improve the workspace result: make it sharper, more structured, and more actionable.";
                    runWorkspaceAction(improve, true);
                  }}
                  disabled={busy}
                  className="text-[11px] font-medium py-2 px-2 rounded-xl border border-accent-cyan/25 bg-accent-cyan/10 text-accent-cyan disabled:opacity-40"
                >
                  {lang === "sv" ? "Förbättra" : "Improve"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const toggleBilingual =
                      lang === "sv"
                        ? "Översätt detta workspace-resultat mellan svenska och engelska med exakt samma struktur och ton."
                        : "Translate this workspace result between Swedish and English while keeping the exact structure and tone.";
                    runWorkspaceAction(toggleBilingual, true);
                  }}
                  disabled={busy}
                  className="text-[11px] font-medium py-2 px-2 rounded-xl border border-accent-purple/30 bg-accent-purple/10 text-accent-purple disabled:opacity-40"
                >
                  SV ↔ EN
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileDrawer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] md:hidden"
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              aria-label="Close"
              onClick={() => setMobileDrawer(false)}
            />
            <motion.div
              ref={mobileDrawerRef}
              id={phoneOnly ? "phone-chat-history" : undefined}
              data-phone-chat-drawer={phoneOnly || undefined}
              role={phoneOnly ? "dialog" : undefined}
              aria-modal={phoneOnly ? true : undefined}
              aria-label={phoneOnly ? (lang === "sv" ? "Chatthistorik" : "Chat history") : undefined}
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="absolute left-0 top-0 bottom-0 w-[min(300px,88vw)] bg-[#07070e] border-r border-white/[0.08] flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between p-3 border-b border-white/[0.06]">
                <span className="text-sm font-semibold text-white">BudAI</span>
                <button type="button" data-drawer-close aria-label={lang === "sv" ? "Stäng chatthistorik" : "Close chat history"} onClick={() => setMobileDrawer(false)} className="min-w-11 min-h-11 flex items-center justify-center text-muted">
                  <X className="w-4 h-4" />
                </button>
              </div>
              {SidebarBody}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Memory panel */}
      <AnimatePresence>
        {memoryOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[92] flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/65 backdrop-blur-sm"
              onClick={() => setMemoryOpen(false)}
              aria-label="Close"
            />
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="relative w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-white/[0.1] bg-[#07070e] p-5 max-h-[85vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setMemoryOpen(false)}
                aria-label={lang === "sv" ? "Stäng minne" : "Close memory"}
                className="absolute top-3 right-3 p-1.5 text-muted hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
              <h3 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-accent-purple" />
                {lang === "sv" ? "Minne du kan styra" : "Memory you control"}
              </h3>
              <p className="text-xs text-muted mb-3 leading-relaxed">
                {lang === "sv"
                  ? "När minnet är på kan BudAI automatiskt spara långsiktiga fakta från samtal. Du kan stänga av, lägga till, redigera eller radera minnen. Temporära samtal använder inte minnet."
                  : "When memory is on, BudAI may automatically save durable facts from chats. You can turn it off, add, edit or delete memories. Temporary chats do not use memory."}
              </p>

              {auth.isGuest ? (
                <div className="space-y-3">
                  <div className="rounded-xl border border-accent-purple/25 bg-accent-purple/[0.06] p-3.5 text-xs text-white/85 space-y-2">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-accent-purple">
                      {lang === "sv" ? "EXEMPEL · KONTOFUNKTION" : "EXAMPLE PREVIEW · ACCOUNT FEATURE"}
                    </div>
                    <div className="rounded-lg border border-white/[0.06] bg-black/30 px-2.5 py-2 text-[11px] text-white/80">
                      {lang === "sv"
                        ? "Svara på kortfattad svenska för kundmejl; håll tekniska specifikationer på engelska."
                        : "Write client emails in concise Swedish; keep technical specifications in English."}
                    </div>
                    <div className="rounded-lg border border-white/[0.06] bg-black/30 px-2.5 py-2 text-[11px] text-white/80">
                      {lang === "sv"
                        ? "Roll: Produktansvarig i Stockholm · föredrar punktlistor med nästa steg."
                        : "Role: Product lead in Stockholm · prefers bulleted action items."}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMemoryOpen(false);
                      auth.openAuth(
                        lang === "sv"
                          ? "Logga in gratis för att använda minnet"
                          : "Sign in free to use memory"
                      );
                    }}
                    className="w-full py-2.5 rounded-xl bg-accent-cyan text-[#020205] text-xs font-semibold hover:opacity-95"
                  >
                    {lang === "sv" ? "Logga in gratis för att spara minnen" : "Sign in free to save memories"}
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !memoryEnabled;
                      setMemoryEnabled(next);
                      void cloud.setMemoryEnabled(next);
                      saveSettings({ ...loadSettings(), memoryEnabled: next });
                    }}
                    className="mb-3 w-full flex items-center justify-between px-3 py-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] text-sm"
                  >
                    <span className="text-white/85 flex items-center gap-2">
                      {memoryEnabled ? <Eye className="w-4 h-4 text-accent-cyan" /> : <EyeOff className="w-4 h-4" />}
                      {lang === "sv" ? "Spara minne i samtal" : "Save memory in chats"}
                    </span>
                    <span className={`font-mono text-xs ${memoryEnabled ? "text-accent-green" : "text-muted"}`}>
                      {memoryEnabled ? "ON" : "OFF"}
                    </span>
                  </button>

                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {(lang === "sv"
                      ? [
                          ["+ SV/EN-regel", "Svara på kortfattad svenska för affärstext; håll kod och tekniska termer på engelska."],
                          ["+ Koncis ton", "Använd en rak, exekutiv ton utan utfyllnadsord."],
                          ["+ Punktlistor", "Avsluta strategiska svar med 3 konkreta nästa steg."],
                        ]
                      : [
                          ["+ SV/EN rule", "Use concise Swedish for client copy; keep code and technical specs in English."],
                          ["+ Executive tone", "Use a direct, executive tone without filler."],
                          ["+ Action items", "End strategic answers with 3 concrete next steps."],
                        ]
                    ).map(([chip, preset]) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setNewMemText(preset)}
                        className="rounded-full border border-white/[0.08] bg-white/[0.02] px-2.5 py-1 text-[10px] text-muted hover:border-accent-purple/40 hover:text-accent-purple"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const clean = newMemText.trim();
                      if (!clean) return;
                      void cloud.addManualMemory(clean).then((added) => {
                        if (added) {
                          setNewMemText("");
                          void reloadSidebar();
                        }
                      });
                    }}
                    className="mb-3 flex gap-1.5"
                  >
                    <input
                      type="text"
                      value={newMemText}
                      onChange={(e) => setNewMemText(e.target.value)}
                      placeholder={
                        lang === "sv"
                          ? "Lägg till en egen preferens eller fakta…"
                          : "Add a custom preference or fact…"
                      }
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs text-white placeholder:text-muted/50 focus:outline-none focus:border-accent-cyan/40"
                    />
                    <button
                      type="submit"
                      disabled={!newMemText.trim()}
                      className="px-3 py-2 rounded-xl bg-accent-cyan/15 border border-accent-cyan/30 text-accent-cyan text-xs font-semibold disabled:opacity-40"
                    >
                      {lang === "sv" ? "Spara" : "Add"}
                    </button>
                  </form>

                  <div className="space-y-2 mb-3">
                    {memory.length === 0 && (
                      <p className="text-sm text-muted/60 text-center py-6">
                        {lang === "sv" ? "Inget sparat ännu." : "Nothing saved yet."}
                      </p>
                    )}
                    {memory.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2"
                      >
                        {editingMem === m.id ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              void cloud.updateMemory(m.id, editMemText).then(() => {
                                setEditingMem(null);
                                void reloadSidebar();
                              });
                            }}
                            className="space-y-2"
                          >
                            <textarea
                              value={editMemText}
                              onChange={(e) => setEditMemText(e.target.value)}
                              rows={2}
                              className="w-full px-2 py-1.5 rounded-lg bg-black/30 border border-white/10 text-sm text-white"
                            />
                            <div className="flex gap-2">
                              <button type="submit" className="text-xs text-accent-cyan">
                                {lang === "sv" ? "Spara" : "Save"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingMem(null)}
                                className="text-xs text-muted"
                              >
                                {lang === "sv" ? "Avbryt" : "Cancel"}
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="flex gap-2">
                            <span className="text-sm text-white/85 flex-1 leading-relaxed">{m.text}</span>
                            <button
                              type="button"
                              className="text-muted hover:text-white p-1"
                              onClick={() => {
                                setEditingMem(m.id);
                                setEditMemText(m.text);
                              }}
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              className="text-muted hover:text-red-300 p-1"
                              onClick={() => void cloud.deleteMemory(m.id).then(() => reloadSidebar())}
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                        <div className="text-[10px] text-muted/50 mt-1 font-mono">
                          {m.source} · {new Date(m.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                  {memory.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(lang === "sv" ? "Rensa allt minne?" : "Clear all memory?")) {
                          void cloud.clearMemories().then(() => reloadSidebar());
                        }
                      }}
                      className="text-[11px] text-muted hover:text-red-300"
                    >
                      {lang === "sv" ? "Rensa allt minne" : "Clear all memory"}
                    </button>
                  )}
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/85"
            onClick={() => setLightbox(null)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightbox}
              alt=""
              className="max-h-[85vh] max-w-full rounded-xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toasts */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="status"
            data-phone-chat-toast={phoneOnly || undefined}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[96] px-4 py-2.5 rounded-xl border text-sm shadow-xl max-w-[90vw] ${
              toast.kind === "err"
                ? "border-red-400/30 bg-[#1a1014] text-red-100"
                : toast.kind === "warn"
                  ? "border-amber-400/30 bg-[#07070e] text-amber-100"
                  : "border-accent-cyan/30 bg-[#0c1418] text-cyan-50"
            }`}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {memoryToast && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[96] px-3 py-1.5 rounded-full border border-accent-purple/30 bg-[#07070e] text-[11px] text-purple-100 flex items-center gap-1.5 shadow-lg"
          >
            <BrainCircuit className="w-3.5 h-3.5 text-accent-purple" />
            {lang === "sv" ? "Minne uppdaterat" : "Memory updated"}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyboard shortcuts palette */}
      <AnimatePresence>
        {showShortcuts && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowShortcuts(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={lang === "sv" ? "Playground-genvägar" : "Playground shortcuts"}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#07070e] shadow-2xl p-5"
            >
              <div className="flex items-center gap-2 mb-4">
                <Command className="w-4 h-4 text-accent-cyan" />
                <h3 className="text-sm font-semibold text-white">
                  {lang === "sv" ? "Tangentbordsgenvägar" : "Keyboard shortcuts"}
                </h3>
                <button type="button" onClick={() => setShowShortcuts(false)} className="ml-auto p-1 text-muted hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ul className="space-y-2 text-[12px]">
                {[
                  { keys: "⌘ /", desc: lang === "sv" ? "Öppna denna palett" : "Open this palette" },
                  { keys: "⌘ K", desc: lang === "sv" ? "Sidans kommandopalett" : "Site command palette" },
                  { keys: "⌘ N", desc: lang === "sv" ? "Ny chatt" : "New chat" },
                  { keys: "⌘ E", desc: lang === "sv" ? "Exportera tråd (.md)" : "Export thread (.md)" },
                  { keys: "⌘ B", desc: lang === "sv" ? "Växla Workspace" : "Toggle Workspace" },
                  { keys: "Esc", desc: lang === "sv" ? "Stäng paneler" : "Close panels" },
                  { keys: "Enter", desc: lang === "sv" ? "Skicka meddelande" : "Send message" },
                ].map((row) => (
                  <li key={row.keys} className="flex items-center justify-between gap-3 py-1.5 border-b border-white/[0.04] last:border-0">
                    <span className="text-muted">{row.desc}</span>
                    <kbd className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-white/90">{row.keys}</kbd>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[11px] text-muted/60 leading-relaxed">
                {lang === "sv"
                  ? "Lägena Research / Skapa / Analys styr tonen i API-anropet — ingen fake-backend."
                  : "Research / Create / Analyze modes steer tone in the API call — no fake backends."}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </section>
  );
}
