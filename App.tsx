import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import {
  Sparkles, BarChart3, Users, Megaphone, MessageSquare, Bell, Settings,
  Search, X, Check, ArrowRight, ArrowLeft, Plus,
  Instagram, Youtube, Twitter, Linkedin, Music2, MapPin, Star,
  CreditCard, DollarSign, Clock, AlertTriangle, ShieldCheck,
  LayoutDashboard, FileText, LogOut, Menu, Send, Paperclip,
  MoreHorizontal, CheckCircle2, Upload,
  Building2, Video, Target, UserCheck, Ban, Mail, Lock,
  Gauge, Zap, type LucideIcon,
} from "lucide-react";

/* ============================================================================
   MOCK DATA LAYER
   Realistic, internally-consistent sample data standing in for API responses.
   ============================================================================ */

type Platform = "instagram" | "tiktok" | "youtube" | "x" | "linkedin";

const PLATFORM_META: Record<Platform, { label: string; icon: LucideIcon; color: string }> = {
  instagram: { label: "Instagram", icon: Instagram, color: "#D85A30" },
  tiktok: { label: "TikTok", icon: Music2, color: "#1E293B" },
  youtube: { label: "YouTube", icon: Youtube, color: "#E24B4A" },
  x: { label: "X", icon: Twitter, color: "#1E293B" },
  linkedin: { label: "LinkedIn", icon: Linkedin, color: "#378ADD" },
};

interface Creator {
  id: string;
  name: string;
  handle: string;
  avatarColor: string;
  initials: string;
  niches: string[];
  location: string;
  bio: string;
  platforms: { platform: Platform; followers: number; engagement: number }[];
  minRate: number;
  matchScore: number;
  scoreBreakdown: { label: string; value: number; weight: number }[];
  verified: boolean;
  completedCampaigns: number;
  rating: number;
  portfolio: string[];
}

const CREATORS: Creator[] = [
  {
    id: "cr_sofia", name: "Sofia Martinez", handle: "@sofiawellness", avatarColor: "#534AB7", initials: "SM",
    niches: ["Wellness", "Fitness"], location: "Los Angeles, CA",
    bio: "Plant-based wellness creator. 6 years documenting a slow, sustainable approach to fitness and nutrition.",
    platforms: [
      { platform: "instagram", followers: 184000, engagement: 5.2 },
      { platform: "tiktok", followers: 92000, engagement: 7.8 },
    ],
    minRate: 800, matchScore: 94, verified: true, completedCampaigns: 31, rating: 4.9,
    scoreBreakdown: [
      { label: "Niche relevance", value: 96, weight: 25 },
      { label: "Audience fit", value: 91, weight: 20 },
      { label: "Engagement quality", value: 88, weight: 15 },
      { label: "Follower range", value: 100, weight: 10 },
      { label: "Platform alignment", value: 100, weight: 10 },
      { label: "Past performance", value: 97, weight: 10 },
      { label: "Content style", value: 90, weight: 5 },
      { label: "Pricing alignment", value: 100, weight: 5 },
    ],
    portfolio: ["Morning routine series", "Protein recipe reel", "Gym progress story arc"],
  },
  {
    id: "cr_jake", name: "Jake Liu", handle: "@jakelifts", avatarColor: "#0F6E56", initials: "JL",
    niches: ["Fitness", "Sports"], location: "New York, NY",
    bio: "Strength coach turned creator. Technical breakdowns of lifts, recovery, and performance nutrition.",
    platforms: [
      { platform: "instagram", followers: 241000, engagement: 4.8 },
      { platform: "youtube", followers: 58000, engagement: 6.1 },
    ],
    minRate: 1200, matchScore: 91, verified: true, completedCampaigns: 24, rating: 4.8,
    scoreBreakdown: [
      { label: "Niche relevance", value: 89, weight: 25 },
      { label: "Audience fit", value: 85, weight: 20 },
      { label: "Engagement quality", value: 82, weight: 15 },
      { label: "Follower range", value: 100, weight: 10 },
      { label: "Platform alignment", value: 100, weight: 10 },
      { label: "Past performance", value: 95, weight: 10 },
      { label: "Content style", value: 84, weight: 5 },
      { label: "Pricing alignment", value: 78, weight: 5 },
    ],
    portfolio: ["Deadlift form breakdown", "Off-season bulk vlog", "Recovery day routine"],
  },
  {
    id: "cr_priya", name: "Priya Rao", handle: "@priyaglow", avatarColor: "#993556", initials: "PR",
    niches: ["Wellness", "Beauty"], location: "Chicago, IL",
    bio: "Clean beauty and skin-health advocate. Ingredient-level breakdowns for a no-nonsense audience.",
    platforms: [
      { platform: "instagram", followers: 95000, engagement: 6.1 },
      { platform: "tiktok", followers: 130000, engagement: 8.4 },
    ],
    minRate: 600, matchScore: 88, verified: true, completedCampaigns: 19, rating: 4.7,
    scoreBreakdown: [
      { label: "Niche relevance", value: 84, weight: 25 },
      { label: "Audience fit", value: 90, weight: 20 },
      { label: "Engagement quality", value: 93, weight: 15 },
      { label: "Follower range", value: 95, weight: 10 },
      { label: "Platform alignment", value: 100, weight: 10 },
      { label: "Past performance", value: 92, weight: 10 },
      { label: "Content style", value: 88, weight: 5 },
      { label: "Pricing alignment", value: 100, weight: 5 },
    ],
    portfolio: ["Ingredient deep-dive series", "Routine reset reel", "Derm-reviewed Q&A"],
  },
  {
    id: "cr_marcus", name: "Marcus Kwan", handle: "@marcusmoves", avatarColor: "#185FA5", initials: "MK",
    niches: ["Fitness", "Nutrition"], location: "Austin, TX",
    bio: "Macro-tracking and meal-prep focused creator. Practical fitness for people with full-time jobs.",
    platforms: [
      { platform: "tiktok", followers: 310000, engagement: 3.9 },
      { platform: "youtube", followers: 41000, engagement: 5.2 },
    ],
    minRate: 950, matchScore: 85, verified: true, completedCampaigns: 27, rating: 4.6,
    scoreBreakdown: [
      { label: "Niche relevance", value: 80, weight: 25 },
      { label: "Audience fit", value: 78, weight: 20 },
      { label: "Engagement quality", value: 74, weight: 15 },
      { label: "Follower range", value: 90, weight: 10 },
      { label: "Platform alignment", value: 100, weight: 10 },
      { label: "Past performance", value: 91, weight: 10 },
      { label: "Content style", value: 82, weight: 5 },
      { label: "Pricing alignment", value: 85, weight: 5 },
    ],
    portfolio: ["Sunday meal-prep vlog", "Macro 101 explainer", "Office-lunch series"],
  },
  {
    id: "cr_elena", name: "Elena Cho", handle: "@elenaeats", avatarColor: "#854F0B", initials: "EC",
    niches: ["Food", "Wellness"], location: "Seattle, WA",
    bio: "Slow-food recipe developer focused on whole ingredients and seasonal cooking.",
    platforms: [
      { platform: "instagram", followers: 67000, engagement: 6.8 },
      { platform: "youtube", followers: 22000, engagement: 7.1 },
    ],
    minRate: 450, matchScore: 76, verified: true, completedCampaigns: 14, rating: 4.8,
    scoreBreakdown: [
      { label: "Niche relevance", value: 62, weight: 25 },
      { label: "Audience fit", value: 80, weight: 20 },
      { label: "Engagement quality", value: 90, weight: 15 },
      { label: "Follower range", value: 70, weight: 10 },
      { label: "Platform alignment", value: 50, weight: 10 },
      { label: "Past performance", value: 88, weight: 10 },
      { label: "Content style", value: 75, weight: 5 },
      { label: "Pricing alignment", value: 100, weight: 5 },
    ],
    portfolio: ["Seasonal soup series", "5-ingredient dinners", "Farmers market haul"],
  },
  {
    id: "cr_devon", name: "Devon Brooks", handle: "@devonbuilds", avatarColor: "#3C3489", initials: "DB",
    niches: ["Tech", "Productivity"], location: "San Francisco, CA",
    bio: "Software engineer documenting build-in-public projects and productivity systems.",
    platforms: [
      { platform: "youtube", followers: 88000, engagement: 5.6 },
      { platform: "x", followers: 45000, engagement: 3.2 },
    ],
    minRate: 700, matchScore: 41, verified: true, completedCampaigns: 9, rating: 4.5,
    scoreBreakdown: [
      { label: "Niche relevance", value: 12, weight: 25 },
      { label: "Audience fit", value: 35, weight: 20 },
      { label: "Engagement quality", value: 68, weight: 15 },
      { label: "Follower range", value: 60, weight: 10 },
      { label: "Platform alignment", value: 0, weight: 10 },
      { label: "Past performance", value: 85, weight: 10 },
      { label: "Content style", value: 20, weight: 5 },
      { label: "Pricing alignment", value: 90, weight: 5 },
    ],
    portfolio: ["Build-in-public devlog", "Desk setup tour", "Productivity stack review"],
  },
];

interface Campaign {
  id: string;
  title: string;
  status: "draft" | "active" | "matching" | "in_progress" | "completed" | "cancelled";
  goal: string;
  budget: number;
  spent: number;
  creatorsCount: number;
  niches: string[];
  platforms: Platform[];
  endDate: string;
  applicants: { creatorId: string; status: "pending" | "shortlisted" | "accepted" | "declined"; appliedAt: string }[];
}

const CAMPAIGNS: Campaign[] = [
  {
    id: "cmp_1", title: "Summer Wellness Push", status: "in_progress", goal: "Brand awareness",
    budget: 10000, spent: 6400, creatorsCount: 8, niches: ["Wellness", "Fitness"],
    platforms: ["instagram", "tiktok"], endDate: "2026-08-15",
    applicants: [
      { creatorId: "cr_sofia", status: "accepted", appliedAt: "2026-06-02" },
      { creatorId: "cr_jake", status: "pending", appliedAt: "2026-06-10" },
      { creatorId: "cr_priya", status: "pending", appliedAt: "2026-06-11" },
      { creatorId: "cr_marcus", status: "accepted", appliedAt: "2026-06-03" },
    ],
  },
  {
    id: "cmp_2", title: "Back to School Drop", status: "active", goal: "Conversions",
    budget: 8000, spent: 4200, creatorsCount: 5, niches: ["Lifestyle"],
    platforms: ["instagram"], endDate: "2026-09-01",
    applicants: [{ creatorId: "cr_elena", status: "shortlisted", appliedAt: "2026-06-12" }],
  },
  {
    id: "cmp_3", title: "Product Launch Q3", status: "draft", goal: "Product launch",
    budget: 15000, spent: 0, creatorsCount: 0, niches: ["Tech"],
    platforms: ["youtube", "x"], endDate: "2026-09-20", applicants: [],
  },
  {
    id: "cmp_4", title: "Holiday Preview", status: "matching", goal: "User-generated content",
    budget: 6000, spent: 0, creatorsCount: 0, niches: ["Wellness", "Beauty"],
    platforms: ["instagram", "tiktok"], endDate: "2026-11-01", applicants: [],
  },
];

interface Message {
  id: string;
  threadId: string;
  from: "me" | "them";
  body: string;
  time: string;
}

interface Thread {
  id: string;
  name: string;
  initials: string;
  color: string;
  campaign: string;
  lastMessage: string;
  time: string;
  unread: number;
  messages: Message[];
}

const THREADS: Thread[] = [
  {
    id: "th_1", name: "Sofia Martinez", initials: "SM", color: "#534AB7", campaign: "Summer Wellness Push",
    lastMessage: "Sounds great, I'll have the first draft Friday!", time: "2:14 PM", unread: 2,
    messages: [
      { id: "m1", threadId: "th_1", from: "them", body: "Hi! Excited to be part of the Summer Wellness Push.", time: "Mon 10:02 AM" },
      { id: "m2", threadId: "th_1", from: "me", body: "Welcome aboard! Brief and assets are in the campaign hub — let me know if anything's unclear.", time: "Mon 10:20 AM" },
      { id: "m3", threadId: "th_1", from: "them", body: "All clear. Planning a morning-routine reel as the first deliverable.", time: "Mon 11:45 AM" },
      { id: "m4", threadId: "th_1", from: "me", body: "Love that direction. Can you share a rough storyboard before filming?", time: "Mon 1:30 PM" },
      { id: "m5", threadId: "th_1", from: "them", body: "Sounds great, I'll have the first draft Friday!", time: "2:14 PM" },
    ],
  },
  {
    id: "th_2", name: "Jake Liu", initials: "JL", color: "#0F6E56", campaign: "Summer Wellness Push",
    lastMessage: "Can we push the deadline by 2 days?", time: "11:02 AM", unread: 0,
    messages: [
      { id: "m6", threadId: "th_2", from: "them", body: "Quick one — can we push the deadline by 2 days? Travel got moved up.", time: "11:02 AM" },
    ],
  },
  {
    id: "th_3", name: "Priya Rao", initials: "PR", color: "#993556", campaign: "Summer Wellness Push",
    lastMessage: "You: Approved! This looks fantastic.", time: "Yesterday", unread: 0,
    messages: [
      { id: "m7", threadId: "th_3", from: "them", body: "Submitted the ingredient deep-dive reel for review.", time: "Yesterday 9:15 AM" },
      { id: "m8", threadId: "th_3", from: "me", body: "Approved! This looks fantastic.", time: "Yesterday 9:40 AM" },
    ],
  },
  {
    id: "th_4", name: "Elena Cho", initials: "EC", color: "#854F0B", campaign: "Back to School Drop",
    lastMessage: "Looking forward to the shortlist decision.", time: "Mon", unread: 1,
    messages: [
      { id: "m9", threadId: "th_4", from: "them", body: "Looking forward to the shortlist decision.", time: "Mon 4:50 PM" },
    ],
  },
];

interface NotificationItem {
  id: string;
  type: "match" | "application" | "payment" | "deliverable" | "system";
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

const NOTIFICATIONS: NotificationItem[] = [
  { id: "n1", type: "match", title: "5 new AI matches", body: "Summer Wellness Push has new high-scoring creator matches.", time: "12m ago", unread: true },
  { id: "n2", type: "application", title: "New application", body: "Jake Liu applied to Summer Wellness Push.", time: "1h ago", unread: true },
  { id: "n3", type: "deliverable", title: "Deliverable submitted", body: "Priya Rao submitted a draft for review.", time: "3h ago", unread: true },
  { id: "n4", type: "payment", title: "Payment released", body: "$800 released to Sofia Martinez for Summer Wellness Push.", time: "Yesterday", unread: false },
  { id: "n5", type: "system", title: "Weekly summary ready", body: "Your campaign performance digest for last week is ready.", time: "2 days ago", unread: false },
];

const NICHE_OPTIONS = ["Wellness", "Fitness", "Beauty", "Fashion", "Food", "Tech", "Sports", "Nutrition", "Lifestyle", "Productivity"];

/* ============================================================================
   SHARED PRIMITIVES
   ============================================================================ */

function classNames(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  return String(n);
}

function formatCurrency(n: number): string {
  return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

/** The product's signature element: a radial match-score gauge used
 *  consistently everywhere a score appears, so the eye learns to find it. */
function MatchGauge({ score, size = 56 }: { score: number; size?: number }) {
  const radius = size / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const tone =
    score >= 85 ? "#10B981" : score >= 70 ? "#FF5A36" : score >= 50 ? "#94A3B8" : "#64748B";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#1E293B" strokeOpacity={0.08} strokeWidth={4} />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={tone} strokeWidth={4}
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono font-bold leading-none" style={{ fontSize: size * 0.27, color: tone }}>{score}</span>
      </div>
    </div>
  );
}

function MatchBadge({ score }: { score: number }) {
  const tone =
    score >= 85 ? "bg-emerald-50 text-emerald-700 ring-emerald-200" :
    score >= 70 ? "bg-orange-50 text-orange-700 ring-orange-200" :
    "bg-slate-100 text-slate-600 ring-slate-200";
  return (
    <span className={classNames("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-mono font-bold ring-1", tone)}>
      <Zap size={11} strokeWidth={2.5} />
      {score}% match
    </span>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    in_progress: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    matching: "bg-amber-50 text-amber-700 ring-amber-200",
    draft: "bg-slate-100 text-slate-600 ring-slate-200",
    completed: "bg-blue-50 text-blue-700 ring-blue-200",
    cancelled: "bg-rose-50 text-rose-600 ring-rose-200",
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    shortlisted: "bg-blue-50 text-blue-700 ring-blue-200",
    accepted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    declined: "bg-rose-50 text-rose-600 ring-rose-200",
    suspended: "bg-rose-50 text-rose-600 ring-rose-200",
    verified: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  };
  const label = status.replace(/_/g, " ");
  return (
    <span className={classNames("inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1", map[status] ?? "bg-slate-100 text-slate-600 ring-slate-200")}>
      {label}
    </span>
  );
}

function PlatformIcon({ platform, size = 14 }: { platform: Platform; size?: number }) {
  const meta = PLATFORM_META[platform];
  const Icon = meta.icon;
  return <Icon size={size} style={{ color: meta.color }} aria-label={meta.label} />;
}

function Avatar({ initials, color, size = 40 }: { initials: string; color: string; size?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
      style={{ width: size, height: size, fontSize: size * 0.34, backgroundColor: color }}
    >
      {initials}
    </div>
  );
}

function Modal({ open, onClose, title, children, width = "max-w-lg" }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; width?: string }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={onClose}>
      <div
        className={classNames("w-full overflow-hidden rounded-2xl bg-white shadow-2xl", width)}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <button onClick={onClose} className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 3200);
    return () => clearTimeout(t);
  }, [onDismiss]);
  return (
    <div className="fixed bottom-6 right-6 z-[60] flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl animate-[fadeIn_0.2s_ease]">
      <CheckCircle2 size={16} className="text-emerald-400" />
      {message}
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={classNames("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-[#FF5A36]" : "bg-slate-200")}
      role="switch"
      aria-checked={checked}
    >
      <span className={classNames("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-5" : "translate-x-0.5")} />
    </button>
  );
}

function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
        <Icon size={22} className="text-slate-400" />
      </div>
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ============================================================================
   PUBLIC PAGES — Home / Features / Pricing / Login / Signup
   ============================================================================ */

function PublicNav({ onNavigate, current }: { onNavigate: (v: View) => void; current: View }) {
  const links: { label: string; view: View }[] = [
    { label: "Home", view: "home" },
    { label: "Features", view: "features" },
    { label: "Pricing", view: "pricing" },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-[#FAFAF7]/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <button onClick={() => onNavigate("home")} className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1120]">
            <Sparkles size={16} className="text-[#FF5A36]" />
          </div>
          <span className="font-display text-[17px] font-bold tracking-tight text-slate-900">BrandLink<span className="text-[#FF5A36]">AI</span></span>
        </button>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <button
              key={l.view}
              onClick={() => onNavigate(l.view)}
              className={classNames(
                "rounded-lg px-3.5 py-2 text-[14px] font-medium transition-colors",
                current === l.view ? "bg-slate-900/5 text-slate-900" : "text-slate-600 hover:text-slate-900"
              )}
            >
              {l.label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={() => onNavigate("login")} className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-slate-700 hover:text-slate-900">
            Log in
          </button>
          <button onClick={() => onNavigate("signup")} className="rounded-lg bg-[#0B1120] px-4 py-2 text-[14px] font-semibold text-white transition-transform hover:scale-[1.02] active:scale-[0.98]">
            Get started
          </button>
        </div>
      </div>
    </header>
  );
}

function PublicFooter({ onNavigate }: { onNavigate: (v: View) => void }) {
  return (
    <footer className="border-t border-slate-200 bg-[#FAFAF7] px-6 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0B1120]">
            <Sparkles size={12} className="text-[#FF5A36]" />
          </div>
          <span className="text-sm font-semibold text-slate-700">BrandLink AI</span>
          <span className="text-sm text-slate-400">© 2026</span>
        </div>
        <div className="flex gap-6 text-sm text-slate-500">
          <button onClick={() => onNavigate("features")} className="hover:text-slate-800">Features</button>
          <button onClick={() => onNavigate("pricing")} className="hover:text-slate-800">Pricing</button>
          <button className="hover:text-slate-800">Privacy</button>
          <button className="hover:text-slate-800">Terms</button>
        </div>
      </div>
    </footer>
  );
}

function HomePage({ onNavigate }: { onNavigate: (v: View) => void }) {
  const [demoNiche, setDemoNiche] = useState("Wellness");
  const demoMatches = useMemo(
    () => CREATORS.filter((c) => c.niches.includes(demoNiche)).sort((a, b) => b.matchScore - a.matchScore).slice(0, 3),
    [demoNiche]
  );
  return (
    <div className="bg-[#FAFAF7]">
      <PublicNav onNavigate={onNavigate} current="home" />

      <section className="mx-auto max-w-7xl px-6 pb-20 pt-16 sm:pt-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[13px] font-medium text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A36]" />
              AI-matched, not algorithm-guessed
            </div>
            <h1 className="font-display text-[44px] font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-[56px]">
              Find creators who actually convert.
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-slate-600">
              BrandLink AI scores every creator against your campaign across eight dimensions — niche, audience, engagement quality, and more — so your shortlist is ranked before you've read a single profile.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => onNavigate("signup")} className="inline-flex items-center gap-2 rounded-xl bg-[#0B1120] px-6 py-3.5 text-[15px] font-semibold text-white transition-transform hover:scale-[1.02] active:scale-[0.98]">
                Start matching free <ArrowRight size={16} />
              </button>
              <button onClick={() => onNavigate("features")} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-[15px] font-semibold text-slate-700 hover:bg-slate-50">
                See how it works
              </button>
            </div>
            <div className="mt-10 flex items-center gap-6 text-sm text-slate-500">
              <div><span className="font-display font-bold text-slate-900">12,400+</span> creators</div>
              <div><span className="font-display font-bold text-slate-900">3,200+</span> campaigns run</div>
              <div><span className="font-display font-bold text-slate-900">94%</span> brand satisfaction</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_24px_64px_-24px_rgba(15,23,42,0.18)]">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-800">Live match preview</p>
              <select
                value={demoNiche}
                onChange={(e) => setDemoNiche(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[13px] font-medium text-slate-700"
              >
                {["Wellness", "Fitness", "Tech", "Food"].map((n) => <option key={n}>{n}</option>)}
              </select>
            </div>
            <div className="space-y-3">
              {demoMatches.length === 0 && (
                <p className="py-8 text-center text-sm text-slate-400">No creators match this niche yet.</p>
              )}
              {demoMatches.map((c) => (
                <div key={c.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                  <Avatar initials={c.initials} color={c.avatarColor} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-slate-800">{c.name}</p>
                    <p className="truncate text-[12px] text-slate-500">{c.niches.join(" · ")}</p>
                  </div>
                  <MatchBadge score={c.matchScore} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <p className="text-center text-[13px] font-medium uppercase tracking-wide text-slate-400">How it works</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              { icon: FileText, title: "Post your brief", body: "Describe goals, audience, and budget. AI suggests the ideal creator criteria as you type." },
              { icon: Gauge, title: "Get ranked matches", body: "Every eligible creator is scored across 8 weighted dimensions in seconds, not days." },
              { icon: Megaphone, title: "Launch and track", body: "Contract, brief, deliver, and pay — escrowed and tracked end to end in one place." },
            ].map((s, i) => (
              <div key={i} className="rounded-2xl border border-slate-100 bg-[#FAFAF7] p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1120]">
                  <s.icon size={18} className="text-[#FF5A36]" />
                </div>
                <p className="font-display text-[16px] font-bold text-slate-900">{s.title}</p>
                <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-20">
        <div className="mx-auto max-w-4xl rounded-3xl bg-[#0B1120] px-10 py-14 text-center">
          <h2 className="font-display text-[30px] font-bold text-white">Ready to find your match?</h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] text-slate-300">Brands and creators both join free. No credit card required to start matching.</p>
          <button onClick={() => onNavigate("signup")} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#FF5A36] px-7 py-3.5 text-[15px] font-semibold text-white transition-transform hover:scale-[1.02] active:scale-[0.98]">
            Create your account <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <PublicFooter onNavigate={onNavigate} />
    </div>
  );
}

function FeaturesPage({ onNavigate }: { onNavigate: (v: View) => void }) {
  const features = [
    { icon: Gauge, title: "8-dimension match scoring", body: "Niche relevance, audience overlap, engagement quality, follower range, platform fit, track record, content style, and pricing — all weighted and shown transparently." },
    { icon: Target, title: "AI brief assistant", body: "Describe your campaign in plain language and get suggested follower ranges, budget benchmarks, and deliverable structures instantly." },
    { icon: ShieldCheck, title: "Escrow payments", body: "Funds are held the moment a contract is signed and released only when deliverables are approved — neither side has to trust the other blindly." },
    { icon: BarChart3, title: "Campaign analytics", body: "Track reach, engagement, and spend per creator and per campaign in one dashboard, updated as deliverables go live." },
    { icon: MessageSquare, title: "Built-in messaging", body: "Negotiate, share assets, and give feedback without leaving the platform — every thread is tied to its campaign." },
    { icon: UserCheck, title: "Verified creators only", body: "Every creator profile is identity- and platform-verified before they can apply to a single campaign." },
  ];
  return (
    <div className="bg-[#FAFAF7]">
      <PublicNav onNavigate={onNavigate} current="features" />
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="max-w-2xl">
          <h1 className="font-display text-[40px] font-bold tracking-tight text-slate-900">Built for the work, not the demo.</h1>
          <p className="mt-4 text-[17px] text-slate-600">Every feature exists because a real campaign manager or creator needed it — not because it looked good on a landing page.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50">
                <f.icon size={18} className="text-[#FF5A36]" />
              </div>
              <p className="font-display text-[16px] font-bold text-slate-900">{f.title}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{f.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-2xl border border-slate-200 bg-white p-8">
          <p className="mb-6 text-center text-sm font-semibold text-slate-500">The match score, explained</p>
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
            <MatchGauge score={94} size={88} />
            <div className="max-w-sm space-y-1.5 text-sm text-slate-600">
              {CREATORS[0].scoreBreakdown.slice(0, 4).map((d) => (
                <div key={d.label} className="flex items-center justify-between gap-4">
                  <span>{d.label}</span>
                  <span className="font-mono font-semibold text-slate-800">{d.value}</span>
                </div>
              ))}
              <p className="pt-1 text-xs text-slate-400">+ 4 more dimensions, weighted and combined</p>
            </div>
          </div>
        </div>
      </section>
      <PublicFooter onNavigate={onNavigate} />
    </div>
  );
}

function PricingPage({ onNavigate }: { onNavigate: (v: View) => void }) {
  const [annual, setAnnual] = useState(false);
  const tiers = [
    { name: "Starter", price: 299, desc: "For brands running their first few campaigns", features: ["3 active campaigns", "Up to 10 creator invites/mo", "Basic analytics", "Email support"], featured: false },
    { name: "Growth", price: 799, desc: "For teams scaling creator partnerships", features: ["Unlimited campaigns", "Team seats (5 included)", "Full analytics + ROI", "AI brief assistant", "Priority support"], featured: true },
    { name: "Enterprise", price: null, desc: "For organizations with complex needs", features: ["White-label reporting", "API access", "Dedicated CSM", "Custom contract terms", "SSO"], featured: false },
  ];
  return (
    <div className="bg-[#FAFAF7]">
      <PublicNav onNavigate={onNavigate} current="pricing" />
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center">
          <h1 className="font-display text-[40px] font-bold tracking-tight text-slate-900">Simple pricing for brands</h1>
          <p className="mt-4 text-[17px] text-slate-600">Every plan includes unlimited creator search and AI matching. Creators always join free.</p>
          <div className="mt-7 inline-flex items-center gap-3 rounded-full border border-slate-200 bg-white p-1.5">
            <button onClick={() => setAnnual(false)} className={classNames("rounded-full px-4 py-1.5 text-[13px] font-semibold", !annual ? "bg-slate-900 text-white" : "text-slate-500")}>Monthly</button>
            <button onClick={() => setAnnual(true)} className={classNames("rounded-full px-4 py-1.5 text-[13px] font-semibold", annual ? "bg-slate-900 text-white" : "text-slate-500")}>Annual <span className="text-emerald-500">−20%</span></button>
          </div>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {tiers.map((t) => (
            <div key={t.name} className={classNames("relative flex flex-col rounded-2xl border bg-white p-7", t.featured ? "border-2 border-[#FF5A36] shadow-lg" : "border-slate-200")}>
              {t.featured && <span className="absolute -top-3 left-7 rounded-full bg-[#FF5A36] px-3 py-1 text-[11px] font-bold text-white">Most popular</span>}
              <p className="font-display text-[18px] font-bold text-slate-900">{t.name}</p>
              <p className="mt-1 text-[13px] text-slate-500">{t.desc}</p>
              <div className="mt-5 flex items-baseline gap-1">
                {t.price === null ? (
                  <span className="font-display text-[34px] font-bold text-slate-900">Custom</span>
                ) : (
                  <>
                    <span className="font-display text-[34px] font-bold text-slate-900">${annual ? Math.round(t.price * 0.8) : t.price}</span>
                    <span className="text-[14px] text-slate-400">/mo</span>
                  </>
                )}
              </div>
              <ul className="mt-6 flex-1 space-y-3">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[14px] text-slate-600">
                    <Check size={16} className="mt-0.5 shrink-0 text-emerald-500" /> {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => onNavigate("signup")}
                className={classNames(
                  "mt-7 rounded-xl px-5 py-3 text-[14px] font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98]",
                  t.featured ? "bg-[#0B1120] text-white" : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                )}
              >
                {t.price === null ? "Talk to sales" : "Start free trial"}
              </button>
            </div>
          ))}
        </div>
      </section>
      <PublicFooter onNavigate={onNavigate} />
    </div>
  );
}

function AuthShell({ children, onNavigate }: { children: React.ReactNode; onNavigate: (v: View) => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAF7] px-4 py-12">
      <div className="w-full max-w-md">
        <button onClick={() => onNavigate("home")} className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1120]">
            <Sparkles size={16} className="text-[#FF5A36]" />
          </div>
          <span className="font-display text-[17px] font-bold tracking-tight text-slate-900">BrandLink<span className="text-[#FF5A36]">AI</span></span>
        </button>
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">{children}</div>
      </div>
    </div>
  );
}

function LoginPage({ onNavigate, onLogin }: { onNavigate: (v: View) => void; onLogin: (role: "brand" | "creator" | "admin") => void }) {
  const [email, setEmail] = useState("acme.brand@example.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Enter both email and password."); return; }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (email.includes("admin")) onLogin("admin");
      else if (email.includes("creator") || email.includes("sofia")) onLogin("creator");
      else onLogin("brand");
    }, 600);
  }

  return (
    <AuthShell onNavigate={onNavigate}>
      <h1 className="font-display text-[22px] font-bold text-slate-900">Welcome back</h1>
      <p className="mt-1 text-[14px] text-slate-500">Log in to your BrandLink AI account.</p>

      <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-1 text-[11px] font-medium text-slate-500">
        <button type="button" onClick={() => setEmail("acme.brand@example.com")} className="rounded-lg px-2 py-1.5 hover:bg-white">Try as brand</button>
        <button type="button" onClick={() => setEmail("sofia.creator@example.com")} className="rounded-lg px-2 py-1.5 hover:bg-white">Try as creator</button>
        <button type="button" onClick={() => setEmail("admin@brandlink.ai")} className="rounded-lg px-2 py-1.5 hover:bg-white">Try as admin</button>
      </div>

      <form onSubmit={submit} className="mt-5 space-y-4">
        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-600">
            <AlertTriangle size={14} /> {error}
          </div>
        )}
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Email</label>
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 focus-within:ring-2 focus-within:ring-slate-900/10">
            <Mail size={15} className="text-slate-400" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="w-full text-[14px] outline-none" placeholder="you@company.com" />
          </div>
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="block text-[13px] font-medium text-slate-700">Password</label>
            <button type="button" onClick={() => onNavigate("login")} className="text-[12px] font-medium text-[#FF5A36]">Forgot?</button>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 focus-within:ring-2 focus-within:ring-slate-900/10">
            <Lock size={15} className="text-slate-400" />
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="w-full text-[14px] outline-none" placeholder="••••••••••" />
          </div>
        </div>
        <button type="submit" disabled={loading} className="w-full rounded-lg bg-[#0B1120] py-3 text-[14px] font-semibold text-white transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60">
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="mt-5 text-center text-[13px] text-slate-500">
        Don't have an account? <button onClick={() => onNavigate("signup")} className="font-semibold text-[#FF5A36]">Sign up</button>
      </p>
    </AuthShell>
  );
}

function SignupPage({ onNavigate, onLogin }: { onNavigate: (v: View) => void; onLogin: (role: "brand" | "creator") => void }) {
  const [role, setRole] = useState<"brand" | "creator">("brand");
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function next(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (step === 1) { setStep(2); return; }
    if (!email.includes("@")) { setError("Enter a valid email address."); return; }
    if (password.length < 10) { setError("Password must be at least 10 characters."); return; }
    onLogin(role);
  }

  return (
    <AuthShell onNavigate={onNavigate}>
      {step === 1 ? (
        <>
          <h1 className="font-display text-[22px] font-bold text-slate-900">Choose your path</h1>
          <p className="mt-1 text-[14px] text-slate-500">How will you use BrandLink AI?</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {([
              { key: "brand" as const, icon: Building2, label: "I'm a brand", body: "Find and hire creators" },
              { key: "creator" as const, icon: Video, label: "I'm a creator", body: "Get matched with brands" },
            ]).map((opt) => (
              <button
                key={opt.key}
                onClick={() => setRole(opt.key)}
                className={classNames(
                  "rounded-xl border p-4 text-center transition-colors",
                  role === opt.key ? "border-2 border-[#FF5A36] bg-orange-50/50" : "border-slate-200 hover:bg-slate-50"
                )}
              >
                <opt.icon size={22} className={classNames("mx-auto mb-2", role === opt.key ? "text-[#FF5A36]" : "text-slate-400")} />
                <p className="text-[13px] font-semibold text-slate-800">{opt.label}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{opt.body}</p>
              </button>
            ))}
          </div>
          <button onClick={next} className="mt-6 w-full rounded-lg bg-[#0B1120] py-3 text-[14px] font-semibold text-white transition-transform hover:scale-[1.01] active:scale-[0.99]">
            Continue
          </button>
        </>
      ) : (
        <>
          <button onClick={() => setStep(1)} className="mb-3 flex items-center gap-1 text-[13px] text-slate-500 hover:text-slate-700">
            <ArrowLeft size={14} /> Back
          </button>
          <h1 className="font-display text-[22px] font-bold text-slate-900">Create your account</h1>
          <p className="mt-1 text-[14px] text-slate-500">Signing up as a <span className="font-semibold text-slate-700">{role}</span>.</p>
          <form onSubmit={next} className="mt-5 space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-600">
                <AlertTriangle size={14} /> {error}
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-700">{role === "brand" ? "Work email" : "Email"}</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-slate-900/10" placeholder="you@company.com" />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Password</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-slate-900/10" placeholder="At least 10 characters" />
            </div>
            <button type="submit" className="w-full rounded-lg bg-[#0B1120] py-3 text-[14px] font-semibold text-white transition-transform hover:scale-[1.01] active:scale-[0.99]">
              Create account <ArrowRight size={14} className="ml-1 inline" />
            </button>
          </form>
        </>
      )}
      <p className="mt-5 text-center text-[13px] text-slate-500">
        Already have an account? <button onClick={() => onNavigate("login")} className="font-semibold text-[#FF5A36]">Log in</button>
      </p>
    </AuthShell>
  );
}

/* ============================================================================
   APP SHELL — shared sidebar/topbar chrome for brand, creator, admin
   ============================================================================ */

type Role = "brand" | "creator" | "admin";

interface NavItem { label: string; icon: LucideIcon; view: View; badge?: number }

function getNavItems(role: Role): NavItem[] {
  if (role === "brand") {
    return [
      { label: "Dashboard", icon: LayoutDashboard, view: "brand-dashboard" },
      { label: "Campaigns", icon: Megaphone, view: "brand-campaigns" },
      { label: "Discover", icon: Search, view: "brand-discover" },
      { label: "Messages", icon: MessageSquare, view: "messages", badge: 3 },
      { label: "Settings", icon: Settings, view: "settings" },
    ];
  }
  if (role === "creator") {
    return [
      { label: "Dashboard", icon: LayoutDashboard, view: "creator-dashboard" },
      { label: "Discover", icon: Search, view: "creator-discover" },
      { label: "My profile", icon: UserCheck, view: "creator-profile" },
      { label: "Messages", icon: MessageSquare, view: "messages", badge: 1 },
      { label: "Settings", icon: Settings, view: "settings" },
    ];
  }
  return [
    { label: "Overview", icon: LayoutDashboard, view: "admin-dashboard" },
    { label: "Users", icon: Users, view: "admin-users" },
    { label: "Campaigns", icon: Megaphone, view: "admin-campaigns" },
    { label: "Settings", icon: Settings, view: "settings" },
  ];
}

function AppShell({
  role, current, onNavigate, onLogout, children, notifOpen, setNotifOpen,
}: {
  role: Role; current: View; onNavigate: (v: View) => void; onLogout: () => void;
  children: React.ReactNode; notifOpen: boolean; setNotifOpen: (v: boolean) => void;
}) {
  const [mobileNav, setMobileNav] = useState(false);
  const items = getNavItems(role);
  const unreadCount = NOTIFICATIONS.filter((n) => n.unread).length;
  const identity =
    role === "brand" ? { name: "Acme Wellness Co.", sub: "Growth plan", initials: "AC", color: "#534AB7" } :
    role === "creator" ? { name: "Sofia Martinez", sub: "Creator", initials: "SM", color: "#534AB7" } :
    { name: "Platform admin", sub: "Admin", initials: "AD", color: "#1E293B" };

  return (
    <div className="flex h-screen bg-[#F7F7F4] text-slate-800">
      {/* Sidebar */}
      <aside className={classNames("z-30 flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white transition-transform", "fixed inset-y-0 left-0 lg:static lg:translate-x-0", mobileNav ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex items-center gap-2 px-5 py-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1120]">
            <Sparkles size={16} className="text-[#FF5A36]" />
          </div>
          <span className="font-display text-[16px] font-bold tracking-tight text-slate-900">BrandLink<span className="text-[#FF5A36]">AI</span></span>
          <button onClick={() => setMobileNav(false)} className="ml-auto lg:hidden"><X size={18} /></button>
        </div>
        <div className="mx-4 mb-3 flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5">
          <Avatar initials={identity.initials} color={identity.color} size={32} />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-slate-800">{identity.name}</p>
            <p className="text-[11px] text-slate-500">{identity.sub}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 px-3">
          {items.map((item) => {
            const Icon = item.icon;
            const active = current === item.view;
            return (
              <button
                key={item.view}
                onClick={() => { onNavigate(item.view); setMobileNav(false); }}
                className={classNames(
                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[14px] font-medium transition-colors",
                  active ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
                )}
              >
                <Icon size={17} />
                {item.label}
                {item.badge ? (
                  <span className={classNames("ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-bold", active ? "bg-white/20 text-white" : "bg-orange-100 text-[#D85A30]")}>{item.badge}</span>
                ) : null}
              </button>
            );
          })}
        </nav>
        <div className="border-t border-slate-100 p-3">
          <button onClick={onLogout} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[14px] font-medium text-slate-500 hover:bg-slate-50">
            <LogOut size={17} /> Log out
          </button>
        </div>
      </aside>

      {mobileNav && <div className="fixed inset-0 z-20 bg-slate-900/40 lg:hidden" onClick={() => setMobileNav(false)} />}

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3.5">
          <button onClick={() => setMobileNav(true)} className="rounded-lg p-1.5 hover:bg-slate-100 lg:hidden"><Menu size={19} /></button>
          <div className="hidden items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[13px] text-slate-400 lg:flex lg:w-72">
            <Search size={15} /> Search...
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button onClick={() => setNotifOpen(!notifOpen)} className="relative rounded-full p-2 hover:bg-slate-100" aria-label="Notifications">
                <Bell size={18} className="text-slate-600" />
                {unreadCount > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#FF5A36]" />}
              </button>
              {notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)} />}
            </div>
            <Avatar initials={identity.initials} color={identity.color} size={32} />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

function NotificationPanel({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState(NOTIFICATIONS);
  const iconMap: Record<string, { icon: LucideIcon; color: string }> = {
    match: { icon: Zap, color: "text-[#FF5A36]" },
    application: { icon: UserCheck, color: "text-blue-500" },
    payment: { icon: DollarSign, color: "text-emerald-500" },
    deliverable: { icon: FileText, color: "text-purple-500" },
    system: { icon: Bell, color: "text-slate-400" },
  };
  return (
    <div className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-slate-200 bg-white shadow-xl" onMouseLeave={onClose}>
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <p className="text-[13px] font-semibold text-slate-800">Notifications</p>
        <button onClick={() => setItems(items.map((i) => ({ ...i, unread: false })))} className="text-[12px] font-medium text-[#FF5A36]">Mark all read</button>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {items.map((n) => {
          const meta = iconMap[n.type];
          const Icon = meta.icon;
          return (
            <button
              key={n.id}
              onClick={() => setItems(items.map((i) => (i.id === n.id ? { ...i, unread: false } : i)))}
              className={classNames("flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50", n.unread && "bg-orange-50/40")}
            >
              <Icon size={15} className={classNames("mt-0.5 shrink-0", meta.color)} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-slate-800">{n.title}</p>
                <p className="mt-0.5 text-[12px] text-slate-500">{n.body}</p>
                <p className="mt-1 text-[11px] text-slate-400">{n.time}</p>
              </div>
              {n.unread && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF5A36]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   BRAND DASHBOARD
   ============================================================================ */

function StatCard({ label, value, sub, subTone = "neutral" }: { label: string; value: string; sub?: string; subTone?: "neutral" | "good" | "warn" }) {
  const toneClass = subTone === "good" ? "text-emerald-600" : subTone === "warn" ? "text-amber-600" : "text-slate-400";
  return (
    <div className="rounded-xl bg-white p-4 ring-1 ring-slate-100">
      <p className="text-[12px] font-medium text-slate-500">{label}</p>
      <p className="mt-1.5 font-display text-[22px] font-bold text-slate-900">{value}</p>
      {sub && <p className={classNames("mt-1 text-[11px] font-medium", toneClass)}>{sub}</p>}
    </div>
  );
}

function BrandDashboard({ onNavigate, openCampaign }: { onNavigate: (v: View) => void; openCampaign: (id: string) => void }) {
  const activeCampaigns = CAMPAIGNS.filter((c) => c.status !== "draft" && c.status !== "cancelled");
  const pendingApplicants = CAMPAIGNS.flatMap((c) => c.applicants.filter((a) => a.status === "pending").map((a) => ({ ...a, campaign: c })));

  const [acted, setActed] = useState<Record<string, "accepted" | "declined">>({});

  return (
    <div className="px-6 py-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-[20px] font-bold text-slate-900">Dashboard</h1>
        <button onClick={() => onNavigate("brand-campaigns")} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1120] px-4 py-2.5 text-[13px] font-semibold text-white hover:scale-[1.02] active:scale-[0.98]">
          <Plus size={15} /> New campaign
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Active campaigns" value={String(activeCampaigns.length)} sub="+1 this week" subTone="good" />
        <StatCard label="Creators matched" value="23" sub="↑ 8 new" subTone="good" />
        <StatCard label="Spent this month" value="$14.2K" sub="of $30K budget" />
        <StatCard label="Pending review" value={String(pendingApplicants.length)} sub="Action needed" subTone="warn" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[14px] font-semibold text-slate-800">Active campaigns</p>
            <button onClick={() => onNavigate("brand-campaigns")} className="text-[12px] font-medium text-[#FF5A36]">View all</button>
          </div>
          <div className="divide-y divide-slate-100">
            {CAMPAIGNS.map((c) => (
              <button key={c.id} onClick={() => openCampaign(c.id)} className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:bg-slate-50/80">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-slate-800">{c.title}</p>
                  <p className="text-[12px] text-slate-500">{c.creatorsCount} creators · ends {c.endDate}</p>
                </div>
                <StatusPill status={c.status} />
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[14px] font-semibold text-slate-800">New applicants</p>
            <button className="text-[12px] font-medium text-[#FF5A36]">Review all</button>
          </div>
          <div className="divide-y divide-slate-100">
            {pendingApplicants.slice(0, 4).map((a) => {
              const creator = CREATORS.find((c) => c.id === a.creatorId)!;
              const state = acted[creator.id];
              return (
                <div key={creator.id + a.campaign.id} className="flex items-center gap-3 py-2.5">
                  <Avatar initials={creator.initials} color={creator.avatarColor} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-slate-800">{creator.name}</p>
                    <p className="truncate text-[12px] text-slate-500">{creator.niches[0]} · {formatCompact(creator.platforms[0].followers)} · {formatCurrency(creator.minRate)}/post</p>
                  </div>
                  <div className="text-right">
                    <MatchBadge score={creator.matchScore} />
                    <div className="mt-1.5 flex gap-1.5">
                      {state ? (
                        <span className="text-[11px] font-medium text-slate-400">{state === "accepted" ? "Accepted" : "Declined"}</span>
                      ) : (
                        <>
                          <button onClick={() => setActed({ ...acted, [creator.id]: "accepted" })} className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100">Accept</button>
                          <button onClick={() => setActed({ ...acted, [creator.id]: "declined" })} className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-50">Pass</button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
          <p className="mb-4 text-[14px] font-semibold text-slate-800">Budget overview</p>
          <div className="space-y-3.5">
            {CAMPAIGNS.filter((c) => c.spent > 0).map((c) => (
              <div key={c.id}>
                <div className="mb-1 flex justify-between text-[12px]"><span className="text-slate-600">{c.title}</span><span className="font-medium text-slate-700">{formatCurrency(c.spent)} / {formatCurrency(c.budget)}</span></div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-[#534AB7]" style={{ width: `${Math.min(100, (c.spent / c.budget) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
          <p className="mb-4 text-[14px] font-semibold text-slate-800">Estimated reach this month</p>
          <div className="flex h-24 items-end gap-1.5">
            {[40, 55, 48, 62, 58, 70, 66, 80, 74, 90, 85, 96].map((h, i) => (
              <div key={i} className="flex-1 rounded-t bg-[#FF5A36]/80" style={{ height: `${h}%` }} />
            ))}
          </div>
          <div className="mt-4 flex gap-6">
            <div><p className="font-display text-[18px] font-bold text-slate-900">2.4M</p><p className="text-[11px] text-slate-500">Est. impressions</p></div>
            <div><p className="font-display text-[18px] font-bold text-slate-900">4.2%</p><p className="text-[11px] text-slate-500">Avg engagement</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   CAMPAIGN MANAGEMENT (list, detail, create wizard)
   ============================================================================ */

function CampaignsListPage({ onOpen, onCreate }: { onOpen: (id: string) => void; onCreate: () => void }) {
  const [filter, setFilter] = useState<string>("all");
  const filtered = filter === "all" ? CAMPAIGNS : CAMPAIGNS.filter((c) => c.status === filter);
  return (
    <div className="px-6 py-6">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="font-display text-[20px] font-bold text-slate-900">Campaigns</h1>
        <button onClick={onCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1120] px-4 py-2.5 text-[13px] font-semibold text-white hover:scale-[1.02] active:scale-[0.98]">
          <Plus size={15} /> New campaign
        </button>
      </div>
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {["all", "draft", "active", "matching", "in_progress", "completed"].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={classNames("shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold capitalize", filter === s ? "bg-slate-900 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50")}
          >
            {s.replace("_", " ")}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Megaphone} title="No campaigns here" body="Try a different filter, or create a new campaign to get started." action={<button onClick={onCreate} className="rounded-lg bg-slate-900 px-4 py-2 text-[13px] font-semibold text-white">New campaign</button>} />
      ) : (
        <div className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-100">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
                <th className="px-4 py-3 font-medium">Campaign</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Creators</th>
                <th className="px-4 py-3 font-medium">Budget</th>
                <th className="px-4 py-3 font-medium">Platforms</th>
                <th className="px-4 py-3 font-medium">Ends</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id} onClick={() => onOpen(c.id)} className="cursor-pointer hover:bg-slate-50">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800">{c.title}</p>
                    <p className="text-[12px] text-slate-500">{c.goal}</p>
                  </td>
                  <td className="px-4 py-3.5"><StatusPill status={c.status} /></td>
                  <td className="px-4 py-3.5 text-slate-600">{c.creatorsCount}</td>
                  <td className="px-4 py-3.5">
                    <span className="text-slate-700">{formatCurrency(c.spent)}</span>
                    <span className="text-slate-400"> / {formatCurrency(c.budget)}</span>
                  </td>
                  <td className="px-4 py-3.5"><div className="flex gap-1.5">{c.platforms.map((p) => <PlatformIcon key={p} platform={p} />)}</div></td>
                  <td className="px-4 py-3.5 text-slate-500">{c.endDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CampaignDetailPage({ campaignId, onBack }: { campaignId: string; onBack: () => void }) {
  const campaign = CAMPAIGNS.find((c) => c.id === campaignId)!;
  const [tab, setTab] = useState<"applicants" | "deliverables" | "analytics">("applicants");
  const [appStates, setAppStates] = useState<Record<string, string>>(
    Object.fromEntries(campaign.applicants.map((a) => [a.creatorId, a.status]))
  );

  return (
    <div className="px-6 py-6">
      <button onClick={onBack} className="mb-4 flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-slate-700">
        <ArrowLeft size={14} /> All campaigns
      </button>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-[20px] font-bold text-slate-900">{campaign.title}</h1>
            <StatusPill status={campaign.status} />
          </div>
          <p className="mt-1 text-[13px] text-slate-500">{campaign.goal} · ends {campaign.endDate}</p>
        </div>
        <div className="flex gap-2">
          <button className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-50">Edit brief</button>
          <button className="rounded-lg bg-[#0B1120] px-3.5 py-2 text-[13px] font-semibold text-white">Invite creators</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Budget spent" value={`${formatCurrency(campaign.spent)} / ${formatCurrency(campaign.budget)}`} />
        <StatCard label="Creators" value={String(campaign.creatorsCount)} />
        <StatCard label="Applicants" value={String(campaign.applicants.length)} />
        <StatCard label="Est. reach" value="640K" sub="↑ 12% vs last week" subTone="good" />
      </div>

      <div className="mt-6 flex gap-1 border-b border-slate-200">
        {(["applicants", "deliverables", "analytics"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={classNames("px-4 py-2.5 text-[13px] font-semibold capitalize", tab === t ? "border-b-2 border-slate-900 text-slate-900" : "text-slate-400")}>
            {t}
          </button>
        ))}
      </div>

      {tab === "applicants" && (
        <div className="mt-4 space-y-2.5">
          {campaign.applicants.length === 0 ? (
            <EmptyState icon={Users} title="No applicants yet" body="Once you publish or invite creators, applications will appear here." />
          ) : campaign.applicants.map((a) => {
            const creator = CREATORS.find((c) => c.id === a.creatorId)!;
            const status = appStates[creator.id];
            return (
              <div key={creator.id} className="flex items-center gap-3 rounded-xl bg-white p-3.5 ring-1 ring-slate-100">
                <Avatar initials={creator.initials} color={creator.avatarColor} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-slate-800">{creator.name}</p>
                  <p className="text-[12px] text-slate-500">{creator.niches.join(" · ")} · {formatCurrency(creator.minRate)}/post</p>
                </div>
                <MatchGauge score={creator.matchScore} size={44} />
                <StatusPill status={status} />
                <div className="flex gap-1.5">
                  {status === "pending" && (
                    <>
                      <button onClick={() => setAppStates({ ...appStates, [creator.id]: "accepted" })} className="rounded-lg bg-emerald-50 p-2 text-emerald-600 hover:bg-emerald-100" aria-label="Accept"><Check size={15} /></button>
                      <button onClick={() => setAppStates({ ...appStates, [creator.id]: "declined" })} className="rounded-lg bg-rose-50 p-2 text-rose-500 hover:bg-rose-100" aria-label="Decline"><X size={15} /></button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "deliverables" && (
        <div className="mt-4 space-y-2.5">
          {[
            { title: "Instagram reel — Acme Wellness", due: "Jul 22", status: "Due soon", tone: "bg-amber-50 text-amber-700" },
            { title: "TikTok video — Acme Wellness", due: "Aug 1", status: "On track", tone: "bg-emerald-50 text-emerald-700" },
            { title: "Story series — Acme Wellness", due: "Aug 10", status: "Upcoming", tone: "bg-slate-100 text-slate-500" },
          ].map((d) => (
            <div key={d.title} className="flex items-center gap-3 rounded-xl bg-white p-3.5 ring-1 ring-slate-100">
              <FileText size={18} className="text-slate-400" />
              <div className="flex-1">
                <p className="text-[13px] font-medium text-slate-800">{d.title}</p>
                <p className="text-[12px] text-slate-500">Due {d.due}</p>
              </div>
              <span className={classNames("rounded-full px-2.5 py-1 text-[11px] font-semibold", d.tone)}>{d.status}</span>
            </div>
          ))}
        </div>
      )}

      {tab === "analytics" && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
            <p className="mb-3 text-[13px] font-semibold text-slate-700">Reach over time</p>
            <div className="flex h-28 items-end gap-1.5">
              {[30, 42, 38, 55, 60, 58, 72, 68, 80, 90].map((h, i) => <div key={i} className="flex-1 rounded-t bg-[#534AB7]/70" style={{ height: `${h}%` }} />)}
            </div>
          </div>
          <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
            <p className="mb-3 text-[13px] font-semibold text-slate-700">Engagement by creator</p>
            <div className="space-y-2.5">
              {campaign.applicants.map((a) => {
                const creator = CREATORS.find((c) => c.id === a.creatorId)!;
                return (
                  <div key={creator.id} className="flex items-center gap-2 text-[12px]">
                    <span className="w-24 truncate text-slate-600">{creator.name}</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-[#FF5A36]" style={{ width: `${creator.platforms[0].engagement * 10}%` }} />
                    </div>
                    <span className="font-mono text-slate-500">{creator.platforms[0].engagement}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CreateCampaignWizard({ onClose, onPublished }: { onClose: () => void; onPublished: () => void }) {
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("");
  const [goal, setGoal] = useState("Brand awareness");
  const [brief, setBrief] = useState("");
  const [niches, setNiches] = useState<string[]>(["Wellness"]);
  const [platforms, setPlatforms] = useState<Platform[]>(["instagram"]);
  const [budget, setBudget] = useState(10000);
  const [minFollowers, setMinFollowers] = useState(50000);
  const [maxFollowers, setMaxFollowers] = useState(300000);

  const estimatedMatches = useMemo(() => {
    return CREATORS.filter((c) =>
      c.niches.some((n) => niches.includes(n)) &&
      c.platforms.some((p) => platforms.includes(p.platform))
    ).length * 38 + 12;
  }, [niches, platforms]);

  function toggleNiche(n: string) { setNiches((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n])); }
  function togglePlatform(p: Platform) { setPlatforms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p])); }

  return (
    <Modal open onClose={onClose} title="New campaign" width="max-w-3xl">
      <div className="mb-5 flex gap-1.5">
        {["Brief", "Audience", "Budget"].map((label, i) => (
          <div key={label} className={classNames("flex-1 rounded-lg px-3 py-2 text-center text-[12px] font-semibold", i + 1 < step ? "bg-emerald-50 text-emerald-700" : i + 1 === step ? "bg-orange-50 text-[#D85A30]" : "bg-slate-50 text-slate-400")}>
            {label}
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_240px]">
        <div className="space-y-4">
          {step === 1 && (
            <>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Campaign title</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Summer Wellness Push 2026" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-slate-900/10" />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Goal</label>
                <select value={goal} onChange={(e) => setGoal(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-slate-900/10">
                  {["Brand awareness", "Conversions", "User-generated content", "Product launch"].map((g) => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Brief</label>
                <textarea value={brief} onChange={(e) => setBrief(e.target.value)} rows={4} placeholder="Describe the campaign, key messages, and any do's and don'ts..." className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-slate-900/10" />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Required platforms</label>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(PLATFORM_META) as Platform[]).map((p) => (
                    <button key={p} onClick={() => togglePlatform(p)} className={classNames("flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium ring-1", platforms.includes(p) ? "bg-orange-50 text-[#D85A30] ring-orange-200" : "bg-white text-slate-500 ring-slate-200")}>
                      <PlatformIcon platform={p} size={13} /> {PLATFORM_META[p].label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Creator niches</label>
                <div className="flex flex-wrap gap-2">
                  {NICHE_OPTIONS.map((n) => (
                    <button key={n} onClick={() => toggleNiche(n)} className={classNames("rounded-full px-3 py-1.5 text-[12px] font-medium ring-1", niches.includes(n) ? "bg-orange-50 text-[#D85A30] ring-orange-200" : "bg-white text-slate-500 ring-slate-200")}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Min followers</label>
                  <input type="number" value={minFollowers} onChange={(e) => setMinFollowers(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-slate-900/10" />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Max followers</label>
                  <input type="number" value={maxFollowers} onChange={(e) => setMaxFollowers(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-slate-900/10" />
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Total budget</label>
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 focus-within:ring-2 focus-within:ring-slate-900/10">
                  <DollarSign size={15} className="text-slate-400" />
                  <input type="number" value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full text-[14px] outline-none" />
                </div>
              </div>
              <input type="range" min={1000} max={50000} step={500} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full accent-[#FF5A36]" />
              <div className="rounded-lg bg-slate-50 p-3 text-[12px] text-slate-500">
                Estimated creators reachable at this budget: <span className="font-semibold text-slate-700">{Math.max(1, Math.round(budget / 900))}</span>
              </div>
            </>
          )}

          <div className="flex justify-between pt-2">
            <button onClick={() => (step > 1 ? setStep(step - 1) : onClose())} className="rounded-lg border border-slate-200 px-4 py-2.5 text-[13px] font-medium text-slate-600 hover:bg-slate-50">
              {step > 1 ? "Previous" : "Cancel"}
            </button>
            {step < 3 ? (
              <button onClick={() => setStep(step + 1)} className="rounded-lg bg-[#0B1120] px-4 py-2.5 text-[13px] font-semibold text-white">Continue</button>
            ) : (
              <button onClick={onPublished} className="rounded-lg bg-[#FF5A36] px-4 py-2.5 text-[13px] font-semibold text-white">Publish campaign</button>
            )}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-4">
          <p className="mb-3 flex items-center gap-1.5 text-[12px] font-semibold text-slate-600"><Sparkles size={13} className="text-[#FF5A36]" /> AI estimate</p>
          <p className="font-display text-[26px] font-bold text-slate-900">~{estimatedMatches}</p>
          <p className="text-[12px] text-slate-500">creators match your criteria so far</p>
          <div className="mt-4 space-y-2 text-[12px] text-slate-500">
            <div className="flex justify-between"><span>Platforms</span><span className="font-medium text-slate-700">{platforms.length || "—"}</span></div>
            <div className="flex justify-between"><span>Niches</span><span className="font-medium text-slate-700">{niches.length || "—"}</span></div>
            <div className="flex justify-between"><span>Budget/creator</span><span className="font-medium text-slate-700">~{formatCurrency(Math.round(budget / Math.max(1, Math.round(budget / 900))))}</span></div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* ============================================================================
   DISCOVER (brand-facing creator search)
   ============================================================================ */

function DiscoverPage({ onOpenCreator }: { onOpenCreator: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const [niche, setNiche] = useState<string | null>(null);
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [sort, setSort] = useState<"match" | "followers" | "rate">("match");
  const [minScore, setMinScore] = useState(0);

  const results = useMemo(() => {
    let list = CREATORS.filter((c) => {
      if (query && !c.name.toLowerCase().includes(query.toLowerCase()) && !c.niches.some((n) => n.toLowerCase().includes(query.toLowerCase()))) return false;
      if (niche && !c.niches.includes(niche)) return false;
      if (platform && !c.platforms.some((p) => p.platform === platform)) return false;
      if (c.matchScore < minScore) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sort === "match") return b.matchScore - a.matchScore;
      if (sort === "followers") return b.platforms[0].followers - a.platforms[0].followers;
      return a.minRate - b.minRate;
    });
    return list;
  }, [query, niche, platform, sort, minScore]);

  return (
    <div className="px-6 py-6">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="font-display text-[20px] font-bold text-slate-900">Discover creators</h1>
        <span className="text-[13px] text-slate-500">{results.length} of {CREATORS.length} creators</span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-5">
          <div>
            <p className="mb-2 text-[12px] font-semibold text-slate-600">Niche</p>
            <div className="space-y-1">
              <button onClick={() => setNiche(null)} className={classNames("block w-full rounded-lg px-2.5 py-1.5 text-left text-[12px]", !niche ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")}>All niches</button>
              {["Wellness", "Fitness", "Beauty", "Food", "Tech", "Nutrition"].map((n) => (
                <button key={n} onClick={() => setNiche(n)} className={classNames("block w-full rounded-lg px-2.5 py-1.5 text-left text-[12px]", niche === n ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")}>{n}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-[12px] font-semibold text-slate-600">Platform</p>
            <div className="space-y-1">
              <button onClick={() => setPlatform(null)} className={classNames("block w-full rounded-lg px-2.5 py-1.5 text-left text-[12px]", !platform ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")}>All platforms</button>
              {(Object.keys(PLATFORM_META) as Platform[]).map((p) => (
                <button key={p} onClick={() => setPlatform(p)} className={classNames("flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px]", platform === p ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")}>
                  <PlatformIcon platform={p} size={13} /> {PLATFORM_META[p].label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-[12px] font-semibold text-slate-600">Minimum match score</p>
            <input type="range" min={0} max={95} step={5} value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} className="w-full accent-[#FF5A36]" />
            <p className="mt-1 text-[12px] text-slate-500">{minScore}+ match score</p>
          </div>
          <button onClick={() => { setNiche(null); setPlatform(null); setMinScore(0); setQuery(""); }} className="w-full rounded-lg border border-slate-200 py-2 text-[12px] font-medium text-slate-500 hover:bg-slate-50">
            Reset filters
          </button>
        </aside>

        <div>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 min-w-[200px]">
              <Search size={15} className="text-slate-400" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search creators..." className="w-full text-[13px] outline-none" />
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-600">
              <option value="match">Sort: AI match</option>
              <option value="followers">Sort: Followers</option>
              <option value="rate">Sort: Rate (low to high)</option>
            </select>
          </div>

          {results.length === 0 ? (
            <EmptyState icon={Search} title="No creators match these filters" body="Try widening your niche, platform, or score range." />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {results.map((c) => (
                <button key={c.id} onClick={() => onOpenCreator(c.id)} className="flex flex-col rounded-xl bg-white p-4 text-left ring-1 ring-slate-100 transition-shadow hover:shadow-md">
                  <div className="mb-3 flex items-start justify-between">
                    <Avatar initials={c.initials} color={c.avatarColor} size={40} />
                    <MatchBadge score={c.matchScore} />
                  </div>
                  <p className="text-[14px] font-semibold text-slate-800">{c.name}</p>
                  <p className="text-[12px] text-slate-500">{c.niches.join(" · ")} · {c.location}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-slate-50 px-2.5 py-1.5"><p className="font-mono text-[13px] font-semibold text-slate-800">{formatCompact(c.platforms[0].followers)}</p><p className="text-[10px] text-slate-500">Followers</p></div>
                    <div className="rounded-lg bg-slate-50 px-2.5 py-1.5"><p className="font-mono text-[13px] font-semibold text-slate-800">{c.platforms[0].engagement}%</p><p className="text-[10px] text-slate-500">Engagement</p></div>
                  </div>
                  <div className="mt-3 flex gap-1.5">{c.platforms.map((p) => <PlatformIcon key={p.platform} platform={p.platform} size={13} />)}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   CREATOR PROFILE (detail view used from Discover, campaign apps, etc.)
   ============================================================================ */

function CreatorProfilePage({ creatorId, onBack, onInvite }: { creatorId: string; onBack: () => void; onInvite: () => void }) {
  const creator = CREATORS.find((c) => c.id === creatorId)!;
  return (
    <div className="px-6 py-6">
      <button onClick={onBack} className="mb-4 flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-slate-700">
        <ArrowLeft size={14} /> Back
      </button>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="flex items-start gap-4 rounded-xl bg-white p-5 ring-1 ring-slate-100">
            <Avatar initials={creator.initials} color={creator.avatarColor} size={64} />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-[19px] font-bold text-slate-900">{creator.name}</h1>
                {creator.verified && <ShieldCheck size={16} className="text-emerald-500" />}
              </div>
              <p className="text-[13px] text-slate-500">{creator.handle} · <MapPin size={11} className="inline -mt-0.5" /> {creator.location}</p>
              <div className="mt-2 flex gap-1.5">{creator.niches.map((n) => <span key={n} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">{n}</span>)}</div>
              <p className="mt-3 text-[13px] leading-relaxed text-slate-600">{creator.bio}</p>
            </div>
            <button onClick={onInvite} className="rounded-lg bg-[#0B1120] px-4 py-2.5 text-[13px] font-semibold text-white shrink-0">Invite to campaign</button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {creator.platforms.map((p) => (
              <div key={p.platform} className="flex items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-slate-100">
                <PlatformIcon platform={p.platform} size={22} />
                <div className="flex-1">
                  <p className="text-[13px] font-semibold text-slate-800">{PLATFORM_META[p.platform].label}</p>
                  <p className="text-[12px] text-slate-500">{formatCompact(p.followers)} followers · {p.engagement}% engagement</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl bg-white p-5 ring-1 ring-slate-100">
            <p className="mb-3 text-[14px] font-semibold text-slate-800">Recent portfolio</p>
            <div className="grid grid-cols-3 gap-2.5">
              {creator.portfolio.map((p) => (
                <div key={p} className="flex aspect-square flex-col items-center justify-center rounded-lg bg-slate-50 p-2 text-center">
                  <Video size={18} className="mb-1.5 text-slate-300" />
                  <p className="text-[10px] leading-tight text-slate-500">{p}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl bg-white p-5 text-center ring-1 ring-slate-100">
            <MatchGauge score={creator.matchScore} size={80} />
            <p className="mt-2 text-[13px] font-semibold text-slate-800">Match for Summer Wellness Push</p>
            <p className="text-[11px] text-slate-500">Computed against your most recent active campaign</p>
          </div>

          <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
            <p className="mb-3 text-[13px] font-semibold text-slate-700">Score breakdown</p>
            <div className="space-y-2.5">
              {creator.scoreBreakdown.map((d) => (
                <div key={d.label}>
                  <div className="mb-0.5 flex justify-between text-[12px]"><span className="text-slate-600">{d.label}</span><span className="font-mono font-medium text-slate-700">{d.value}</span></div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-[#FF5A36]" style={{ width: `${d.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
            <div className="flex justify-between text-[13px]"><span className="text-slate-500">Min rate</span><span className="font-semibold text-slate-800">{formatCurrency(creator.minRate)}/post</span></div>
            <div className="mt-2 flex justify-between text-[13px]"><span className="text-slate-500">Completed campaigns</span><span className="font-semibold text-slate-800">{creator.completedCampaigns}</span></div>
            <div className="mt-2 flex justify-between text-[13px]"><span className="text-slate-500">Brand rating</span><span className="flex items-center gap-1 font-semibold text-slate-800"><Star size={12} className="fill-amber-400 text-amber-400" /> {creator.rating}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   CREATOR DASHBOARD + CREATOR-SIDE DISCOVER + OWN PROFILE
   ============================================================================ */

function CreatorDashboard({ onNavigate }: { onNavigate: (v: View) => void }) {
  const me = CREATORS[0];
  const matches = CREATORS.filter((c) => c.id !== me.id).slice(0, 2);
  return (
    <div className="px-6 py-6">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="font-display text-[20px] font-bold text-slate-900">Dashboard</h1>
        <div className="flex items-center gap-2 text-[13px] text-slate-500">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> Available for work
        </div>
      </div>

      <div className="mb-5 flex items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-slate-100">
        <div className="flex-1">
          <p className="mb-1.5 text-[13px] font-semibold text-slate-800">Profile 72% complete</p>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-[72%] rounded-full bg-[#534AB7]" /></div>
        </div>
        <button onClick={() => onNavigate("creator-profile")} className="shrink-0 text-[13px] font-semibold text-[#FF5A36]">Add portfolio →</button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="New matches" value="5" />
        <StatCard label="Earned this month" value="$3,200" />
        <StatCard label="Active campaigns" value="2" />
      </div>

      <div className="mt-5">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[14px] font-semibold text-slate-800">New AI matches</p>
          <button onClick={() => onNavigate("creator-discover")} className="text-[12px] font-medium text-[#FF5A36]">See all</button>
        </div>
        <div className="space-y-2.5">
          {matches.map((c) => (
            <div key={c.id} className="flex items-center gap-3 rounded-xl bg-white p-3.5 ring-1 ring-slate-100">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-[11px] font-bold text-slate-500">{c.initials.slice(0, 2)}</div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-[13px] font-semibold text-slate-800">Acme Wellness Co.</p>
                  <MatchBadge score={c.matchScore} />
                </div>
                <p className="text-[12px] text-slate-500">Summer Wellness Push · {formatCurrency(c.minRate)}–{formatCurrency(c.minRate + 400)}/post · 3 deliverables</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <p className="mb-3 text-[14px] font-semibold text-slate-800">Upcoming deliverables</p>
        <div className="space-y-2.5">
          {[
            { name: "Instagram reel — Acme Wellness", due: "Jul 22", tone: "bg-amber-50 text-amber-700", label: "Due soon" },
            { name: "TikTok video — Acme Wellness", due: "Aug 1", tone: "bg-emerald-50 text-emerald-700", label: "On track" },
          ].map((d) => (
            <div key={d.name} className="flex items-center gap-3 rounded-xl bg-white p-3.5 ring-1 ring-slate-100">
              <Clock size={16} className="text-slate-400" />
              <div className="flex-1"><p className="text-[13px] font-medium text-slate-800">{d.name}</p><p className="text-[12px] text-slate-500">Due {d.due}</p></div>
              <span className={classNames("rounded-full px-2.5 py-1 text-[11px] font-semibold", d.tone)}>{d.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CreatorOwnProfilePage() {
  const me = CREATORS[0];
  const [bio, setBio] = useState(me.bio);
  const [rate, setRate] = useState(me.minRate);
  const [saved, setSaved] = useState(false);

  return (
    <div className="px-6 py-6">
      <h1 className="mb-5 font-display text-[20px] font-bold text-slate-900">My profile</h1>
      <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
            <div className="mb-4 flex items-center gap-3">
              <Avatar initials={me.initials} color={me.avatarColor} size={56} />
              <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-[12px] font-medium text-slate-600 hover:bg-slate-50"><Upload size={12} className="mr-1 inline" />Change photo</button>
            </div>
            <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Display name</label>
            <input defaultValue={me.name} className="mb-4 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-slate-900/10" />
            <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Bio</label>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-slate-900/10" />
          </div>

          <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
            <p className="mb-3 text-[14px] font-semibold text-slate-800">Connected platforms</p>
            <div className="space-y-2.5">
              {me.platforms.map((p) => (
                <div key={p.platform} className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                  <PlatformIcon platform={p.platform} size={18} />
                  <div className="flex-1 text-[13px]"><span className="font-medium text-slate-800">{PLATFORM_META[p.platform].label}</span><span className="text-slate-500"> · {formatCompact(p.followers)} followers</span></div>
                  <span className="text-[11px] font-medium text-emerald-600">Connected</span>
                </div>
              ))}
              <button className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 py-2.5 text-[12px] font-medium text-slate-500 hover:bg-slate-50">
                <Plus size={13} /> Connect another platform
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
            <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Minimum rate per post (USD)</label>
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 focus-within:ring-2 focus-within:ring-slate-900/10">
              <DollarSign size={15} className="text-slate-400" />
              <input type="number" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full text-[14px] outline-none" />
            </div>
          </div>

          <button onClick={() => setSaved(true)} className="rounded-lg bg-[#0B1120] px-5 py-2.5 text-[13px] font-semibold text-white">Save changes</button>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl bg-white p-5 text-center ring-1 ring-slate-100">
            <p className="mb-3 text-[13px] font-semibold text-slate-700">Profile strength</p>
            <MatchGauge score={72} size={72} />
            <p className="mt-2 text-[12px] text-slate-500">Add 3 more portfolio items to reach 90+</p>
          </div>
          <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
            <div className="flex justify-between text-[13px]"><span className="text-slate-500">Completed campaigns</span><span className="font-semibold text-slate-800">{me.completedCampaigns}</span></div>
            <div className="mt-2 flex justify-between text-[13px]"><span className="text-slate-500">Brand rating</span><span className="flex items-center gap-1 font-semibold text-slate-800"><Star size={12} className="fill-amber-400 text-amber-400" /> {me.rating}</span></div>
          </div>
        </div>
      </div>
      {saved && <Toast message="Profile changes saved" onDismiss={() => setSaved(false)} />}
    </div>
  );
}

/* ============================================================================
   MESSAGING
   ============================================================================ */

function MessagesPage() {
  const [activeThread, setActiveThread] = useState(THREADS[0].id);
  const [draft, setDraft] = useState("");
  const [extraMessages, setExtraMessages] = useState<Message[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const thread = THREADS.find((t) => t.id === activeThread)!;
  const allMessages = [...thread.messages, ...extraMessages.filter((m) => m.threadId === activeThread)];

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [allMessages.length, activeThread]);

  function send() {
    if (!draft.trim()) return;
    setExtraMessages((prev) => [...prev, { id: `local_${Date.now()}`, threadId: activeThread, from: "me", body: draft.trim(), time: "Just now" }]);
    setDraft("");
  }

  return (
    <div className="flex h-full">
      <div className="w-72 shrink-0 overflow-y-auto border-r border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-4 py-3.5"><p className="text-[14px] font-semibold text-slate-800">Messages</p></div>
        {THREADS.map((t) => (
          <button key={t.id} onClick={() => setActiveThread(t.id)} className={classNames("flex w-full items-start gap-2.5 border-b border-slate-50 px-4 py-3 text-left hover:bg-slate-50", activeThread === t.id && "bg-orange-50/50")}>
            <Avatar initials={t.initials} color={t.color} size={36} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <p className="truncate text-[13px] font-semibold text-slate-800">{t.name}</p>
                <span className="shrink-0 text-[11px] text-slate-400">{t.time}</span>
              </div>
              <p className="truncate text-[12px] text-slate-500">{t.lastMessage}</p>
              <p className="mt-0.5 truncate text-[10px] text-slate-400">{t.campaign}</p>
            </div>
            {t.unread > 0 && <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#FF5A36] text-[10px] font-bold text-white">{t.unread}</span>}
          </button>
        ))}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-5 py-3.5">
          <Avatar initials={thread.initials} color={thread.color} size={36} />
          <div><p className="text-[13px] font-semibold text-slate-800">{thread.name}</p><p className="text-[11px] text-slate-500">{thread.campaign}</p></div>
        </div>
        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {allMessages.map((m) => (
            <div key={m.id} className={classNames("flex", m.from === "me" ? "justify-end" : "justify-start")}>
              <div className={classNames("max-w-md rounded-2xl px-4 py-2.5 text-[13px]", m.from === "me" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-800")}>
                {m.body}
                <p className={classNames("mt-1 text-[10px]", m.from === "me" ? "text-slate-400" : "text-slate-400")}>{m.time}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 border-t border-slate-200 bg-white px-4 py-3">
          <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Attach file"><Paperclip size={17} /></button>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Write a message..."
            className="flex-1 rounded-full bg-slate-100 px-4 py-2.5 text-[13px] outline-none"
          />
          <button onClick={send} className="rounded-full bg-[#0B1120] p-2.5 text-white hover:scale-105 active:scale-95" aria-label="Send"><Send size={15} /></button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   ADMIN DASHBOARD
   ============================================================================ */

function AdminDashboard() {
  return (
    <div className="px-6 py-6">
      <h1 className="mb-5 font-display text-[20px] font-bold text-slate-900">Platform overview</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total users" value="12,847" sub="+312 this week" subTone="good" />
        <StatCard label="Active campaigns" value="1,204" sub="+48 this week" subTone="good" />
        <StatCard label="GTV this month" value="$842K" sub="↑ 18% MoM" subTone="good" />
        <StatCard label="Open disputes" value="3" sub="Needs review" subTone="warn" />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
          <p className="mb-3 text-[14px] font-semibold text-slate-800">Signups by role (last 7 days)</p>
          <div className="flex h-32 items-end gap-2">
            {[12, 18, 14, 22, 19, 28, 24].map((h, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex w-full flex-1 flex-col justify-end gap-0.5">
                  <div className="rounded-t bg-[#534AB7]" style={{ height: `${h * 2.4}px` }} />
                  <div className="rounded-b bg-[#FF5A36]/70" style={{ height: `${h * 1.6}px` }} />
                </div>
                <span className="text-[10px] text-slate-400">{["M", "T", "W", "T", "F", "S", "S"][i]}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-4 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#534AB7]" /> Creators</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#FF5A36]/70" /> Brands</span>
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
          <p className="mb-3 text-[14px] font-semibold text-slate-800">AI match performance</p>
          <div className="space-y-3">
            {[
              { label: "Invitation acceptance rate", value: 68 },
              { label: "Campaign completion rate", value: 91 },
              { label: "Avg. brand satisfaction", value: 94 },
            ].map((m) => (
              <div key={m.label}>
                <div className="mb-1 flex justify-between text-[12px]"><span className="text-slate-600">{m.label}</span><span className="font-mono font-semibold text-slate-700">{m.value}%</span></div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${m.value}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-white p-5 ring-1 ring-slate-100">
        <p className="mb-3 text-[14px] font-semibold text-slate-800">Campaigns pending moderation</p>
        <div className="divide-y divide-slate-100">
          {CAMPAIGNS.filter((c) => c.status === "draft" || c.status === "matching").map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-3 py-2.5">
              <div><p className="text-[13px] font-medium text-slate-800">{c.title}</p><p className="text-[12px] text-slate-500">{c.goal} · {formatCurrency(c.budget)} budget</p></div>
              <div className="flex gap-2">
                <button className="rounded-lg bg-emerald-50 px-3 py-1.5 text-[12px] font-semibold text-emerald-700 hover:bg-emerald-100">Approve</button>
                <button className="rounded-lg bg-rose-50 px-3 py-1.5 text-[12px] font-semibold text-rose-600 hover:bg-rose-100">Reject</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface AdminUserRow { id: string; name: string; email: string; role: "creator" | "brand"; status: "active" | "pending" | "suspended"; joined: string; }
const ADMIN_USERS: AdminUserRow[] = [
  { id: "u1", name: "Sofia Martinez", email: "sofia.creator@example.com", role: "creator", status: "active", joined: "2026-01-12" },
  { id: "u2", name: "Acme Wellness Co.", email: "acme.brand@example.com", role: "brand", status: "active", joined: "2026-01-15" },
  { id: "u3", name: "Jake Liu", email: "jake.liu@example.com", role: "creator", status: "active", joined: "2026-02-02" },
  { id: "u4", name: "Verde Beauty", email: "hello@verdebeauty.example.com", role: "brand", status: "pending", joined: "2026-06-10" },
  { id: "u5", name: "Marcus Kwan", email: "marcus.k@example.com", role: "creator", status: "suspended", joined: "2025-11-22" },
];

function AdminUsersPage() {
  const [users, setUsers] = useState(ADMIN_USERS);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "creator" | "brand">("all");
  const [selected, setSelected] = useState<AdminUserRow | null>(null);

  const filtered = users.filter((u) => {
    if (roleFilter !== "all" && u.role !== roleFilter) return false;
    if (query && !u.name.toLowerCase().includes(query.toLowerCase()) && !u.email.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  function toggleSuspend(id: string) {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: u.status === "suspended" ? "active" : "suspended" } : u)));
    setSelected(null);
  }

  return (
    <div className="px-6 py-6">
      <h1 className="mb-5 font-display text-[20px] font-bold text-slate-900">Users</h1>
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
          <Search size={15} className="text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or email..." className="w-56 text-[13px] outline-none" />
        </div>
        {(["all", "creator", "brand"] as const).map((r) => (
          <button key={r} onClick={() => setRoleFilter(r)} className={classNames("rounded-full px-3.5 py-2 text-[12px] font-semibold capitalize", roleFilter === r ? "bg-slate-900 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200")}>{r}</button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-100">
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{u.name}</p>
                  <p className="text-[12px] text-slate-500">{u.email}</p>
                </td>
                <td className="px-4 py-3 capitalize text-slate-600">{u.role}</td>
                <td className="px-4 py-3"><StatusPill status={u.status} /></td>
                <td className="px-4 py-3 text-slate-500">{u.joined}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => setSelected(u)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="More options"><MoreHorizontal size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Manage user">
        {selected && (
          <div>
            <div className="mb-4 flex items-center gap-3">
              <Avatar initials={selected.name.slice(0, 2).toUpperCase()} color="#534AB7" size={44} />
              <div><p className="text-[14px] font-semibold text-slate-800">{selected.name}</p><p className="text-[12px] text-slate-500">{selected.email}</p></div>
            </div>
            <div className="space-y-2">
              <button className="flex w-full items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13px] font-medium text-slate-600 hover:bg-slate-50"><Mail size={15} /> Send system email</button>
              <button onClick={() => toggleSuspend(selected.id)} className={classNames("flex w-full items-center gap-2 rounded-lg px-3.5 py-2.5 text-[13px] font-medium", selected.status === "suspended" ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "bg-rose-50 text-rose-600 hover:bg-rose-100")}>
                <Ban size={15} /> {selected.status === "suspended" ? "Reactivate account" : "Suspend account"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function AdminCampaignsPage() {
  return (
    <div className="px-6 py-6">
      <h1 className="mb-5 font-display text-[20px] font-bold text-slate-900">All campaigns</h1>
      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-100">
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
              <th className="px-4 py-3 font-medium">Campaign</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Budget</th>
              <th className="px-4 py-3 font-medium">Moderation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {CAMPAIGNS.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-800">{c.title}</td>
                <td className="px-4 py-3"><StatusPill status={c.status} /></td>
                <td className="px-4 py-3 text-slate-600">{formatCurrency(c.budget)}</td>
                <td className="px-4 py-3">
                  {c.status === "draft" ? (
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">Pending review</span>
                  ) : (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">Approved</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SettingsPage({ role }: { role: Role }) {
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [marketing, setMarketing] = useState(false);
  return (
    <div className="px-6 py-6">
      <h1 className="mb-5 font-display text-[20px] font-bold text-slate-900">Settings</h1>
      <div className="max-w-xl space-y-4">
        <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
          <p className="mb-4 text-[14px] font-semibold text-slate-800">Notifications</p>
          <div className="space-y-3.5">
            <div className="flex items-center justify-between"><div><p className="text-[13px] font-medium text-slate-700">Email notifications</p><p className="text-[12px] text-slate-500">New matches, messages, and payments</p></div><Toggle checked={emailNotifs} onChange={setEmailNotifs} /></div>
            <div className="flex items-center justify-between"><div><p className="text-[13px] font-medium text-slate-700">Push notifications</p><p className="text-[12px] text-slate-500">Real-time alerts on mobile</p></div><Toggle checked={pushNotifs} onChange={setPushNotifs} /></div>
            <div className="flex items-center justify-between"><div><p className="text-[13px] font-medium text-slate-700">Product updates</p><p className="text-[12px] text-slate-500">Occasional emails about new features</p></div><Toggle checked={marketing} onChange={setMarketing} /></div>
          </div>
        </div>
        {role === "brand" && (
          <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
            <p className="mb-1 text-[14px] font-semibold text-slate-800">Billing</p>
            <p className="mb-4 text-[12px] text-slate-500">Growth plan · $799/month · renews Jul 1, 2026</p>
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-[13px] text-slate-600"><CreditCard size={16} className="text-slate-400" /> Visa ending in 4242</div>
          </div>
        )}
        <div className="rounded-xl bg-white p-5 ring-1 ring-slate-100">
          <p className="mb-1 text-[14px] font-semibold text-rose-600">Danger zone</p>
          <p className="mb-3 text-[12px] text-slate-500">Permanently delete your account and all associated data.</p>
          <button className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-[13px] font-semibold text-rose-600 hover:bg-rose-100">Delete account</button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   ROOT APP — view-state router tying every screen together
   ============================================================================ */

type View =
  | "home" | "features" | "pricing" | "login" | "signup"
  | "brand-dashboard" | "brand-campaigns" | "brand-campaign-detail" | "brand-discover" | "creator-detail-view"
  | "creator-dashboard" | "creator-discover" | "creator-profile"
  | "admin-dashboard" | "admin-users" | "admin-campaigns"
  | "messages" | "settings";

export default function BrandLinkApp() {
  const [view, setView] = useState<View>("home");
  const [role, setRole] = useState<Role | null>(null);
  const [activeCampaignId, setActiveCampaignId] = useState<string>(CAMPAIGNS[0].id);
  const [activeCreatorId, setActiveCreatorId] = useState<string>(CREATORS[0].id);
  const [showWizard, setShowWizard] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [returnView, setReturnView] = useState<View>("brand-discover");

  const handleLogin = useCallback((r: Role) => {
    setRole(r);
    setView(r === "brand" ? "brand-dashboard" : r === "creator" ? "creator-dashboard" : "admin-dashboard");
  }, []);

  const handleLogout = useCallback(() => { setRole(null); setView("home"); }, []);

  const openCampaign = useCallback((id: string) => { setActiveCampaignId(id); setView("brand-campaign-detail"); }, []);
  const openCreatorFromDiscover = useCallback((id: string, from: View) => { setActiveCreatorId(id); setReturnView(from); setView("creator-detail-view"); }, []);

  // Public marketing + auth pages (no app shell)
  if (!role) {
    if (view === "home") return <HomePage onNavigate={setView} />;
    if (view === "features") return <FeaturesPage onNavigate={setView} />;
    if (view === "pricing") return <PricingPage onNavigate={setView} />;
    if (view === "login") return <LoginPage onNavigate={setView} onLogin={handleLogin} />;
    if (view === "signup") return <SignupPage onNavigate={setView} onLogin={handleLogin} />;
    return <HomePage onNavigate={setView} />;
  }

  // Authenticated app shell
  return (
    <div className="font-sans antialiased">
      <AppShell role={role} current={view} onNavigate={setView} onLogout={handleLogout} notifOpen={notifOpen} setNotifOpen={setNotifOpen}>
        {view === "brand-dashboard" && <BrandDashboard onNavigate={setView} openCampaign={openCampaign} />}
        {view === "brand-campaigns" && <CampaignsListPage onOpen={openCampaign} onCreate={() => setShowWizard(true)} />}
        {view === "brand-campaign-detail" && <CampaignDetailPage campaignId={activeCampaignId} onBack={() => setView("brand-campaigns")} />}
        {view === "brand-discover" && <DiscoverPage onOpenCreator={(id) => openCreatorFromDiscover(id, "brand-discover")} />}
        {view === "creator-detail-view" && (
          <CreatorProfilePage
            creatorId={activeCreatorId}
            onBack={() => setView(returnView)}
            onInvite={() => { setToast(`Invited ${CREATORS.find((c) => c.id === activeCreatorId)?.name} to a campaign`); setView(returnView); }}
          />
        )}

        {view === "creator-dashboard" && <CreatorDashboard onNavigate={setView} />}
        {view === "creator-discover" && <DiscoverPage onOpenCreator={(id) => openCreatorFromDiscover(id, "creator-discover")} />}
        {view === "creator-profile" && <CreatorOwnProfilePage />}

        {view === "admin-dashboard" && <AdminDashboard />}
        {view === "admin-users" && <AdminUsersPage />}
        {view === "admin-campaigns" && <AdminCampaignsPage />}

        {view === "messages" && <MessagesPage />}
        {view === "settings" && <SettingsPage role={role} />}
      </AppShell>

      {showWizard && (
        <CreateCampaignWizard
          onClose={() => setShowWizard(false)}
          onPublished={() => { setShowWizard(false); setToast("Campaign published — matching creators now"); setView("brand-campaigns"); }}
        />
      )}
      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </div>
  );
}
