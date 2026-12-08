"use client";

import { useState, useRef, useEffect, useCallback, useMemo, Fragment } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Plus, X, User, ChevronRight, ChevronDown, ArrowLeft, MessageSquare, Lightbulb, UserCheck, FileText, Trash2, RefreshCw, Check, Sparkles, ArrowUpRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useLang } from "@/components/ui/LanguageContext";
import LabsHeader from "@/components/labs/LabsHeader";
import LabsPrototype from "@/components/labs/LabsPrototype";
import StilledevBrandLockup from "@/components/ui/StilledevBrandLockup";
import RealShowcase from "@/components/labs/RealShowcase";
import {
  WELCOME_MESSAGE_SV,
  WELCOME_MESSAGE_EN,
  MIN_TURNS_BEFORE_CONTACT,
  STARTER_PROMPTS_SV,
  STARTER_PROMPTS_EN,
} from "@/lib/labs/prompt";
import {
  extractProfile,
  extractSummary,
  mergeProfile,
  detectContactRequest,
  detectContactInfo,
  type ProjectProfile,
} from "@/lib/labs/profile";
import { useLabsTranslation } from "@/lib/labs/i18n";
import { SERVICES, type ServiceCategory, type ServiceDef } from "@/lib/labs/services";
import { PROCESS } from "@/lib/labs/knowledge";
import ProjectBlueprint from "@/components/labs/ProjectBlueprint";
import { renderMarkdown } from "@/lib/labs/markdown";
import ProjectJourney from "./ProjectJourney";
import ProjectSummaryCard from "./ProjectSummaryCard";
import SmartSuggestions from "./SmartSuggestions";
import LiveUnderstanding from "./LiveUnderstanding";
import FeedbackButton from "@/components/ui/FeedbackButton";
import TypingIndicator from "./TypingIndicator";
import ProjectBriefCard from "./ProjectBriefCard";
import RequirementsMap from "./RequirementsMap";
import MissingPieces from "./MissingPieces";
import WhatsNew from "@/components/ui/WhatsNew";
import LabsFooter from "./LabsFooter";
import ProjectDNA from "./ProjectDNA";
import OpportunityChips from "./OpportunityChips";
import ConceptWireframe from "./ConceptWireframe";
import RealityCheck from "./RealityCheck";
import Confetti from "./Confetti";
import PhaseToast from "./PhaseToast";
import QuickAnswerChips from "./QuickAnswerChips";
import ProjectRoadmap from "./ProjectRoadmap";
import SolutionComparison from "./SolutionComparison";
import IdeaCard from "./IdeaCard";
import BudgetBreakdown from "./BudgetBreakdown";
import LeadScoreBar from "./LeadScoreBar";
import FeaturePicker from "./FeaturePicker";
import CareTiers from "./CareTiers";
import ProjectShareBar from "./ProjectShareBar";
import ProactiveInsights from "./ProactiveInsights";
import BriefProgress from "./BriefProgress";
import KeyboardHints from "./KeyboardHints";
import StepProgram from "./StepProgram";
import QuickReplyChips from "./QuickReplyChips";
import StepTransitionToast from "./StepTransitionToast";

type Message = {
  id?: string;
  role: "user" | "assistant";
  content: string;
  blueprint?: ProjectProfile | null;
};

type Conversation = {
  id: string;
  title: string;
  updated_at: string;
  message_count: number;
  project_category?: string;
  priority_score?: number;
};

type ContactForm = {
  name: string;
  email: string;
  phone: string;
  company: string;
  preferredContact: "email" | "phone" | "digital_meeting";
};

const EMPTY_CONTACT: ContactForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  preferredContact: "email",
};

/** Service icons — geometric SVG marks, no generic icon library symbols */
function ServiceIcon({ icon }: { icon: ServiceDef["icon"] }) {
  const paths: Record<ServiceDef["icon"], JSX.Element> = {
    globe: (
      <>
        <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <path d="M6 16h20M16 6a14 14 0 0 1 0 20M16 6a14 14 0 0 0 0 20" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </>
    ),
    layout: (
      <>
        <rect x="4" y="4" width="24" height="24" rx="3" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <rect x="8" y="8" width="16" height="4" rx="1" fill="currentColor" opacity="0.3" />
        <rect x="8" y="14" width="10" height="10" rx="1" fill="currentColor" opacity="0.6" />
      </>
    ),
    device: (
      <>
        <rect x="7" y="3" width="18" height="26" rx="3" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <line x1="12" y1="25" x2="20" y2="25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </>
    ),
    gamepad: (
      <>
        <path d="M7 11h18a3 3 0 0 1 3 3v4a3 3 0 0 1-5 2l-3-3H12l-3 3a3 3 0 0 1-5-2v-4a3 3 0 0 1 3-3z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
        <circle cx="11" cy="15" r="1" fill="currentColor" />
        <circle cx="15" cy="15" r="1" fill="currentColor" />
      </>
    ),
    code: (
      <>
        <polyline points="8 10 4 16 8 22" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="24 10 28 16 24 22" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="18" y1="7" x2="14" y2="25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </>
    ),
    sparkles: (
      <>
        <path d="M12 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinejoin="round" />
        <path d="M22 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinejoin="round" opacity="0.5" />
      </>
    ),
    help: (
      <>
        <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <path d="M12 12a4 4 0 0 1 8 0c0 2-2 3-4 3v2" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <circle cx="16" cy="21" r="1" fill="currentColor" />
      </>
    ),
  };
  return (
    <svg width="20" height="20" viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      {paths[icon]}
    </svg>
  );
}

/** LIVE status pill showing Swedish time (ticks every 20s, same vibe as stilledev.se clock) */
function SwedishTimePill({ isSv }: { isSv: boolean }) {
  const [time, setTime] = useState<string>("");
  useEffect(() => {
    const fmt = () => {
      const d = new Date();
      // Swedish time = UTC+1 (CET) or UTC+2 (CEST); the site uses a simple +1h offset for display
      const se = new Date(d.getTime() + (60 + d.getTimezoneOffset()) * 60000);
      const h = String(se.getHours()).padStart(2, "0");
      const m = String(se.getMinutes()).padStart(2, "0");
      return `${h}:${m}`;
    };
    setTime(fmt());
    const id = setInterval(() => setTime(fmt()), 20000);
    return () => clearInterval(id);
  }, []);
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="labs-hero-status"
    >
      <span className="labs-live-dot" />
      <span>LIVE</span>
      <span className="labs-status-sep">·</span>
      <span>{isSv ? "SVENSK TID" : "SWEDISH TIME"}</span>
      <span className="labs-status-sep">·</span>
      <span style={{ color: "rgba(255,255,255,0.7)" }}>{time}</span>
    </motion.div>
  );
}

export default function LabsChat() {
  const { lang } = useLang();
  const t = useLabsTranslation(lang);
  const isSv = lang === "sv";
  const searchParams = useSearchParams();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingCursor, setStreamingCursor] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [now, setNow] = useState<number | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState<ContactForm>(EMPTY_CONTACT);
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({});
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [journeyStage, setJourneyStage] = useState<"discovery"|"scoping"|"assessment"|"blueprint_ready"|"conclusion_proposed"|"awaiting_confirmation"|"contact_ready"|"submitted"|"closed">("discovery");
  const [errorMsg, setErrorMsg] = useState("");
  const [userMessageCount, setUserMessageCount] = useState(0);
  const [selectedService, setSelectedService] = useState<ServiceCategory | null>(null);

  const [blueprintShown, setBlueprintShown] = useState(false);
  const [summaryShown, setSummaryShown] = useState(false);
  const [summaryProfile, setSummaryProfile] = useState<any | null>(null);
  const [summaryConfirmed, setSummaryConfirmed] = useState(false);
  const [summarySubmitted, setSummarySubmitted] = useState(false);
  const [submittingBrief, setSubmittingBrief] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<number | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [prevStep, setPrevStep] = useState(1);
  const [blueprintConfetti, setBlueprintConfetti] = useState(false);
  const [liveProfile, setLiveProfile] = useState<any | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [briefDockVisible, setBriefDockVisible] = useState(false);

  // Case studies can hand off a concrete starting point without sending it.
  useEffect(() => {
    const idea = searchParams.get("idea");
    if (idea) {
      setInput(idea.slice(0, 4000));
      window.setTimeout(() => document.getElementById("labs-composer")?.scrollIntoView({ behavior: "smooth", block: "center" }), 250);
    }
  }, [searchParams]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const cursorGlowRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  // Track whether user is pinned to bottom — controls auto-scroll behavior
  const isAtBottomRef = useRef(true);
  // Track whether we just sent a message (force-scroll on assistant response start)
  const justSentRef = useRef(false);
  // Mirror isStreaming in a ref for the RAF-throttled scroll handler.
  const isStreamingRef = useRef(false);
  // Explicit wheel/touch/keyboard intent unpins auto-follow. Scroll events only
  // report position; they must never be mistaken for a user fighting the app.
  const userScrollingRef = useRef(false);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  /** The document owns scrolling. Keep the composer comfortably in view without
   * letting native scrollIntoView hide it under the fixed header or footer. */
  const scrollComposerIntoView = useCallback((behavior: ScrollBehavior = "auto") => {
    const anchor = composerRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const absoluteTop = rect.top + window.scrollY;
    const target = window.innerWidth <= 860
      ? Math.max(0, absoluteTop - window.innerHeight / 2 + rect.height / 2)
      : Math.max(0, absoluteTop - window.innerHeight + rect.height + 12);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: target, behavior: reduced ? "auto" : behavior });
  }, []);

  /** Auto-follow stays pinned while the composer is visible. The footer sits
   * below it, so document.scrollHeight is not a valid chat-bottom proxy. */
  const composerIsInView = useCallback(() => {
    const rect = composerRef.current?.getBoundingClientRect();
    if (!rect) return true;
    const headerClearance = window.innerWidth <= 860 ? 96 : 88;
    return rect.bottom > headerClearance && rect.top < window.innerHeight - 24;
  }, []);

  /** Auto-scroll logic: only scroll to bottom if user is pinned to bottom,
   *  or if they just sent a message. Never fight the user's scroll position. */
  const maybeScrollToBottom = useCallback((behavior: ScrollBehavior = "auto") => {
    if (userScrollingRef.current) return; // user is actively scrolling away — never hijack
    if (isAtBottomRef.current || justSentRef.current) {
      scrollComposerIntoView(behavior);
      justSentRef.current = false;
    }
  }, [scrollComposerIntoView]);

  // Scroll to bottom when new message is added (complete message, not every token).
  // On mobile, centering the composer keeps it reachable above the keyboard;
  // the scroll handler's bottom test should not treat that centered position as intent to leave.
  useEffect(() => {
    if (messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      const isUser = lastMsg.role === "user";
      isAtBottomRef.current = true;
      maybeScrollToBottom(isUser ? "smooth" : "auto");
    }
  // Only react when message count changes, not content updates during streaming
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  // Textarea auto-resize without layout jumps
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 200) + "px";
  }, [input]);

  // Track step transitions for the StepTransitionToast
  useEffect(() => {
    const s = liveProfile?.current_step || 1;
    if (s > prevStep) {
      // prevStep stays at old value during render; update AFTER toast has time to show
      const t = setTimeout(() => setPrevStep(s), 2300);
      return () => clearTimeout(t);
    } else if (s < prevStep) {
      setPrevStep(s); // step decreased (new chat or reset) — sync immediately
    }
    // Fire blueprint-reached confetti when hitting step 12
    if (s === 12 && prevStep < 12) {
      setBlueprintConfetti(true);
      setTimeout(() => setBlueprintConfetti(false), 2600);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveProfile?.current_step]);

  // Native document scroll reporting. Only threshold crossings trigger React
  // renders; the continuous progress bar is written directly to the DOM.
  useEffect(() => {
    let ticking = false;
    let frame = 0;
    const previous = { scrolled: false, backToTop: false, dock: false, streamingAway: false };
    const updateScrollState = () => {
      frame = 0;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      const bar = rootRef.current?.querySelector<HTMLElement>("[data-scroll-progress]");
      if (bar) bar.style.width = `${progress.toFixed(2)}%`;
      isAtBottomRef.current = composerIsInView();
      if (isAtBottomRef.current) userScrollingRef.current = false;
      const next = {
        scrolled: scrollY > 8,
        backToTop: scrollY > 500,
        dock: scrollY > 200 && messages.length > 2,
        streamingAway: isStreamingRef.current && !isAtBottomRef.current,
      };
      if (next.scrolled !== previous.scrolled) setScrolled(next.scrolled);
      if (next.backToTop !== previous.backToTop) setShowBackToTop(next.backToTop);
      if (next.dock !== previous.dock) setBriefDockVisible(next.dock);
      if (next.streamingAway !== previous.streamingAway) setShowScrollBtn(next.streamingAway);
      Object.assign(previous, next);
      ticking = false;
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      frame = window.requestAnimationFrame(updateScrollState);
    };
    const markUserIntent = () => { userScrollingRef.current = true; };
    const onKeyDown = (event: KeyboardEvent) => {
      if (["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown", " "].includes(event.key)) {
        markUserIntent();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", markUserIntent, { passive: true });
    window.addEventListener("touchmove", markUserIntent, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    updateScrollState();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", markUserIntent);
      window.removeEventListener("touchmove", markUserIntent);
      window.removeEventListener("keydown", onKeyDown);
      window.cancelAnimationFrame(frame);
    };
  }, [composerIsInView, messages.length]);

  // When streaming starts, reset userScrollingRef if we were at bottom
  useEffect(() => {
    if (isStreaming) {
      isStreamingRef.current = true;
      // If the user just sent (they're at bottom by definition), allow auto-scroll
      if (justSentRef.current) userScrollingRef.current = false;
    } else {
      isStreamingRef.current = false;
      // When streaming ends, allow new auto-scroll on next message send
      userScrollingRef.current = false;
    }
  }, [isStreaming]);

  // During streaming, keep at bottom if pinned (throttled — only every ~150ms, NOT every frame)
  useEffect(() => {
    if (!isStreaming) return;
    let cancelled = false;
    const tick = () => {
      if (cancelled) return;
      maybeScrollToBottom("auto");
    };
    const id = window.setInterval(tick, 150);
    // Initial nudge
    const start = setTimeout(tick, 120);
    return () => {
      cancelled = true;
      window.clearInterval(id);
      window.clearTimeout(start);
    };
  }, [isStreaming, maybeScrollToBottom]);

  const scrollToBottom = useCallback(() => {
    userScrollingRef.current = false;
    isAtBottomRef.current = true;
    scrollComposerIntoView("smooth");
  }, [scrollComposerIntoView]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/labs/conversations", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations || []);
      }
    } catch { /* silent */ }
  }, []);

  useEffect(() => { void loadConversations(); }, [loadConversations]);

  useEffect(() => {
    // Ensure page starts at the very top FIRST to prevent mid-page landing
    window.scrollTo({ top: 0, behavior: "auto" });
    if (typeof document !== "undefined") {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }

    const match = window.location.pathname.match(/\/(?:sv\/)?labs\/([a-f0-9-]+)/i);
    if (match) { void openConversation(match[1]); return; }

    // Handle URL intent: ?intent=existing or ?intent=idea
    const sp = new URLSearchParams(window.location.search);
    const intent = sp.get("intent");
    if (intent === "existing" || intent === "idea") {
      const flow = t.scenarios.dedicatedFlows?.[intent as "existing" | "idea"];
      if (flow) {
        setTimeout(() => setInput(flow.prompt), 300);
      }
    }
    const ref = sp.get("ref");
    if (ref) sessionStorage.setItem("labs_ref", ref);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Smooth Back-to-BudAI page transition: intercept clicks, fade+slide out, then navigate
  useEffect(() => {
    const budaiPaths = ["/", "/sv"];
    const isBudaiLink = (href: string) => {
      if (!href) return false;
      if (href.startsWith("http")) return false;
      return budaiPaths.includes(href) ||
        href === "/sv/" ||
        (href.startsWith("/#") || href.startsWith("/sv#"));
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element)?.closest("a") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || !isBudaiLink(href)) return;
      // Only handle plain left-clicks, no modifier keys
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const container = document.querySelector("[data-labs-root] .labs-container") as HTMLElement | null;
      if (!container) return;
      e.preventDefault();
      container.classList.add("labs-leaving");
      window.setTimeout(() => {
        window.location.href = href;
      }, 300);
    };
    document.addEventListener("click", onClick, false);
    return () => document.removeEventListener("click", onClick, false);
  }, []);

  // Mouse parallax for 3D background layers + cursor glow + chip hover tracking
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    let rafId = 0;
    let mx = 0, my = 0, tx = 0, ty = 0;
    const root = rootRef.current;
    const glow = cursorGlowRef.current;
    if (!root) return;

    const onMove = (e: MouseEvent) => {
      // Position cursor glow
      if (glow) {
        glow.style.left = e.clientX + "px";
        glow.style.top = e.clientY + "px";
      }
      // Parallax
      const rect = root.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width - 0.5) * 40;
      ty = ((e.clientY - rect.top) / rect.height - 0.5) * 40;
      // Chip radial hover (update --mx/--my on the hovered chip)
      const chip = (e.target as Element)?.closest?.<HTMLElement>(".labs-spark-chip,.ss-chip,.labs-category-chip,.labs-quick-starter,.labs-service-card,.labs-scenario-card");
      if (chip) {
        const cr = chip.getBoundingClientRect();
        const cx = ((e.clientX - cr.left) / cr.width) * 100;
        const cy = ((e.clientY - cr.top) / cr.height) * 100;
        chip.style.setProperty("--mx", `${cx}%`);
        chip.style.setProperty("--my", `${cy}%`);
      }
      if (!rafId) rafId = requestAnimationFrame(tick);
    };
    const tick = () => {
      mx += (tx - mx) * 0.08;
      my += (ty - my) * 0.08;
      root.style.setProperty("--labs-mouse-x", `${mx}px`);
      root.style.setProperty("--labs-mouse-y", `${my}px`);
      if (Math.abs(tx - mx) > 0.1 || Math.abs(ty - my) > 0.1) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };
    const onLeave = () => {
      tx = 0; ty = 0;
      if (!rafId) rafId = requestAnimationFrame(tick);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const openConversation = async (id: string) => {
    try {
      const res = await fetch(`/api/labs/conversations?id=${id}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        // Strip profile/summary markers from messages (server already does this but be safe)
        const cleanMessages = (data.messages || []).map((m: Message) => ({
          ...m,
          content: (m.content || "").replace(/\[\[(PROFILE|SUMMARY):[\s\S]*?\]\]/gi, "").trim(),
        }));
        setMessages(cleanMessages);
        setConversationId(id);
        setHistoryOpen(false);
        setErrorMsg("");
        setSelectedService(null);

        // Restore project profile from conversation metadata
        if (data.conversation?.project_profile) {
          setLiveProfile(data.conversation.project_profile);
        } else {
          setLiveProfile(null);
        }

        // Restore submission state
        const submitted =
          !!data.project?.contact_collected_at ||
          data.conversation?.status === "submitted" ||
          data.conversation?.project_profile?.conversation_stage === "submitted";
        setContactSubmitted(submitted);
        setSummarySubmitted(submitted);
        if (submitted) {
          setSummaryShown(true);
          setSummaryConfirmed(true);
        } else {
          setSummaryShown(false);
          setSummaryConfirmed(false);
        }

        // Update URL to reflect loaded conversation
        window.history.replaceState({}, "", `${isSv ? "/sv/labs/" : "/labs/"}${id}`);

        const userMsgs = cleanMessages.filter((m: Message) => m.role === "user");
        setUserMessageCount(userMsgs.length);

        // Scroll to latest message after load (after render)
        setTimeout(() => {
          isAtBottomRef.current = true;
          scrollComposerIntoView("auto");
        }, 100);
      }
    } catch { /* silent */ }
  };

  const startNewChat = () => {
    setMessages([]);
    setInput("");
    setConversationId(null);
    setContactOpen(false);
    setContactSubmitted(false);
    setErrorMsg("");
    setUserMessageCount(0);
    setSelectedService(null);
    setBlueprintShown(false);
    setSummaryShown(false);
    setSummaryProfile(null);
    setSummaryConfirmed(false);
    setSummarySubmitted(false);
    setLiveProfile(null);
    setPrevStep(1);
    setBlueprintConfetti(false);
    setHistoryOpen(false);
    window.history.replaceState({}, "", isSv ? "/sv/labs" : "/labs");
    userScrollingRef.current = false;
    isAtBottomRef.current = true;
    window.requestAnimationFrame(() => window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    }));
    setTimeout(() => textareaRef.current?.focus({ preventScroll: true }), 100);
  };

  const deleteConversation = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!confirm(isSv ? "Ta bort denna konversation? Detta går inte att ångra." : "Delete this conversation? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/labs/conversations?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (res.ok) {
        setConversations((cs) => cs.filter((c) => c.id !== id));
        if (conversationId === id) startNewChat();
      }
    } catch { /* silent */ }
  };

  const copyMessage = async (idx: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsgId(idx);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2000);
      setTimeout(() => setCopiedMsgId((cur) => cur === idx ? null : cur), 2000);
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = text; document.body.appendChild(ta); ta.select();
        document.execCommand("copy"); document.body.removeChild(ta);
        setCopiedMsgId(idx);
        setTimeout(() => setCopiedMsgId(null), 2000);
      } catch { /* silent */ }
    }
  };

  const regenerateLast = async () => {
    if (isStreaming || isRegenerating) return;
    // Find last user message, remove trailing assistant response, resend
    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "user") { lastUserIdx = i; break; }
    }
    if (lastUserIdx === -1) return;
    const lastUserText = messages[lastUserIdx].content;
    const trimmed = messages.slice(0, lastUserIdx);
    setMessages(trimmed);
    setIsRegenerating(true);
    await sendMessage(lastUserText);
    setIsRegenerating(false);
  };

  // Global keyboard shortcuts: Esc closes modals, ⌘/Ctrl+K new chat, / focuses input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Escape — close the topmost open panel
      if (e.key === "Escape") {
        if (contactOpen && !contactSubmitted) { setContactOpen(false); return; }
        if (historyOpen) { setHistoryOpen(false); return; }
        return;
      }
      // ⌘K / Ctrl+K — new chat
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        startNewChat();
        return;
      }
      // "/" when not in input — focus the composer
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && document.activeElement?.tagName !== "TEXTAREA" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        textareaRef.current?.focus();
      }
      // ⌘/Ctrl+↑ — edit last user message (only when not streaming, input empty)
      if ((e.metaKey || e.ctrlKey) && e.key === "ArrowUp" && !isStreaming) {
        e.preventDefault();
        const lastUser = [...messages].reverse().find(m => m.role === "user");
        if (lastUser && textareaRef.current) {
          setInput(lastUser.content);
          setTimeout(() => {
            const ta = textareaRef.current;
            if (ta) {
              ta.focus();
              ta.selectionStart = ta.selectionEnd = ta.value.length;
            }
          }, 30);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contactOpen, contactSubmitted, historyOpen]);

  const confirmBrief = async () => {
    if (submittingBrief || summarySubmitted || summaryConfirmed) return;
    setSubmittingBrief(true);
    setSummaryConfirmed(true);

    // Check if we already have contact info (email) from the conversation
    let hasEmail = false;
    let hasName = false;
    try {
      // Scan all messages for email/name
      const allText = messages.map(m => m.content).join("\n");
      const detected = detectContactInfo(allText);
      const emailVal = detected.email;
      const phoneVal = detected.phone;
      if (emailVal) {
        hasEmail = true;
        setContactForm(prev => ({ ...prev, email: emailVal, phone: phoneVal || prev.phone }));
      }
      // Detect name from profile
      const profName = summaryProfile?.customer?.name;
      if (profName) {
        hasName = true;
        setContactForm(prev => ({ ...prev, name: profName }));
      } else {
        const nameMatch = allText.match(/(?:jag heter|mitt namn är|my name is|i(?:'| a)m )([a-zåäö][a-zåäö]+)/i);
        if (nameMatch && nameMatch[1].length >= 2) {
          hasName = true;
          const capName = nameMatch[1].charAt(0).toUpperCase() + nameMatch[1].slice(1).toLowerCase();
          setContactForm(prev => ({ ...prev, name: capName }));
        }
      }
    } catch {}

    try {
      if (!hasEmail && !contactSubmitted) {
        // Open contact form so customer can provide email before final submission
        setContactOpen(true);
        setSubmittingBrief(false);
        // Don't send the message yet — the contact form submission will trigger final send
        return;
      }

      const confirmMsg = isSv
        ? "Jag bekräftar sammanfattningen. Den ser korrekt ut. Skicka den till Oliver."
        : "I confirm the summary. It looks correct. Please send it to Oliver.";
      await sendMessage(confirmMsg);
    } catch {
      setSummaryConfirmed(false);
    } finally {
      setSubmittingBrief(false);
    }
  };

  const editBriefField = (field: string, currentValue?: string) => {
    const fieldLabelsSv: Record<string,string> = {
      need: "Jag vill korrigera mitt behov: ",
      audience: "Jag vill förtydliga målgruppen: ",
      budget: "Min budget är: ",
      timeline: "Föredragen tidsplan är: ",
    };
    const fieldLabelsEn: Record<string,string> = {
      need: "I'd like to correct what I need: ",
      audience: "I'd like to clarify the audience: ",
      budget: "My budget is: ",
      timeline: "Preferred timeline: ",
    };
    const prefix = (isSv ? fieldLabelsSv : fieldLabelsEn)[field] || (isSv ? "Jag vill ändra: " : "I want to change: ");
    setInput(prefix);
    setSummaryShown(false);
    setTimeout(() => {
      textareaRef.current?.focus();
      const el = textareaRef.current;
      if (el) el.setSelectionRange(el.value.length, el.value.length);
    }, 50);
  };

  const addToBrief = () => {
    const prefix = isSv ? "Jag vill lägga till: " : "I want to add: ";
    setInput(prefix);
    setSummaryShown(false);
    setTimeout(() => {
      textareaRef.current?.focus();
      const el = textareaRef.current;
      if (el) el.setSelectionRange(el.value.length, el.value.length);
    }, 50);
  };

  const copyContinueLink = async () => {
    if (!conversationId) return;
    const base = window.location.origin;
    const prefix = isSv ? "/sv/labs/" : "/labs/";
    const url = base + prefix + conversationId;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2200);
    } catch {
      // fallback
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); setCopiedToast(true); setTimeout(() => setCopiedToast(false), 2200); } catch {}
      ta.remove();
    }
  };

  const selectService = (service: ServiceDef) => {
    setSelectedService(service.id);
    const prompt = isSv
      ? `Jag är intresserad av ${service.shortSv.toLowerCase()}.`
      : `I'm interested in ${service.shortEn.toLowerCase()}.`;
    void sendMessage(prompt, service.id);
  };

  const selectCategory = (id: ServiceCategory, contextHint?: string) => {
    const svc = SERVICES.find((s) => s.id === id);
    if (!svc) return;
    setSelectedService(id);
    const base = isSv ? svc.shortSv.toLowerCase() : svc.shortEn.toLowerCase();
    const prompt = contextHint
      ? (isSv ? `Jag är intresserad av ${contextHint} (inom ${base}).` : `I'm interested in ${contextHint} (within ${base}).`)
      : (isSv ? `Jag är intresserad av ${base}.` : `I'm interested in ${base}.`);
    void sendMessage(prompt, id);
  };

  const sendMessage = async (text?: string, serviceId?: ServiceCategory | null) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed || isStreaming) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const userMsg: Message = { role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setErrorMsg("");
    setIsStreaming(true);
    isStreamingRef.current = true;
    setStreamingCursor(true);
    // Leaving the long-form portfolio restores the compact chat viewport.
    // Scroll once after React has committed the welcome content away from the tree.
    justSentRef.current = true;
    userScrollingRef.current = false;
    isAtBottomRef.current = true;
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => scrollComposerIntoView("auto")));

    const assistantMsg: Message = { role: "assistant", content: "" };
    setMessages((prev) => [...prev, assistantMsg]);

    const newUserCount = userMessageCount + 1;
    setUserMessageCount(newUserCount);

    // Pass selected service info as first system context
    const serviceContext = serviceId && !conversationId
      ? `\n\n[User selected service category: ${serviceId}. Begin by acknowledging their interest and asking one targeted first question appropriate for this category.]`
      : "";

    try {
      const res = await fetch("/api/labs/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed + serviceContext,
          conversationId,
          lang,
          selectedService: serviceId || selectedService,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        if (res.status === 429) setErrorMsg(t.errors.rateLimited);
        else if (res.status === 503) setErrorMsg(t.errors.dbUnavailable);
        else setErrorMsg(t.errors.sendFailed);
        setIsStreaming(false);
    isStreamingRef.current = false;
        setStreamingCursor(false);
        setMessages((prev) => prev.slice(0, -1));
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let fullText = "";
      let cleanText = "";
      let receivedContactRequest = false;
      let pendingFragment = ""; // holds possible partial metadata between chunks

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const parts = chunk.split("\u0000");
        for (let i = 0; i < parts.length; i++) {
          let part = parts[i];
          if (i === 0 && pendingFragment) {
            part = pendingFragment + part;
            pendingFragment = "";
          }
          if (!part) continue;

          // Incomplete fragment at the end of a chunk — may continue in next chunk
          if (i === parts.length - 1 && !done) {
            // If the fragment looks like the start of a JSON metadata object, hold it
            // instead of appending to visible text (prevents metadata leaks)
            const trimmed = part.trimStart();
            if (trimmed.startsWith("{") || trimmed.startsWith("[{")) {
              pendingFragment = part;
            } else {
              fullText += part;
            }
            continue;
          }

          // Try to parse as JSON metadata (conversationId, stage, etc.)
          // Metadata chunks are complete JSON objects (or arrays of them) surrounded by \u0000
          const trimmedPart = part.trim();
          const looksLikeMetadata =
            (trimmedPart.startsWith("{") && trimmedPart.endsWith("}")) ||
            (trimmedPart.startsWith("[{") && trimmedPart.endsWith("}]"));
          if (looksLikeMetadata && /"conversationId"/.test(trimmedPart)) {
            try {
              const parsed = JSON.parse(trimmedPart);
              // Handle both {"conversationId":...} and [{"conversationId":...}]
              const meta = Array.isArray(parsed) ? parsed[0] : parsed;
              if (meta && typeof meta === "object") {
                if (meta.conversationId && !conversationId) {
                  setConversationId(meta.conversationId);
                  const newPath = isSv ? `/sv/labs/${meta.conversationId}` : `/labs/${meta.conversationId}`;
                  window.history.replaceState({}, "", newPath);
                }
                if (meta.stage) setJourneyStage(meta.stage);
                continue;
              }
            } catch {
              /* not JSON — fall through to text */
            }
          }

          // Regular text token
          fullText += part;
        }

        // On stream end, discard any buffered pendingFragment that looks like metadata
        // (don't let it leak into visible text)
        if (done && pendingFragment) {
          const trimmed = pendingFragment.trim();
          if (!/^[\{\[]/.test(trimmed)) {
            // Doesn't look like JSON — append as final text
            fullText += pendingFragment;
          }
          pendingFragment = "";
        }

        // Strip [[PROFILE:]] / [[SUMMARY:]] blocks and any leaked JSON metadata objects
        // (metadata JSON is always {"conversationId":…,"done":…,"stage":…} shape — never valid prose)
        cleanText = fullText
          .replace(/\[\[(PROFILE|SUMMARY):[\s\S]*?\]\]/gi, "")
          .replace(/\[\s*\{\s*"conversationId"[\s\S]*?\}\s*\]/g, "")
          .replace(/\{\s*"conversationId"[\s\S]*?\}/g, "")
          .trim();

        if (!receivedContactRequest && !contactSubmitted && newUserCount >= MIN_TURNS_BEFORE_CONTACT) {
          if (detectContactRequest(cleanText + fullText, lang)) {
            receivedContactRequest = true;
            const allText = [...messages.map((m) => m.content), trimmed, cleanText, fullText].join(" ");
            const detected = detectContactInfo(allText);
            setContactForm((prev) => {
              const next = { ...prev };
              if (detected.email) next.email = detected.email;
              if (detected.phone) next.phone = detected.phone;
              return next;
            });
            setContactOpen(true);
          }
        }

        // Extract profile from AI response (v4 profile with all metadata)
        const prof = extractProfile(fullText);
        const shouldShowBlueprint = prof.profile?.blueprint_ready && !blueprintShown;
        if (shouldShowBlueprint && prof.profile) setBlueprintShown(true);

        // Live understanding — update visible profile for the panel
        if (prof.profile) setLiveProfile(prof.profile);

        // v4: Detect when AI proposes a summary (awaiting_confirmation stage)
        if (prof.profile?.conversation_stage === "awaiting_confirmation" && !summaryShown && prof.profile) {
          setSummaryShown(true);
          setSummaryProfile(prof.profile);
        }
        if (prof.profile?.conversation_stage === "submitted") {
          setSummarySubmitted(true);
        }

        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: cleanText,
            blueprint: shouldShowBlueprint ? prof.profile : null,
          };
          return updated;
        });
      }

      setStreamingCursor(false);
      setIsStreaming(false);
    isStreamingRef.current = false;
      if (receivedContactRequest && !contactOpen && !contactSubmitted) setContactOpen(true);
      void loadConversations();
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setErrorMsg(t.errors.networkError);
        setMessages((prev) => prev.slice(0, -1));
      }
      setIsStreaming(false);
    isStreamingRef.current = false;
      setStreamingCursor(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  const submitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (contactForm.name.trim().length < 2) errors.name = t.contact.nameRequired;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.email.trim())) errors.email = t.contact.emailRequired;
    if (Object.keys(errors).length > 0) { setContactErrors(errors); return; }
    setContactErrors({});

    try {
      const res = await fetch("/api/labs/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          name: contactForm.name.trim(),
          email: contactForm.email.trim(),
          phone: contactForm.phone.trim() || undefined,
          company: contactForm.company.trim() || undefined,
          preferredContact: contactForm.preferredContact,
        }),
      });
      if (res.ok) {
        setContactSubmitted(true);
        setContactOpen(false);

        // If customer was confirming the summary, now also send the brief confirmation
        if (summaryConfirmed && summaryShown && !summarySubmitted) {
          const briefConfirmMsg = isSv
            ? "Jag har angett mina kontaktuppgifter. Skicka projektbriefen till Oliver."
            : "I've provided my contact details. Please send the project brief to Oliver.";
          // Small delay so the contact-success message shows first
          setTimeout(() => {
            void sendMessage(briefConfirmMsg);
            setSummarySubmitted(true);
          }, 400);
        }

        const confirmMsg: Message = {
          role: "assistant",
          content: isSv
            ? `**${t.contact.successTitle}** ${t.contact.successMessage}`
            : `**${t.contact.successTitle}** ${t.contact.successMessage}`,
        };
        setMessages((prev) => [...prev, confirmMsg]);
        void loadConversations();
      } else {
        setErrorMsg(t.errors.sendFailed);
      }
    } catch {
      setErrorMsg(t.errors.networkError);
    }
  };

  const isWelcome = messages.length === 0 && !selectedService;
  const isChatActive = messages.length > 0 || !!selectedService;

  // Idea Sparks — context-aware empty-input suggestions based on what's still unknown
  const ideaSparks = useMemo(() => {
    if (!isChatActive) return [] as string[];
    const sparks: string[] = [];
    const p = liveProfile;
    const sv = lang === "sv";
    const hasGoal = !!p?.customer_goal;
    const featureCount = p?.key_features?.length ?? 0;
    const hasBudget = p?.budget_info?.amount || p?.budget_info?.range || p?.budget_info?.constraint;
    const hasTimeline = !!p?.timeline?.target_date || !!p?.timeline?.preference;
    const hasAudience = !!p?.target_audience?.primary;
    const hasPlatform = !!p?.technical_assumptions?.preferred_platform?.length;
    const hasDesign = p?.design_preferences?.existing_assets !== undefined;

    if (!hasGoal && featureCount === 0) {
      if (sv) {
        sparks.push("Beskriv din idé med dina egna ord");
        sparks.push("Jag vill bygga en webbapp där användare kan...");
        sparks.push("Vilka projekt bygger du oftast?");
      } else {
        sparks.push("Describe your idea in your own words");
        sparks.push("I want to build a web app where users can...");
        sparks.push("What projects do you usually take on?");
      }
      return sparks.slice(0, 3);
    }
    if (!hasBudget) sparks.push(sv ? "Min budget ligger runt..." : "My budget is around...");
    if (!hasTimeline) sparks.push(sv ? "Jag vill helst lansera inom..." : "I'd like to launch within...");
    if (!hasAudience && featureCount > 0) sparks.push(sv ? "Målgruppen är främst..." : "The target audience is mainly...");
    if (!hasPlatform && featureCount > 1) sparks.push(sv ? "Jag tänker mig en webbplats först" : "I'm thinking website first");
    if (featureCount < 3 && hasGoal) sparks.push(sv ? "Viktigaste funktionerna är..." : "The key features are...");
    if (hasBudget && hasTimeline && featureCount >= 3 && !hasDesign) sparks.push(sv ? "Jag har redan skisser i Figma" : "I already have Figma mockups");
    if (featureCount >= 2 && hasGoal && (journeyStage === "scoping" || journeyStage === "assessment")) {
      sparks.push(sv ? "Vad skulle en MVP kosta?" : "What would an MVP cost?");
      sparks.push(sv ? "Kan du sammanfatta projektet?" : "Can you summarize the project?");
    }
    if (journeyStage === "blueprint_ready" || journeyStage === "awaiting_confirmation" || journeyStage === "contact_ready") {
      sparks.push(sv ? "Jag vill gå vidare och boka möte" : "I want to proceed and book a call");
    }
    return sparks.slice(0, 4);
  }, [isChatActive, liveProfile, lang, journeyStage]);

  // Which quick-answer chip set to show (if any). Only one at a time, and only
  // when we don't have that info yet but conversation is mature enough to ask.
  const quickChipsKind = useMemo<"budget" | "timeline" | "platform" | "audience" | null>(() => {
    if (!isChatActive || isStreaming || summaryShown) return null;
    const p = liveProfile;
    if (!p) return null;
    const userMsgCount = messages.filter(m => m.role === "user").length;
    if (userMsgCount < 2) return null;
    const hasGoal = !!p.customer_goal || (p.key_features?.length ?? 0) >= 2 || !!p.project_title;
    if (!hasGoal) return null;

    const hasBudget = !!p.budget || (p.budget_assessment && p.budget_assessment !== "unknown");
    const hasTimeline = !!p.timeline;
    const hasAudience = !!p.target_audience;

    // Show in priority order — budget first since it's the most useful signal
    if (!hasBudget && userMsgCount >= 2) return "budget";
    if (hasBudget && !hasTimeline) return "timeline";
    if (hasBudget && hasTimeline && !hasAudience && userMsgCount >= 3) return "audience";
    return null;
  }, [isChatActive, liveProfile, messages, isStreaming, summaryShown]);

  /**
   * Render assistant message content with support for ```wireframe / ```layout
   * code fences, which become ConceptWireframe panels. Regular markdown
   * passes through to renderMarkdown.
   */
  function renderAssistantContent(content: string, msgKey: string): JSX.Element {
    // Fast path — no wireframe fences
    if (!content.includes("```wireframe") && !content.includes("```layout")) {
      return renderMarkdown(content);
    }
    const blocks: JSX.Element[] = [];
    const regex = /```(wireframe|layout)(?:\s+([^\n]*))?\n([\s\S]*?)```/g;
    let lastEnd = 0;
    let m: RegExpExecArray | null;
    let idx = 0;
    while ((m = regex.exec(content)) !== null) {
      // Text before this block
      if (m.index > lastEnd) {
        const before = content.slice(lastEnd, m.index);
        if (before.trim()) {
          blocks.push(<Fragment key={`${msgKey}-md-${idx}`}>{renderMarkdown(before)}</Fragment>);
        }
      }
      blocks.push(
        <ConceptWireframe
          key={`${msgKey}-wf-${idx}`}
          code={m[3].replace(/\n$/, "")}
          lang={lang}
          title={m[2]?.trim()}
        />
      );
      lastEnd = m.index + m[0].length;
      idx++;
    }
    // Remaining text after last fence
    if (lastEnd < content.length) {
      const after = content.slice(lastEnd);
      if (after.trim()) {
        blocks.push(<Fragment key={`${msgKey}-md-end`}>{renderMarkdown(after)}</Fragment>);
      }
    }
    return <>{blocks}</>;
  }

  return (
    <div ref={rootRef} className="labs-container">
      {/* 3D animated background — perspective grid + floating orbs */}
      <div className="labs-bg-3d" aria-hidden="true">
        <div className="labs-bg-grid" />
        <div className="labs-bg-orb labs-bg-orb-1" />
        <div className="labs-bg-orb labs-bg-orb-2" />
        <div className="labs-bg-orb labs-bg-orb-3" />
        <div className="labs-bg-rings">
          <div className="labs-bg-ring" /><div className="labs-bg-ring" /><div className="labs-bg-ring" />
        </div>
      </div>

      {/* Film grain for premium feel */}
      <div className="labs-grain" aria-hidden />

      {/* Mouse cursor glow */}
      <div className="labs-cursor-glow" aria-hidden ref={cursorGlowRef} />

      <LabsHeader
        onToggleHistory={() => setHistoryOpen(true)}
        onNewChat={startNewChat}
        onScrollToTop={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        showHistoryButton={conversations.length > 0 || isChatActive}
        scrolled={scrolled}
      />

      {/* Ambient floating particles — subtle, calming, adds life without distraction */}
      <div className="labs-ambient-particles" aria-hidden="true">
        {Array.from({ length: 22 }).map((_, i) => {
          // Deterministic distribution keeps server and client markup identical.
          const size = 2 + ((i * 7) % 5);
          const left = (i * 37) % 100;
          const delay = (i * 13) % 25;
          const duration = 22 + ((i * 17) % 28);
          const opacity = 0.25 + ((i * 23) % 50) / 100;
          // Sprinkle some colored particles among mostly-white ones
          const colors = [
            "rgba(255,255,255,0.9)",
            "rgba(255,255,255,0.7)",
            "rgba(0,229,255,0.7)",
            "rgba(124,92,255,0.6)",
            "rgba(52,211,153,0.5)",
          ];
          const c = colors[i % colors.length];
          return (
            <span
              key={i}
              style={{
                width: `${size}px`,
                height: `${size}px`,
                left: `${left}%`,
                animationDelay: `${delay}s`,
                animationDuration: `${duration}s`,
                opacity,
                background: `radial-gradient(circle, ${c} 0%, transparent 70%)`,
                boxShadow: size > 3 ? `0 0 ${size * 3}px ${c}` : "none",
                borderRadius: "50%",
              }}
            />
          );
        })}
      </div>

      <main ref={mainRef} className="labs-main">
        <h1 className="sr-only">Stilledev Labs</h1>
        {/* Phase toast — announces journey stage advances */}
        {isChatActive && liveProfile?.conversation_stage && (
          <PhaseToast stage={liveProfile.conversation_stage} lang={lang} />
        )}

        {errorMsg && (
          <div className="labs-error" role="alert">
            <span>{errorMsg}</span>
            <div className="labs-error-actions">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg("");
                  // Retry: send last user message if available
                  const lastUser = [...messages].reverse().find(m => m.role === "user");
                  if (lastUser) void sendMessage(lastUser.content);
                }}
                className="labs-error-retry"
              >
                {isSv ? "Försök igen" : "Retry"}
              </button>
              <button
                type="button"
                onClick={() => setErrorMsg("")}
                className="labs-error-dismiss"
                aria-label={isSv ? "Stäng felmeddelande" : "Dismiss error"}
              >
                ×
              </button>
            </div>
          </div>
        )}

        {!isWelcome && (
          <>
            {/* Service indicator when in a categorized chat */}
            {selectedService && messages.length <= 2 && (
              <div className="labs-service-indicator">
                <span>{isSv
                  ? SERVICES.find((s) => s.id === selectedService)?.shortSv
                  : SERVICES.find((s) => s.id === selectedService)?.shortEn}
                </span>
                {!isWelcome && messages.length > 0 && (
                  <button
                    type="button"
                    onClick={startNewChat}
                    className="labs-back-to-services"
                  >
                    <ArrowLeft size={12} /> {t.welcome.backToServices}
                  </button>
                )}
              </div>
            )}

            {/* Streaming indicator — thin gradient bar at top while BudAI is responding */}
            {isStreaming && (
              <motion.div
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="labs-streaming-bar-top"
                aria-hidden
              >
                <div className="labs-streaming-bar-top-fill" />
              </motion.div>
            )}

            {/* Step transition toast — appears briefly when advancing steps */}
            {isChatActive && liveProfile && (liveProfile.current_step || 1) > prevStep && (
              <StepTransitionToast
                fromStep={prevStep}
                toStep={liveProfile.current_step || 1}
                lang={lang}
              />
            )}

            {/* 12-step progress indicator */}
            {isChatActive && liveProfile && (
              <StepProgram
                currentStep={liveProfile.current_step || 1}
                lang={lang}
              />
            )}

            <div style={{ display: isChatActive ? "none" : "flex", alignItems: "center", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              <ProjectJourney stage={journeyStage} lang={lang} visible={isChatActive} />
            </div>

            {/* Compact dock — visible when scrolled, keeps key brief data in view */}
            <AnimatePresence>
              {briefDockVisible && liveProfile && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="pbc-dock"
                >
                  <div className="pbc-dock-left">
                    <span className="pbc-dock-icon"><FileText size={11} /></span>
                    <span className="pbc-dock-title">
                      {(() => {
                        const t = liveProfile.project_title || liveProfile.customer_goal || (isSv ? "Projekt" : "Project");
                        return t.length > 50 ? t.slice(0, 50).replace(/\s+\S*$/, "") + "…" : t;
                      })()}
                    </span>
                  </div>
                  <div className="pbc-dock-score">
                    {Math.round(liveProfile.confidence?.overall_score || 0)}%
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Project DNA — compact persistent identity card */}
            {isChatActive && liveProfile && (
              <ProjectDNA profile={liveProfile} lang={lang} />
            )}

            {/* Live Project Brief Card — shows the project taking shape */}
            {isChatActive && liveProfile && (
              <ProjectBriefCard data={liveProfile} lang={lang} isStreaming={isStreaming} />
            )}

            {/* Reality Check — only after budget/timeline context starts emerging (step 8+) */}
            {isChatActive && liveProfile && !isStreaming && (liveProfile.current_step || 1) >= 7 && (
              <RealityCheck data={liveProfile} lang={lang} />
            )}

            {/* Lead Score Bar — becomes useful once we have 3+ data points (step 5+) */}
            {isChatActive && liveProfile && !isStreaming && (liveProfile.current_step || 1) >= 5 && (
              <LeadScoreBar profile={liveProfile} messageCount={messages.filter(m => m.role === "user").length} lang={lang} />
            )}

            {/* Solution Comparison — AI generates these around step 9+ (assessment) */}
            {isChatActive && liveProfile && !isStreaming && (liveProfile.current_step || 1) >= 9 && liveProfile.solution_options && liveProfile.solution_options.length >= 2 && (
              <SolutionComparison options={liveProfile.solution_options} lang={lang} />
            )}

            {/* Project Roadmap — visible once phases are emitted (step 10+) */}
            {isChatActive && liveProfile && !isStreaming && (liveProfile.current_step || 1) >= 9 && liveProfile.phases && liveProfile.phases.length >= 2 && (
              <ProjectRoadmap phases={liveProfile.phases} lang={lang} />
            )}

            {/* Budget Breakdown — once budget is discussed (step 8+) */}
            {isChatActive && liveProfile && !isStreaming && (liveProfile.current_step || 1) >= 8 && (liveProfile.budget || (liveProfile.budget_info && (liveProfile.budget_info.range?.min || liveProfile.budget_info.range?.max)) || liveProfile.project_category) && (
              <BudgetBreakdown profile={liveProfile} lang={lang} />
            )}

            {/* Feature Picker — once core features known (step 7+) */}
            {isChatActive && liveProfile && !isStreaming && (liveProfile.current_step || 1) >= 7 && liveProfile.key_features && liveProfile.key_features.length >= 2 && (
              <FeaturePicker profile={liveProfile} lang={lang} />
            )}

            {/* Proactive Insights — once we have enough to form opinions (step 6+) */}
            {isChatActive && liveProfile && !isStreaming && (liveProfile.current_step || 1) >= 6 && messages.filter((m) => m.role === "user").length >= 2 && (
              <ProactiveInsights
                profile={liveProfile}
                lang={lang}
                onDiscuss={(text) => { void sendMessage(text); }}
              />
            )}

            {/* Blueprint reached — celebratory banner */}
            <AnimatePresence>
              {blueprintConfetti && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="labs-blueprint-reached"
                  style={{ position: "relative" }}
                >
                  <Confetti />
                  <Sparkles size={16} />
                  <span>
                    {isSv
                      ? "Projektbluetprinten är redo — granska din sammanfattning nedan."
                      : "Project blueprint ready — review your summary below."}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Idea Card — blueprint stage only (step 12) */}
            {isChatActive && liveProfile && !isStreaming && blueprintShown && (liveProfile.current_step || 1) >= 11 && (liveProfile.executive_summary || liveProfile.recommended_mvp) && (
              <IdeaCard profile={liveProfile} lang={lang} />
            )}

            {/* Care Tiers — blueprint ready (step 12) */}
            {isChatActive && liveProfile && !isStreaming && blueprintShown && (liveProfile.current_step || 1) >= 12 && (
              <CareTiers lang={lang} />
            )}

            {/* Requirements Map — intelligent "you'll also need" detection */}
            {isChatActive && liveProfile && (
              <RequirementsMap data={liveProfile} lang={lang} />
            )}

            {/* Missing Pieces — plain-language "what we still need to know" */}
            {isChatActive && liveProfile && (
              <MissingPieces data={liveProfile} lang={lang} />
            )}

            {/* Live Understanding panel — discrete real-time "what we know" */}
            {isChatActive && liveProfile && (
              <LiveUnderstanding profile={liveProfile} lang={lang} labels={t.liveUnderstanding} stage={journeyStage} />
            )}

            {/* Share bar — copy project link / download brief, visible once saved */}
            {isChatActive && conversationId && (
              <div style={{ display: "flex", justifyContent: "center" }}>
                <ProjectShareBar conversationId={conversationId} lang={lang} />
              </div>
            )}

            <div ref={messagesContainerRef} className="labs-messages" role="log" aria-live="polite">
              {messages.map((msg, i) => {
                const isLast = i === messages.length - 1;
                const isJustSentUser = msg.role === "user" && isLast && isStreaming;
                return (
                <div key={i} className={`labs-message ${msg.role} ${streamingCursor && isLast && msg.role === "assistant" ? "labs-thinking" : ""} ${isJustSentUser ? "labs-message-sending" : ""}`}>
                  <div className={`labs-message-avatar ${msg.role}`} aria-hidden>
                    {msg.role === "user" ? (
                      <User size={14} />
                    ) : (
                      <span style={{ fontSize: 10, fontWeight: 800 }}>S</span>
                    )}
                  </div>
                  <div className="labs-message-body">
                    <div className="labs-message-role">
                      {msg.role === "user" ? (isSv ? "Du" : "You") : "Labs"}
                    </div>
                    <div className="labs-message-content">
                      {msg.role === "assistant" && msg.content.length === 0 && isStreaming && i === messages.length - 1 ? (
                        <TypingIndicator
                          lang={lang}
                          turnCount={Math.floor(messages.length / 2)}
                          stage={journeyStage}
                        />
                      ) : msg.role === "assistant" ? renderAssistantContent(msg.content, `msg-${i}`) : msg.content}
                      {streamingCursor && i === messages.length - 1 && msg.role === "assistant" && (
                        <>
                          <span className="labs-streaming-bar" aria-hidden>
                            <span className="labs-streaming-bar-fill" />
                          </span>
                          {msg.content.length > 0 && <span className="labs-streaming-cursor" aria-hidden />}
                        </>
                      )}
                    </div>
                    {msg.blueprint && (
                      <ProjectBlueprint data={msg.blueprint} lang={lang} />
                    )}
                    {/* Smart Suggestions: after last assistant message, done streaming, no summary */}
                    {i === messages.length - 1 && msg.role === "assistant" && !isStreaming && !summaryShown && msg.content.length > 20 && (
                      <SmartSuggestions
                        lastMessage={msg.content}
                        lang={lang}
                        stage={journeyStage}
                        onPick={(text) => { setInput(text); setTimeout(() => textareaRef.current?.focus(), 30); }}
                      />
                    )}
                    {/* Opportunity chips — after last assistant message when we have suggestions */}
                    {i === messages.length - 1 && msg.role === "assistant" && !isStreaming && liveProfile && (
                      (liveProfile.suggested_features?.length > 0 || liveProfile.red_flags?.length > 0) && (
                        <OpportunityChips
                          opportunities={liveProfile.opportunities || []}
                          suggestedFeatures={liveProfile.suggested_features || []}
                          redFlags={liveProfile.red_flags || []}
                          lang={lang}
                          onPick={(text) => { setInput(text); setTimeout(() => textareaRef.current?.focus(), 30); }}
                        />
                      )
                    )}
                    {/* Quick answer chips — after last assistant message, when we need a specific answer */}
                    {i === messages.length - 1 && msg.role === "assistant" && !isStreaming && quickChipsKind && (
                      <QuickAnswerChips
                        kind={quickChipsKind}
                        lang={lang}
                        onPick={(text) => {
                          setInput(text);
                          setTimeout(() => void sendMessage(), 150);
                        }}
                      />
                    )}
                    {/* Quick actions: copy + helpful/not — on assistant messages once done streaming */}
                    {msg.role === "assistant" && !isStreaming && msg.content.length > 0 && (
                      <div className="labs-message-reactions" role="group" aria-label={isSv ? "Meddandealternativ" : "Message actions"}>
                        <button
                          type="button"
                          className="labs-react-btn"
                          onClick={() => { void copyMessage(i, msg.content); }}
                          title={isSv ? "Kopiera svar" : "Copy response"}
                          aria-label={isSv ? "Kopiera svar" : "Copy response"}
                        >
                          {copiedMsgId === i ? <Check size={13} /> : (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                          )}
                        </button>
                        <button
                          type="button"
                          className="labs-react-btn"
                          title={isSv ? "Bra svar" : "Good response"}
                          aria-label={isSv ? "Bra svar" : "Good response"}
                          onClick={(e) => {
                            const btn = e.currentTarget;
                            btn.classList.add("active");
                            fetch("/api/labs/feedback", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ kind: "reaction", rating: 5, message: "helpful", messageIndex: i, conversationId }),
                            }).catch(() => {});
                          }}
                        >
                          👍
                        </button>
                        <button
                          type="button"
                          className="labs-react-btn"
                          title={isSv ? "Kan förbättras" : "Could be better"}
                          aria-label={isSv ? "Kan förbättras" : "Could be better"}
                          onClick={(e) => {
                            const btn = e.currentTarget;
                            btn.classList.add("active-negative");
                            fetch("/api/labs/feedback", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ kind: "reaction", rating: 1, message: "not_helpful", messageIndex: i, conversationId }),
                            }).catch(() => {});
                          }}
                        >
                          👎
                        </button>
                        {i === messages.length - 1 && !summaryShown && (
                          <button
                            type="button"
                            className="labs-react-btn labs-regenerate-btn"
                            title={isSv ? "Generera om" : "Regenerate"}
                            aria-label={isSv ? "Generera om svar" : "Regenerate response"}
                            onClick={() => void regenerateLast()}
                            disabled={isRegenerating}
                          >
                            <RefreshCw size={13} className={isRegenerating ? "labs-spin" : ""} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ); })}
              <div className="labs-messages-end" />
            </div>

            {/* Quick-reply chips (click-first) for natural multiple-choice questions */}
            {isChatActive && liveProfile && !isStreaming && !summaryShown && (
              <QuickReplyChips
                currentStep={liveProfile.current_step || 1}
                lang={lang}
                onSelect={(text) => { void sendMessage(text); }}
                messageCount={messages.filter(m => m.role === "assistant").length}
                budgetKnown={!!(liveProfile.budget || liveProfile.budget_info?.amount || liveProfile.budget_info?.range?.min)}
                timelineKnown={!!(liveProfile.timeline || liveProfile.deadline_info?.desired_completion)}
              />
            )}

            {/* Category chips — shown after first exchange when user hasn't picked a category yet */}
            {isChatActive && !selectedService && messages.length >= 2 && messages.length <= 6 && !summaryShown && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="labs-category-hint"
              >
                <span className="labs-category-hint-label">
                  {isSv ? "Vad handlar ditt projekt om?" : "What's your project about?"}
                </span>
                <div className="labs-category-chips">
                  {SERVICES.slice(0, 6).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className="labs-category-chip"
                      onClick={() => selectService(s)}
                    >
                      <ServiceIcon icon={s.icon} />
                      {isSv ? s.labelSv : s.labelEn}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Project Summary Card — shows when AI reaches awaiting_confirmation */}
            {summaryShown && summaryProfile && !summarySubmitted && (
              <ProjectSummaryCard
                data={{
                  project_title: summaryProfile.project_title,
                  customer_goal: summaryProfile.customer_goal,
                  target_audience: summaryProfile.target_audience,
                  problem: summaryProfile.problem,
                  proposed_solution: summaryProfile.proposed_solution,
                  key_features: summaryProfile.key_features,
                  nice_to_have_features: summaryProfile.nice_to_have_features,
                  budget: summaryProfile.budget,
                  timeline: summaryProfile.timeline,
                  recommended_mvp: summaryProfile.recommended_mvp || summaryProfile.executive_summary,
                  labels: t.summary,
                }}
                onConfirm={() => void confirmBrief()}
                onInlineEdit={editBriefField}
                onAddInfo={addToBrief}
                confirmed={summaryConfirmed}
                submitted={summarySubmitted}
                confidence={summaryProfile.summary_confidence || 70}
                lang={lang}
              />
            )}

            {/* Post-submission confirmation with next steps */}
            {summarySubmitted && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.36, 1] }}
                className="labs-submitted-banner"
                style={{ position: "relative", overflow: "visible" }}
              >
                <Confetti />
                <div className="labs-submitted-check">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <circle cx="14" cy="14" r="13" stroke="#34d399" strokeWidth="1.5" />
                    <path d="M8 14.5l4 4 8-9" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h4>{t.submitted.title}</h4>
                <p>{t.submitted.body}</p>
                <div className="labs-next-steps">
                  <p className="labs-next-steps-label">
                    {isSv ? "Vad händer nu?" : "What happens next?"}
                  </p>
                  <ol className="labs-next-steps-list">
                    {(isSv ? PROCESS.sv.slice(1) : PROCESS.en.slice(1)).map((step, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: 0.3 + i * 0.1 }}
                      >
                        <span className="labs-ns-num">{i + 1}</span>
                        <span>{step}</span>
                      </motion.li>
                    ))}
                  </ol>
                </div>
              </motion.div>
            )}

          </>
        )}

        {/* Idea Sparks — contextual nudges when input is empty (chat state only) */}
        {!input.trim() && ideaSparks.length > 0 && !isStreaming && !summarySubmitted && isChatActive && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="labs-idea-sparks"
          >
            <span className="labs-sparks-label">
              <Lightbulb size={11} />
              {isSv ? "Idéer att ta vidare" : "Ideas to explore"}
            </span>
            <div className="labs-sparks-row">
              {ideaSparks.map((s, i) => (
                <motion.button
                  key={s}
                  type="button"
                  initial={{ opacity: 0, y: 4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.25, delay: i * 0.06, ease: [0.16, 1, 0.36, 1] }}
                  className="labs-spark-chip"
                  onClick={() => { setInput(s); setTimeout(() => textareaRef.current?.focus(), 50); }}
                >
                  {s}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        <div className={isWelcome ? "labs-studio-intro" : "labs-composer-flow"}>
          <div className={isWelcome ? "labs-studio-brief" : "labs-composer-flow"}>
            {isWelcome && (
              <div className="labs-studio-identity">
                <h2>{isSv ? "Vad vill du bygga?" : "What do you want to build?"}</h2>
                <p>{isSv ? "Beskriv din idé så tar vi fram ett första projektunderlag." : "Describe your idea and we’ll shape an initial project brief."}</p>
                <StilledevBrandLockup size="lg" />
              </div>
            )}
            <div id="labs-composer" ref={composerRef} className={`labs-input-wrap ${isWelcome ? "labs-input-wrap-welcome" : ""}`}>
              <div className={`labs-input-container ${isWelcome ? "labs-hero-input" : ""}`} style={isWelcome ? { maxWidth: "640px", margin: "0 auto" } : undefined}>
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={isStreaming ? t.chat.typing + "…" : t.chat.placeholder}
                  className="labs-textarea"
                  rows={isWelcome ? 2 : 1}
                  disabled={isStreaming}
                  aria-label={t.chat.newMessage}
                  enterKeyHint="send"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (isStreaming) {
                      abortRef.current?.abort();
                      setIsStreaming(false);
                      isStreamingRef.current = false;
                      setStreamingCursor(false);
                    } else {
                      void sendMessage();
                    }
                  }}
                  disabled={!isStreaming && !input.trim()}
                  className={`labs-send-btn ${isStreaming ? "labs-send-btn-stop" : ""} ${input.trim() && !isStreaming ? "labs-send-ready" : ""} ${isWelcome ? "labs-project-btn" : ""}`}
                  aria-label={isStreaming ? (isSv ? "Stoppa generering" : "Stop generating") : isWelcome ? (isSv ? "Mitt projekt" : "My project") : (isSv ? "Skicka meddelande" : "Send message")}
                  title={isStreaming ? (isSv ? "Stoppa generering" : "Stop generating") : isWelcome ? (isSv ? "Mitt projekt" : "My project") : t.chat.send}
                >
                  {isWelcome ? <><span>{isSv ? "Mitt projekt" : "My project"}</span><ArrowUpRight size={16} aria-hidden="true" /></> : isStreaming ? (
                    <span className="labs-stop-icon" aria-hidden>
                      <span className="labs-stop-square" />
                    </span>
                  ) : (
                    <Send size={16} />
                  )}
                </button>
              </div>
              <div className="labs-input-footer">
                <div className="labs-input-footer-left">
                  {isWelcome && conversations.length > 0 && (() => {
                    const last = conversations[0];
                    const diff = (now ?? 0) - new Date(last.updated_at).getTime();
                    const mins = Math.floor(diff / 60000);
                    const timeAgo = mins < 1 ? (isSv ? "nu" : "now")
                      : mins < 60 ? `${mins}m`
                      : (() => { const h = Math.floor(mins/60); return h < 24 ? `${h}h` : `${Math.floor(h/24)}d`; })();
                    return (
                      <motion.button
                        type="button"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.4, delay: 0.4 }}
                        className="labs-continue-later"
                        onClick={() => void openConversation(last.id)}
                        title={isSv ? "Fortsätt tidigare konversation" : "Continue previous conversation"}
                      >
                        <MessageSquare size={11} aria-hidden />
                        {last.title || (isSv ? "Tidigare" : "Previous")} · {timeAgo}
                      </motion.button>
                    );
                  })()}
                  {conversationId && isChatActive && (
                    <button
                      type="button"
                      className="labs-continue-later"
                      onClick={copyContinueLink}
                      title={t.continueLater.label}
                    >
                      {t.continueLater.label}
                    </button>
                  )}
                </div>
                <div className="labs-input-footer-right">
                  <p className="labs-disclaimer">{t.footer.disclaimer}</p>
                  <span className="labs-kbd-hint" aria-hidden>
                    <kbd className="labs-kbd">⏎</kbd>
                    <span>{isSv ? "skicka" : "send"}</span>
                    <span className="labs-kbd-sep">·</span>
                    <kbd className="labs-kbd">⇧⏎</kbd>
                    <span>{isSv ? "ny rad" : "new line"}</span>
                    <span className="labs-kbd-sep">·</span>
                    <kbd className="labs-kbd">⌘↑</kbd>
                    <span>{isSv ? "redigera" : "edit"}</span>
                  </span>
                  <KeyboardHints lang={lang} />
                </div>
              </div>
            </div>
          </div>
          {isWelcome && <LabsPrototype sv={isSv} />}
        </div>

        {/* Scroll anchor — after input so scrollIntoView shows input in view */}
        <div ref={messagesEndRef} className="labs-messages-end" aria-hidden />

        {/* Copied-to-clipboard toast */}
        <AnimatePresence>
          {copiedToast && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="labs-copied-toast"
            >
              {t.continueLater.copied}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Conversation progress bar (only during active chat) */}
        {isChatActive && (
          <div className="labs-conv-progress labs-conv-progress-inline" aria-hidden>
            <span>{isSv ? "Framsteg" : "Progress"}</span>
            <span className="labs-conv-dots">
              {["discovery","scoping","assessment","blueprint_ready","conclusion_proposed","submitted"].map((stage, idx) => {
                const stages = ["discovery","scoping","assessment","blueprint_ready","conclusion_proposed","submitted"];
                const curIdx = stages.indexOf(journeyStage);
                const state = idx < curIdx ? "done" : idx === curIdx ? "active" : "";
                return <span key={stage} className={`labs-conv-dot ${state}`} />;
              })}
            </span>
          </div>
        )}

        <RealShowcase />

        {/* Spacer to ensure footer never hides under the sticky input's gradient fade */}
        <div style={{ height: 32, flexShrink: 0 }} aria-hidden />

        {/* Full Labs footer (inside main so sticky input transitions smoothly into it) */}
        <div className="labs-footer-breakout">
          <LabsFooter journeyStage={journeyStage} />
        </div>
      </main>

      {/* ⌘K shortcut hint — appears after interaction, hides when chat is active */}
      {isChatActive && (
        <div className="labs-cmd-hint" aria-hidden>
          <kbd>⌘</kbd><kbd>K</kbd>
          <span>{isSv ? "Ny chat" : "New chat"}</span>
          <span style={{ opacity: 0.3 }}>·</span>
          <kbd>/</kbd>
          <span>{isSv ? "Fokus" : "Focus"}</span>
          <span style={{ opacity: 0.3 }}>·</span>
          <kbd>Esc</kbd>
          <span>{isSv ? "Stäng" : "Close"}</span>
        </div>
      )}

      {/* Feedback FAB */}
      <FeedbackButton />

      {/* Scroll to bottom during streaming */}
      <AnimatePresence>
        {showScrollBtn && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            transition={{ duration: 0.2 }}
            type="button"
            className="labs-scroll-bottom"
            onClick={scrollToBottom}
            aria-label={isSv ? "Scrolla till botten" : "Scroll to bottom"}
            title={isSv ? "Scrolla till botten" : "Scroll to bottom"}
          >
            <ChevronDown size={16} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Back to top button — matches main BudAI site */}
      <AnimatePresence>
        {showBackToTop && !showScrollBtn && (
          <motion.button
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.3 }}
            type="button"
            className="labs-back-to-top"
            onClick={scrollToTop}
            aria-label={isSv ? "Till toppen" : "Back to top"}
            title={isSv ? "Till toppen" : "Back to top"}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V5M5 12l7-7 7 7" /></svg>
          </motion.button>
        )}
      </AnimatePresence>

      {/* History panel */}
      <AnimatePresence>
        {historyOpen && (
          <>
            <div className="labs-history-overlay" onClick={() => setHistoryOpen(false)} />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.36, 1] }}
              className="labs-history-panel"
              role="dialog"
              aria-modal="true"
              aria-label={t.history.title}
            >
              <div className="labs-history-header">
                <h2 className="labs-history-title">{t.history.title}</h2>
                <button type="button" onClick={() => setHistoryOpen(false)} className="labs-history-close" aria-label={t.nav.close}>
                  <X size={18} />
                </button>
              </div>
              {conversations.length === 0 ? (
                <p className="labs-history-empty">{t.history.empty}</p>
              ) : (
                <ul className="labs-history-list">
                  {conversations.map((c) => {
                    const score = c.priority_score ?? 0;
                    const scoreClass = score >= 70 ? "hot" : score >= 40 ? "warm" : "cool";
                    const timeAgo = (() => {
                      const diff = Date.now() - new Date(c.updated_at).getTime();
                      const mins = Math.floor(diff / 60000);
                      if (mins < 1) return isSv ? "nu" : "now";
                      if (mins < 60) return `${mins}m`;
                      const hours = Math.floor(mins / 60);
                      if (hours < 24) return `${hours}h`;
                      const days = Math.floor(hours / 24);
                      return `${days}d`;
                    })();
                    return (
                      <li key={c.id} className="labs-history-item-wrap">
                        <button
                          type="button"
                          onClick={() => void openConversation(c.id)}
                          className={`labs-history-item ${conversationId === c.id ? "active" : ""}`}
                        >
                          <span className="labs-history-item-title">
                            {c.title || (isSv ? "Ny konversation" : "New conversation")}
                          </span>
                          <span className="labs-history-item-meta">
                            <span className={`labs-history-score-dot ${scoreClass}`} title={isSv ? `Lead-poäng ${score}` : `Lead score ${score}`} />
                            {c.project_category && (
                              <span className="labs-history-stage-tag">{c.project_category}</span>
                            )}
                            <span>{c.message_count} msg</span>
                            <span style={{ marginLeft: "auto" }}>{timeAgo}</span>
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => void deleteConversation(c.id, e)}
                          className="labs-history-delete"
                          aria-label={isSv ? "Ta bort konversation" : "Delete conversation"}
                          title={isSv ? "Ta bort" : "Delete"}
                        >
                          <Trash2 size={13} aria-hidden />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="labs-history-footer">
                <button type="button" onClick={startNewChat} className="labs-history-new-btn">
                  <Plus size={14} />
                  {t.history.startNew}
                </button>
                <a href={isSv ? "/sv" : "/"} className="labs-history-link">
                  {t.history.viewSite}
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Contact modal */}
      <AnimatePresence>
        {contactOpen && !contactSubmitted && (
          <div className="labs-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="labs-contact-modal-title" onClick={(e) => {
            if (e.target === e.currentTarget) setContactOpen(false);
          }}>
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.36, 1] }}
              className="labs-modal"
            >
              <div className="labs-modal-header">
                <h2 id="labs-contact-modal-title" className="labs-modal-title">{t.contact.title}</h2>
                <button type="button" onClick={() => setContactOpen(false)} className="labs-modal-close" aria-label={t.nav.close}>
                  <X size={18} />
                </button>
              </div>
              {summaryConfirmed && !summarySubmitted && (
                <div className="labs-contact-context">
                  {isSv
                    ? "Nästan klart! Fyll i dina uppgifter nedan så skickas projektbriefen direkt till Oliver. Han återkommer personligen inom 1 arbetsdag."
                    : "Almost done! Fill in your details below and the project brief will be sent directly to Oliver. He'll get back to you personally within 1 working day."}
                </div>
              )}
              <p className="labs-modal-subtitle">{t.contact.subtitle}</p>
              <form onSubmit={submitContact}>
                <div className="labs-field">
                  <label className="labs-field-label" htmlFor="labs-contact-name">{t.contact.name}</label>
                  <input id="labs-contact-name" type="text" value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className={`labs-input ${contactErrors.name ? "error" : ""}`}
                    placeholder={isSv ? "T.ex. Anna Andersson" : "e.g. Jane Smith"}
                    autoComplete="name" autoFocus />
                  {contactErrors.name && <p className="labs-field-error">{contactErrors.name}</p>}
                </div>
                <div className="labs-field">
                  <label className="labs-field-label" htmlFor="labs-contact-email">{t.contact.email}</label>
                  <input id="labs-contact-email" type="email" value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    className={`labs-input ${contactErrors.email ? "error" : ""}`} placeholder="name@company.com"
                    autoComplete="email" />
                  {contactErrors.email && <p className="labs-field-error">{contactErrors.email}</p>}
                </div>
                <div className="labs-field">
                  <label className="labs-field-label" htmlFor="labs-contact-phone">{t.contact.phone}</label>
                  <input id="labs-contact-phone" type="tel" value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    className="labs-input" placeholder={isSv ? "+46 70 123 45 67" : "+1 555 123 4567"}
                    autoComplete="tel" />
                </div>
                <div className="labs-field">
                  <label className="labs-field-label" htmlFor="labs-contact-company">{t.contact.company}</label>
                  <input id="labs-contact-company" type="text" value={contactForm.company}
                    onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                    className="labs-input" placeholder={isSv ? "Företagsnamn" : "Company name"}
                    autoComplete="organization" />
                </div>
                <div className="labs-field">
                  <label className="labs-field-label">{t.contact.preferredContact}</label>
                  <div className="labs-contact-options">
                    {([["email", t.contact.contactEmail], ["phone", t.contact.contactPhone], ["digital_meeting", t.contact.contactMeeting]] as const).map(([value, label]) => (
                      <button key={value} type="button"
                        onClick={() => setContactForm({ ...contactForm, preferredContact: value })}
                        className={`labs-contact-option ${contactForm.preferredContact === value ? "active" : ""}`}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <button type="submit" className="labs-btn-primary labs-submit-btn">{t.contact.submit}</button>
                <p className="labs-privacy-note">{t.contact.privacyNote}</p>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Contact success overlay in chat is handled by message add */}

      {/* What's New panel — shared with BudAI main site */}
      <WhatsNew />
    </div>
  );
}
