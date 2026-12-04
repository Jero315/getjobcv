"use client";
"use client";
import React, { useState, useEffect } from "react";
import { GetJobLogo } from "../components/Logo";
import { supabase, hasSupabase } from "../lib/supabase";

import { useFlutterwave, closePaymentModal } from "flutterwave-react-v3";
import {
  Sparkles,
  Download,
  Zap,
  Plus,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Eye,
  ShieldCheck,
  Wand2,
  FileCheck2,
  SlidersHorizontal,
  Layers,
  ArrowRight,
} from "lucide-react";

interface Experience {
  role: string;
  company: string;
  dates: string;
  bullets: string;
}

interface Education {
  degree: string;
  school: string;
  dates: string;
}

interface CvProfile {
  profileName: string;
  accent: string;
  font: string;
  layout: "classic" | "executive" | "sidebar";
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  skills: string;
  experience: Experience[];
  education: Education[];
  coverLetter: string;
}

const SAMPLE_CV: CvProfile = {
  profileName: "Primary CV",
  accent: "#0d9488",
  font: "sans-serif",
  layout: "sidebar",
  name: "Sarah Namukasa",
  title: "Product & Operations Manager",
  email: "sarah.namukasa@example.com",
  phone: "+256 772 123 456",
  location: "Kampala, Uganda • linkedin.com",
  summary:
    "Impact-focused operations and digital growth specialist with 4+ years scaling fintech and e-commerce products across East Africa.",
  skills: "Project Management, SQL, Financial Modeling, Stakeholder Engagement, Agile",
  experience: [
    {
      role: "Operations & Growth Lead",
      company: "Kampala Fintech Hub",
      dates: "2023 – Present",
      bullets:
        "Spearheaded mobile money merchant onboarding across 15 districts, growing active users by 45%.\nAutomated weekly KPI dashboards using SQL and Excel, cutting reporting time by 6 hours.",
    },
  ],
  education: [
    { degree: "BSc. Business Computing", school: "Makerere University", dates: "2019 – 2022" },
  ],
  coverLetter: "",
};

export default function GetJobCvApp() {
  const [view, setView] = useState<"landing" | "studio">("landing");

  // Interactive Hero & Feature Stage States
  const [heroAccent, setHeroAccent] = useState("#10b981");
  const [heroLayout, setHeroLayout] = useState<"sidebar" | "executive" | "classic">("sidebar");
  const [heroRole, setHeroRole] = useState("Operations & Growth Lead");
  const [activeStage, setActiveStage] = useState<1 | 2 | 3>(1);
  const [tplFilter, setTplFilter] = useState<"all" | "modern" | "executive" | "ngo">("all");
  const [currency, setCurrency] = useState<"UGX" | "USD">("UGX");

  // Studio States
  const [tab, setTab] = useState<"builder" | "ats" | "cover" | "style">("builder");
  const [previewDoc, setPreviewDoc] = useState<"cv" | "cover">("cv");
  const [isPro, setIsPro] = useState(false);
  const [proExpiresAt, setProExpiresAt] = useState<number | null>(null);
  const [scansLeft, setScansLeft] = useState(5);
  const [profiles, setProfiles] = useState<CvProfile[]>([SAMPLE_CV]);
  const [activeIdx, setActiveIdx] = useState(0);

  // ATS & Cover Letter States
  const [jd, setJd] = useState("");
  const [atsResult, setAtsResult] = useState<{ score: number; matched: string[]; missing: string[] } | null>(null);
  const [company, setCompany] = useState("");
  const [manager, setManager] = useState("");
  const [questions, setQuestions] = useState<{ q: string; tip: string }[]>([]);

  // Checkout Modal States
  const [showCheckout, setShowCheckout] = useState(false);
  const [plan, setPlan] = useState<"pass48" | "quarterly" | "monthly">("pass48");
  const [payMethod, setPayMethod] = useState<"mtn" | "airtel" | "card">("mtn");
  const [payPhone, setPayPhone] = useState("");
  const [payStatus, setPayStatus] = useState("");
  const [txRef, setTxRef] = useState("GJC-INIT");

  const cv = profiles[activeIdx] || SAMPLE_CV;

  // Auto-cycle the 3 interactive feature screens on the homepage
  useEffect(() => {
    if (view !== "landing") return;
    const timer = setInterval(() => {
      setActiveStage((prev) => (prev === 3 ? 1 : ((prev + 1) as 1 | 2 | 3)));
    }, 4500);
    return () => clearInterval(timer);
  }, [view]);

  // Load saved data & check 48-hour pass expiration
  useEffect(() => {
    setTxRef("GJC-" + Date.now());
    const saved = localStorage.getItem("getjobcv_v1");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.profiles?.length) setProfiles(parsed.profiles);
      if (typeof parsed.scansLeft === "number") setScansLeft(parsed.scansLeft);

      if (parsed.proExpiresAt && Date.now() > parsed.proExpiresAt) {
        setIsPro(false);
        setProExpiresAt(null);
      } else if (typeof parsed.isPro === "boolean") {
        setIsPro(parsed.isPro);
        setProExpiresAt(parsed.proExpiresAt || null);
      }
    }
  }, []);

  // Save changes locally & sync to Supabase when configured
  useEffect(() => {
    localStorage.setItem("getjobcv_v1", JSON.stringify({ profiles, isPro, scansLeft, proExpiresAt }));
    if (hasSupabase && supabase) {
      supabase.from("cvs").upsert({ id: "guest_demo", data: profiles[activeIdx], is_pro: isPro });
    }
  }, [profiles, isPro, scansLeft, proExpiresAt, activeIdx]);

  const updateCv = (updater: (prev: CvProfile) => CvProfile) => {
    setProfiles((prev) => prev.map((item, i) => (i === activeIdx ? updater(item) : item)));
  };

  // Flutterwave Live Config
  const flwPublicKey = process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY || "";
  const isFlwReady = flwPublicKey.startsWith("FLWPUBK");
  const amount =
    plan === "pass48"
      ? payMethod === "card" ? 2 : 5000
      : plan === "quarterly"
        ? payMethod === "card" ? 18 : 60000
        : payMethod === "card" ? 9 : 25000;

  const activateProPlan = () => {
    const durationMs =
      plan === "pass48"
        ? 48 * 60 * 60 * 1000
        : plan === "monthly"
          ? 30 * 24 * 60 * 60 * 1000
          : 90 * 24 * 60 * 60 * 1000;

    setIsPro(true);
    setProExpiresAt(Date.now() + durationMs);
    setPayStatus("");
    setShowCheckout(false);
  };

  const handleFlutterwavePayment = useFlutterwave({
    public_key: isFlwReady ? flwPublicKey : "FLWPUBK_TEST-placeholder",
    tx_ref: txRef,
    amount,
    currency: payMethod === "card" ? "USD" : "UGX",
    payment_options: payMethod === "card" ? "card" : "mobilemoneyuganda",
    customer: {
      email: cv.email || "user@getjobcv.com",
      phone_number: payPhone ? `256${payPhone}` : "256770000000",
      name: cv.name,
    },
    customizations: {
      title: "GetJobCV Pro Pass",
      description: `${plan.toUpperCase()} Unlimited Access`,
      logo: "",
    },
  });

  const submitCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (payMethod !== "card" && payPhone.replace(/\s+/g, "").length < 9) {
      setPayStatus("Please enter a valid 9-digit Ugandan number (e.g. 772123456).");
      return;
    }

    if (!isFlwReady) {
      setPayStatus("⏳ Simulating payment approval (Test Mode)...");
      setTimeout(() => {
        activateProPlan();
        alert("🎉 Payment Confirmed! Welcome to GetJobCV Pro.");
      }, 1300);
      return;
    }

    handleFlutterwavePayment({
      callback: (res) => {
        if (res.status === "successful") {
          activateProPlan();
        }
        closePaymentModal();
      },
      onClose: () => {},
    });
  };

  const runAtsScan = () => {
    if (!jd.trim()) return alert("Paste a job description first.");
    if (!isPro && scansLeft <= 0) return setShowCheckout(true);
    if (!isPro) setScansLeft((s) => s - 1);

    const stop = new Set([
      "and", "the", "for", "with", "are", "will", "you", "our", "have", "that",
      "this", "from", "must", "years", "work", "team", "role", "experience", "skills",
    ]);
    const words = [
      ...new Set(
        jd
          .toLowerCase()
          .replace(/[^a-z0-9+#/\s]/g, " ")
          .split(/\s+/)
          .filter((w) => w.length > 2 && !stop.has(w))
      ),
    ].slice(0, 18);
    const fullText = `${cv.title} ${cv.summary} ${cv.skills} ${cv.experience
      .map((e) => `${e.role} ${e.bullets}`)
      .join(" ")}`.toLowerCase();

    const matched = words.filter((w) => fullText.includes(w));
    const missing = words.filter((w) => !fullText.includes(w));
    const score = words.length ? Math.round((matched.length / words.length) * 100) : 0;
    setAtsResult({ score, matched, missing });
  };

  const generateCoverLetter = () => {
    if (!isPro) return setShowCheckout(true);
    const today = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const letter = `${today}\n\nDear ${manager || "Hiring Manager"},\n\nI am excited to apply for the ${cv.title} position at ${
      company || "your organization"
    }. With proven expertise in ${
      cv.skills
    }, I bring a track record of turning complex operational challenges into measurable business results.\n\nIn my recent capacity as ${
      cv.experience[0]?.role || "a specialist"
    }, I delivered high-impact improvements across teams. I would welcome the opportunity to discuss how my skills can add immediate value to ${
      company || "your team"
    }.\n\nSincerely,\n\n${cv.name}`;
    updateCv((p) => ({ ...p, coverLetter: letter }));
    setPreviewDoc("cover");
  };

  const generateInterviewPrep = () => {
    if (!isPro) return setShowCheckout(true);
    const topSkill = cv.skills.split(",")[0]?.trim() || "problem solving";
    setQuestions([
      {
        q: `1. What makes you the strongest candidate for ${cv.title}?`,
        tip: `Connect your measurable achievements directly to ${topSkill}.`,
      },
      {
        q: `2. Tell us about a high-pressure project where you used ${topSkill}.`,
        tip: "Use Situation → Action → Result with exact numbers (% or UGX/USD).",
      },
      {
        q: "3. How do you prioritize competing deadlines when stakeholders disagree?",
        tip: "Highlight clear communication and KPI-driven prioritization.",
      },
      {
        q: `4. What would your first 30 days at ${company || "our organization"} look like?`,
        tip: "Focus on auditing workflows and delivering one quick measurable win.",
      },
    ]);
  };

  // =========================================================
  // VIEW 1: ALIVE, GLOWING FLOWCV-INSPIRED LANDING PAGE
  // =========================================================
  if (view === "landing") {
    const templates = [
      { name: "Emerald Split Studio", desc: "Two-Column Modern • Tech, Operations & NGOs", cat: "modern", accent: "#0d9488", font: "sans-serif", layout: "sidebar" as const },
      { name: "Executive Boardroom", desc: "Centered Formal • Banking, Legal & Finance", cat: "executive", accent: "#1e293b", font: "Georgia, serif", layout: "executive" as const },
      { name: "Geneva UN & Aid", desc: "Structured Sidebar • Consultancies & Donors", cat: "ngo", accent: "#2563eb", font: "sans-serif", layout: "sidebar" as const },
      { name: "Kampala Creative Pro", desc: "Clean Single-Column • Marketing & Product", cat: "modern", accent: "#7c3aed", font: "sans-serif", layout: "classic" as const },
    ].filter((t) => tplFilter === "all" || t.cat === tplFilter);

    return (
      <div className="min-h-screen bg-[#060b14] text-white selection:bg-emerald-400 selection:text-slate-950 overflow-x-hidden">
        {/* Glowing Ambient Background Orbs */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <div className="animate-glow-orb absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full bg-emerald-500/20 blur-[120px]" />
          <div className="animate-glow-orb absolute top-40 -right-24 w-[520px] h-[520px] rounded-full bg-cyan-500/20 blur-[130px]" />
          <div className="animate-glow-orb absolute bottom-10 left-1/3 w-[420px] h-[420px] rounded-full bg-violet-600/15 blur-[130px]" />
        </div>

        {/* Glassmorphic Dark Navbar */}
        <header className="sticky top-0 z-40 bg-[#060b14]/80 backdrop-blur-xl border-b border-white/10">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="bg-white/95 px-3 py-1.5 rounded-xl shadow-lg shadow-emerald-500/10">
              <GetJobLogo size={32} />
            </div>

            <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-300">
              <a href="#live-stage" className="hover:text-emerald-400 transition">Interactive Studio</a>
              <a href="#templates" className="hover:text-emerald-400 transition">Templates</a>
              <a href="#pricing" className="hover:text-emerald-400 transition">Pricing</a>
            </nav>

            <div className="flex items-center gap-3">
              <button
                onClick={() => { setTab("ats"); setView("studio"); }}
                className="hidden sm:inline-flex px-4 py-2 text-sm font-bold text-emerald-300 hover:text-white border border-emerald-500/30 hover:border-emerald-400 rounded-xl transition"
              >
                Scan My CV
              </button>
              <button
                onClick={() => { setTab("builder"); setView("studio"); }}
                className="btn-glow-sweep px-5 py-2.5 text-sm font-extrabold text-slate-950 bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 hover:brightness-110 rounded-xl shadow-lg shadow-emerald-500/30 transition"
              >
                Build Free CV →
              </button>
            </div>
          </div>
        </header>

        {/* HERO SECTION WITH LIVE INTERACTIVE PLAYGROUND */}
        <section className="relative z-10 max-w-7xl mx-auto px-6 pt-14 pb-24 grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-bold mb-6 shadow-inner">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Free First CV &amp; PDF • Built-in ATS Scanner &amp; AI Cover Letter
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08] mb-6">
              Design a{" "}
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300 bg-clip-text text-transparent">
                glowing, ATS-proof CV
              </span>{" "}
              in minutes.
            </h1>

            <p className="text-slate-300 text-lg leading-relaxed mb-8 max-w-xl">
              Everything you love about FlowCV—instant live formatting, modular sections, and zero-watermark PDF exports—supercharged with an <strong>ATS Keyword Matcher</strong>, <strong>AI Cover Letter Writer</strong>, and instant <strong>MTN MoMo &amp; Airtel Money</strong> checkout.
            </p>

            <div className="flex flex-wrap gap-4 mb-10">
              <button
                onClick={() => { setTab("builder"); setView("studio"); }}
                className="btn-glow-sweep inline-flex items-center gap-2 px-7 py-4 bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-extrabold text-base rounded-2xl shadow-xl shadow-emerald-500/30 hover:scale-[1.02] transition"
              >
                Start Building — It&apos;s Free <ArrowRight size={18} />
              </button>
              <button
                onClick={() => { setTab("ats"); setView("studio"); }}
                className="inline-flex items-center gap-2 px-6 py-4 bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-base rounded-2xl backdrop-blur transition"
              >
                <Sparkles size={18} className="text-amber-400" /> Test ATS Score
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-400">
              <span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-emerald-400" /> No credit card to start</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-emerald-400" /> Vector A4 PDF Export</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-amber-400" /> UGX 5,000 Quick Pass</span>
            </div>
          </div>

          {/* LIVE MOVING & INTERACTIVE STUDIO SCREEN */}
          <div className="relative">
            <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500 rounded-3xl blur-xl opacity-35" />

            <div className="animate-float-slow relative bg-slate-900/95 border border-white/15 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl">
              <div className="bg-slate-950/80 px-4 py-3 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500" />
                  <span className="w-3 h-3 rounded-full bg-amber-400" />
                  <span className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-xs font-bold text-slate-400">getjobcv.com</span>
                </div>
                <span className="text-[11px] font-extrabold text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> LIVE SYNC
                </span>
              </div>

              <div className="p-5 grid sm:grid-cols-[0.95fr_1.05fr] gap-4 items-stretch">
                <div className="bg-slate-950/70 border border-white/10 rounded-xl p-3.5 space-y-3">
                  <div>
                    <label className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">Try Live Role Title</label>
                    <input
                      value={heroRole}
                      onChange={(e) => setHeroRole(e.target.value)}
                      className="mt-1 w-full bg-white/5 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">Click Theme Color</label>
                    <div className="flex gap-2 mt-1.5">
                      {["#10b981", "#38bdf8", "#a855f7", "#f59e0b"].map((c) => (
                        <button
                          key={c}
                          onClick={() => setHeroAccent(c)}
                          className={`w-6 h-6 rounded-full border-2 transition ${heroAccent === c ? "border-white scale-110" : "border-transparent opacity-75"}`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">Switch Layout</label>
                    <div className="grid grid-cols-3 gap-1 mt-1">
                      {(["sidebar", "executive", "classic"] as const).map((l) => (
                        <button
                          key={l}
                          onClick={() => setHeroLayout(l)}
                          className={`py-1 rounded text-[10px] font-bold capitalize ${heroLayout === l ? "bg-emerald-400 text-slate-950" : "bg-white/5 text-slate-300"}`}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-400/20 text-[11px] text-emerald-300 font-semibold">
                    ✨ Try typing or clicking colors above — watch the A4 paper react live!
                  </div>
                </div>

                {/* Live Mini A4 Sheet */}
                <div className="bg-white text-slate-900 rounded-xl p-4 shadow-xl flex flex-col justify-between min-h-[250px]">
                  <div>
                    <div
                      className={`pb-2.5 mb-3 border-b-2 transition-all ${heroLayout === "executive" ? "text-center" : ""}`}
                      style={{ borderColor: heroAccent }}
                    >
                      <div className="font-extrabold text-sm" style={{ color: heroAccent }}>Sarah Namukasa</div>
                      <div className="text-[11px] font-bold text-slate-600">{heroRole || "Operations Lead"}</div>
                      <div className="text-[9px] text-slate-400">Kampala, Uganda • +256 772 123 456</div>
                    </div>

                    <div className={heroLayout === "sidebar" ? "grid grid-cols-[1.4fr_0.9fr] gap-2.5" : "space-y-2"}>
                      <div className="space-y-1.5">
                        <div className="text-[9px] font-extrabold uppercase" style={{ color: heroAccent }}>Experience</div>
                        <div className="h-2 bg-slate-200 rounded w-full" />
                        <div className="h-2 bg-slate-200 rounded w-5/6" />
                        <div className="h-2 bg-slate-100 rounded w-4/6" />
                      </div>
                      <div className={heroLayout === "sidebar" ? "bg-slate-50 p-2 rounded space-y-1.5" : "space-y-1.5"}>
                        <div className="text-[9px] font-extrabold uppercase" style={{ color: heroAccent }}>Skills</div>
                        <div className="flex flex-wrap gap-1">
                          <span className="px-1.5 py-0.5 bg-slate-200 rounded text-[8px] font-bold">SQL</span>
                          <span className="px-1.5 py-0.5 bg-slate-200 rounded text-[8px] font-bold">Agile</span>
                          <span className="px-1.5 py-0.5 bg-slate-200 rounded text-[8px] font-bold">Finance</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      updateCv((p) => ({ ...p, accent: heroAccent, layout: heroLayout, title: heroRole }));
                      setView("studio");
                    }}
                    className="mt-3 w-full py-1.5 rounded-lg text-[11px] font-extrabold text-white shadow"
                    style={{ backgroundColor: heroAccent }}
                  >
                    Open This Design in Full Studio →
                  </button>
                </div>
              </div>
            </div>

            {/* Floating ATS Score Pill */}
            <div className="animate-float-reverse hidden sm:flex items-center gap-3 bg-slate-900/95 border border-emerald-400/40 px-4 py-3 rounded-2xl shadow-xl shadow-emerald-500/20 absolute -bottom-6 -left-6 backdrop-blur-xl">
              <div className="w-11 h-11 rounded-full bg-emerald-400/20 border-2 border-emerald-400 flex items-center justify-center font-extrabold text-sm text-emerald-300">
                96%
              </div>
              <div>
                <div className="text-xs font-extrabold text-white">ATS Interview Score</div>
                <div className="text-[11px] text-emerald-300">18/18 Job Keywords Matched</div>
              </div>
            </div>
          </div>
        </section>

        {/* MOVING INTERACTIVE FEATURE STAGE */}
        <section id="live-stage" className="relative z-10 py-20 border-y border-white/10 bg-white/[0.02]">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-extrabold tracking-widest text-cyan-400 uppercase">ALL-IN-ONE CAREER ENGINE</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-2">
                Why job seekers choose GetJobCV over FlowCV
              </h2>
              <p className="text-slate-400 mt-2">
                FlowCV only formats your document. GetJobCV formats, scans against real job adverts, and writes your cover letter.
              </p>
            </div>

            <div className="grid md:grid-cols-[0.9fr_1.1fr] gap-8 items-center">
              <div className="space-y-3">
                {[
                  {
                    id: 1 as const,
                    icon: <Layers size={18} className="text-emerald-400" />,
                    title: "1. FlowCV-Style Live Modular Builder",
                    desc: "Add unlimited roles, reorder skills, and switch between Classic, Executive, and Split-Sidebar layouts in one click.",
                  },
                  {
                    id: 2 as const,
                    icon: <FileCheck2 size={18} className="text-cyan-400" />,
                    title: "2. Built-In ATS Keyword Gap Scanner",
                    desc: "Paste any job advert from BrighterMonday, LinkedIn, or UN careers. Click missing red keywords to inject them instantly.",
                  },
                  {
                    id: 3 as const,
                    icon: <Wand2 size={18} className="text-amber-400" />,
                    title: "3. 1-Click Cover Letter & Interview Coach",
                    desc: "Generate a tailored cover letter and 4 likely interview questions with STAR answer tips in seconds.",
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveStage(item.id)}
                    className={`w-full text-left p-5 rounded-2xl border transition ${
                      activeStage === item.id
                        ? "bg-white/10 border-emerald-400/60 shadow-lg shadow-emerald-500/10"
                        : "bg-white/[0.03] border-white/10 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 font-extrabold text-base text-white">
                      {item.icon} {item.title}
                    </div>
                    <p className="text-sm text-slate-400 mt-1.5">{item.desc}</p>
                  </button>
                ))}
              </div>

              <div className="bg-slate-900/90 border border-white/15 rounded-3xl p-7 shadow-2xl min-h-[290px] flex flex-col justify-between">
                {activeStage === 1 && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-extrabold text-emerald-400">STAGE 01 • REAL-TIME A4 ENGINE</span>
                      <span className="text-xs bg-emerald-400/15 text-emerald-300 px-2.5 py-0.5 rounded-full font-bold">Auto-Saved</span>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-950 border border-white/10 space-y-2">
                      <div className="text-xs text-slate-400">AI Bullet Enhancement</div>
                      <div className="text-sm font-bold text-white">
                        ✨ &ldquo;Reconciled UGX 4.2B in monthly ledger accounts with 100% audit accuracy across 12 branches.&rdquo;
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">Classic ATS</div>
                      <div className="p-3 rounded-xl bg-emerald-400/20 border border-emerald-400/40 text-emerald-300">Split Sidebar</div>
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">Executive</div>
                    </div>
                  </div>
                )}

                {activeStage === 2 && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-extrabold text-cyan-400">STAGE 02 • ATS KEYWORD MATCHER</span>
                      <span className="text-xs bg-cyan-400/15 text-cyan-300 px-2.5 py-0.5 rounded-full font-bold">42% → 93% Jump</span>
                    </div>
                    <p className="text-sm text-slate-300">Click any missing keyword from the job advert to inject it into your CV:</p>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">✓ Financial Modeling</span>
                      <span className="px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">✓ IFRS Reporting</span>
                      <span className="px-3 py-1.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-300 text-xs font-bold">+ Stakeholder Management</span>
                      <span className="px-3 py-1.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-300 text-xs font-bold">+ SQL Analytics</span>
                    </div>
                  </div>
                )}

                {activeStage === 3 && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-extrabold text-amber-400">STAGE 03 • COVER LETTER + INTERVIEW COACH</span>
                      <span className="text-xs bg-amber-400/15 text-amber-300 px-2.5 py-0.5 rounded-full font-bold">1-Click Export</span>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-300 leading-relaxed">
                      &ldquo;Dear Hiring Manager, I am excited to apply for the Product &amp; Operations Manager role at Stanbic Bank Uganda...&rdquo;
                    </div>
                    <div className="text-xs font-bold text-emerald-300">
                      + Includes 4 tailored interview questions &amp; STAR answer frameworks
                    </div>
                  </div>
                )}

                <button
                  onClick={() => setView("studio")}
                  className="mt-6 w-full py-3 rounded-xl bg-white text-slate-950 font-extrabold text-sm hover:bg-emerald-300 transition"
                >
                  Launch Full Studio Now →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* TEMPLATES SHOWCASE */}
        <section id="templates" className="relative z-10 max-w-6xl mx-auto px-6 py-20">
          <div className="text-center mb-10">
            <span className="text-xs font-extrabold tracking-widest text-emerald-400 uppercase">RECRUITER-APPROVED LAYOUTS</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-2 mb-5">Pick a template and start editing free</h2>
            <div className="flex justify-center flex-wrap gap-2">
              {(["all", "modern", "executive", "ngo"] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setTplFilter(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-extrabold uppercase transition ${
                    tplFilter === cat ? "bg-emerald-400 text-slate-950" : "bg-white/10 text-slate-300 hover:bg-white/15"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {templates.map((tpl) => (
              <div
                key={tpl.name}
                className="group bg-slate-900/90 border border-white/10 hover:border-emerald-400/50 rounded-2xl p-5 flex flex-col justify-between transition hover:-translate-y-1 shadow-xl"
              >
                <div>
                  <div className="bg-white rounded-xl p-4 mb-4 h-44 flex flex-col justify-between">
                    <div>
                      <div className="h-2.5 w-16 rounded mb-2" style={{ backgroundColor: tpl.accent }} />
                      <div className="h-2 w-24 bg-slate-300 rounded mb-3" />
                      <div className="space-y-1.5">
                        <div className="h-1.5 bg-slate-200 rounded w-full" />
                        <div className="h-1.5 bg-slate-200 rounded w-5/6" />
                        <div className="h-1.5 bg-slate-100 rounded w-4/6" />
                      </div>
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: tpl.accent }}>
                      ATS-Ready A4
                    </span>
                  </div>
                  <h3 className="font-extrabold text-base text-white">{tpl.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 mb-5">{tpl.desc}</p>
                </div>
                <button
                  onClick={() => {
                    updateCv((p) => ({ ...p, accent: tpl.accent, font: tpl.font, layout: tpl.layout }));
                    setView("studio");
                  }}
                  className="w-full py-2.5 bg-white/10 group-hover:bg-emerald-400 text-white group-hover:text-slate-950 text-xs font-extrabold rounded-xl transition"
                >
                  Use This Template →
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 4-CARD PRICING SECTION */}
        <section id="pricing" className="relative z-10 py-20 border-t border-white/10 bg-white/[0.02]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-12">
              <span className="text-xs font-extrabold tracking-widest text-amber-400 uppercase">FLEXIBLE LOCAL &amp; GLOBAL PRICING</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-2 mb-4">Start free, or unlock Pro in seconds</h2>
              <div className="inline-flex bg-white/10 p-1 rounded-xl border border-white/10">
                <button
                  onClick={() => setCurrency("UGX")}
                  className={`px-4 py-1.5 rounded-lg text-sm font-bold transition ${
                    currency === "UGX" ? "bg-emerald-400 text-slate-950 shadow" : "text-slate-300"
                  }`}
                >
                  🇺🇬 UGX (MTN / Airtel)
                </button>
                <button
                  onClick={() => setCurrency("USD")}
                  className={`px-4 py-1.5 rounded-lg text-sm font-bold transition ${
                    currency === "USD" ? "bg-emerald-400 text-slate-950 shadow" : "text-slate-300"
                  }`}
                >
                  🌍 USD (International Card)
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* TIER 1: FREE */}
              <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="font-bold text-slate-400 text-sm">Free Starter</div>
                  <div className="text-3xl font-extrabold my-2">{currency === "UGX" ? "UGX 0" : "$0"}</div>
                  <p className="text-xs text-slate-400 mb-4">Free forever • No card required</p>
                  <ul className="text-sm space-y-2.5 text-slate-300 my-4">
                    <li>✅ 1 Complete ATS CV</li>
                    <li>✅ Watermark-Free PDF Exports</li>
                    <li>✅ 5 Free ATS Keyword Scans</li>
                  </ul>
                </div>
                <button onClick={() => setView("studio")} className="w-full py-2.5 border border-white/20 hover:bg-white/10 font-bold rounded-xl text-sm">
                  Start Free Now
                </button>
              </div>

              {/* TIER 2: 48-HOUR QUICK APPLY PASS */}
              <div className="bg-slate-900 border-2 border-amber-400 rounded-2xl p-6 shadow-xl shadow-amber-500/10 flex flex-col justify-between relative">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-400 text-slate-950 text-[10px] font-extrabold px-3 py-0.5 rounded-full whitespace-nowrap">
                  FASTEST • DEADLINE TONIGHT
                </span>
                <div>
                  <div className="font-bold text-amber-300 text-sm">48-Hour Quick Pass</div>
                  <div className="text-3xl font-extrabold my-2">{currency === "UGX" ? "UGX 5,000" : "$2"}</div>
                  <p className="text-xs text-slate-400 mb-4">Full Pro access for 48 hours</p>
                  <ul className="text-sm space-y-2.5 text-slate-200 my-4">
                    <li>✅ <strong>Unlimited</strong> ATS Scans (48h)</li>
                    <li>✅ <strong>1-Click AI Cover Letter</strong></li>
                    <li>✅ <strong>Interview Q&amp;A</strong> Coach</li>
                    <li>✅ Instant MTN MoMo / Airtel</li>
                  </ul>
                </div>
                <button
                  onClick={() => {
                    setPlan("pass48");
                    setPayMethod(currency === "USD" ? "card" : "mtn");
                    setView("studio");
                    setShowCheckout(true);
                  }}
                  className="w-full py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold rounded-xl text-sm shadow"
                >
                  Get 48-Hr Pass →
                </button>
              </div>

              {/* TIER 3: QUARTERLY PRO */}
              <div className="bg-slate-900 border-2 border-emerald-400 rounded-2xl p-6 shadow-xl shadow-emerald-500/15 flex flex-col justify-between relative">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-400 text-slate-950 text-[10px] font-extrabold px-3 py-0.5 rounded-full whitespace-nowrap">
                  MOST POPULAR • SAVE 40%
                </span>
                <div>
                  <div className="font-bold text-emerald-300 text-sm">Quarterly Job Seeker</div>
                  <div className="text-3xl font-extrabold my-2">{currency === "UGX" ? "UGX 60,000" : "$18"}</div>
                  <p className="text-xs text-slate-400 mb-4">Full access for 90 days</p>
                  <ul className="text-sm space-y-2.5 text-slate-200 my-4">
                    <li>✅ <strong>Unlimited</strong> ATS Keyword Scans</li>
                    <li>✅ <strong>Unlimited</strong> Saved CV Profiles</li>
                    <li>✅ <strong>1-Click AI Cover Letter</strong> &amp; Q&amp;A</li>
                    <li>✅ Pay via MTN MoMo, Airtel, or Card</li>
                  </ul>
                </div>
                <button
                  onClick={() => {
                    setPlan("quarterly");
                    setPayMethod(currency === "USD" ? "card" : "mtn");
                    setView("studio");
                    setShowCheckout(true);
                  }}
                  className="w-full py-2.5 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold rounded-xl text-sm shadow"
                >
                  Get Quarterly Pro
                </button>
              </div>

              {/* TIER 4: MONTHLY FLEXIBLE */}
              <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="font-bold text-slate-400 text-sm">Monthly Flexible</div>
                  <div className="text-3xl font-extrabold my-2">{currency === "UGX" ? "UGX 25,000" : "$9"}</div>
                  <p className="text-xs text-slate-400 mb-4">Full access for 30 days</p>
                  <ul className="text-sm space-y-2.5 text-slate-300 my-4">
                    <li>✅ Unlimited ATS Keyword Scans</li>
                    <li>✅ Unlimited Saved CV Profiles</li>
                    <li>✅ 1-Click AI Cover Letter &amp; Q&amp;A</li>
                  </ul>
                </div>
                <button
                  onClick={() => {
                    setPlan("monthly");
                    setPayMethod(currency === "USD" ? "card" : "mtn");
                    setView("studio");
                    setShowCheckout(true);
                  }}
                  className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-sm"
                >
                  Choose Monthly
                </button>
              </div>
            </div>
          </div>
        </section>

        <footer className="relative z-10 border-t border-white/10 py-10 text-center text-xs text-slate-500">
          <p>© 2026 GetJobCV Studio • Built for Job Seekers in Uganda, East Africa &amp; Worldwide</p>
        </footer>
      </div>
    );
  }

  // =========================================================
  // VIEW 2: FLOWCV-STYLE CLEAN STUDIO WORKSPACE
  // =========================================================
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-900">
      {/* Top Studio Toolbar */}
      <header className="bg-white border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30 print:hidden">
        <div className="flex items-center gap-3">
          <button onClick={() => setView("landing")} className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold">
            <ArrowLeft size={14} /> Home
          </button>
          <GetJobLogo size={30} />
          <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${isPro ? "bg-amber-100 text-amber-800" : "bg-slate-200 text-slate-700"}`}>
            {isPro ? "PRO MEMBER" : "Free Plan"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select value={activeIdx} onChange={(e) => setActiveIdx(Number(e.target.value))} className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-slate-50">
            {profiles.map((p, i) => <option key={i} value={i}>📄 {p.profileName}</option>)}
          </select>
          <button
            onClick={() => {
              if (!isPro && profiles.length >= 1) return setShowCheckout(true);
              const label = prompt("Name this CV version (e.g. Banking Role):") || `CV #${profiles.length + 1}`;
              setProfiles([...profiles, { ...SAMPLE_CV, profileName: label }]);
              setActiveIdx(profiles.length);
            }}
            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold"
          >
            + New CV
          </button>
        </div>

        <div className="flex items-center gap-2">
          {!isPro && (
            <button onClick={() => setShowCheckout(true)} className="inline-flex items-center gap-1 px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold rounded-lg shadow">
              <Zap size={14} /> Go Pro (From UGX 5k)
            </button>
          )}
          <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-lg shadow">
            <Download size={14} /> Download PDF
          </button>
        </div>
      </header>

      {/* Split Workspace */}
      <main className="max-w-7xl w-full mx-auto p-5 grid lg:grid-cols-[470px_1fr] gap-6 items-start">
        {/* LEFT EDITOR PANE */}
        <div className="space-y-4 print:hidden">
          <div className="grid grid-cols-4 gap-1 bg-slate-200 p-1 rounded-xl text-xs font-bold">
            {[
              { id: "builder", label: "1. Edit CV" },
              { id: "ats", label: `2. ATS (${atsResult?.score ?? 0}%)` },
              { id: "cover", label: "3. Cover" },
              { id: "style", label: "4. Style" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id as typeof tab);
                  if (t.id === "cover" && cv.coverLetter) setPreviewDoc("cover");
                  if (t.id === "builder") setPreviewDoc("cv");
                }}
                className={`py-2 rounded-lg ${tab === t.id ? "bg-white text-teal-800 shadow" : "text-slate-600"}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "builder" && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                <h3 className="font-extrabold text-sm">Personal Details</h3>
                <div className="grid grid-cols-2 gap-2.5">
                  <input className="border p-2 rounded-lg text-sm" placeholder="Full Name" value={cv.name} onChange={(e) => updateCv((p) => ({ ...p, name: e.target.value }))} />
                  <input className="border p-2 rounded-lg text-sm" placeholder="Target Job Title" value={cv.title} onChange={(e) => updateCv((p) => ({ ...p, title: e.target.value }))} />
                  <input className="border p-2 rounded-lg text-sm" placeholder="Email" value={cv.email} onChange={(e) => updateCv((p) => ({ ...p, email: e.target.value }))} />
                  <input className="border p-2 rounded-lg text-sm" placeholder="Phone" value={cv.phone} onChange={(e) => updateCv((p) => ({ ...p, phone: e.target.value }))} />
                  <input className="border p-2 rounded-lg text-sm col-span-2" placeholder="Location & LinkedIn" value={cv.location} onChange={(e) => updateCv((p) => ({ ...p, location: e.target.value }))} />
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="font-extrabold text-sm">Professional Summary</h3>
                  <button
                    onClick={() => updateCv((p) => ({ ...p, summary: `Results-driven ${p.title} with proven expertise in ${p.skills}. Adept at streamlining workflows and delivering measurable growth.` }))}
                    className="inline-flex items-center gap-1 text-xs font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md"
                  >
                    <Sparkles size={12} /> AI Polish
                  </button>
                </div>
                <textarea rows={3} className="w-full border p-2 rounded-lg text-sm" value={cv.summary} onChange={(e) => updateCv((p) => ({ ...p, summary: e.target.value }))} />
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-extrabold text-sm">Work Experience</h3>
                  <button onClick={() => updateCv((p) => ({ ...p, experience: [...p.experience, { role: "", company: "", dates: "", bullets: "" }] }))} className="inline-flex items-center gap-1 text-xs font-bold bg-slate-100 px-2.5 py-1 rounded-md">
                    <Plus size={12} /> Add Role
                  </button>
                </div>
                {cv.experience.map((exp, i) => (
                  <div key={i} className="p-3 bg-slate-50 border rounded-lg space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span>Role #{i + 1}</span>
                      <button onClick={() => updateCv((p) => ({ ...p, experience: p.experience.filter((_, idx) => idx !== i) }))} className="text-red-600"><Trash2 size={13} /></button>
                    </div>
                    <input className="w-full border p-1.5 rounded text-sm bg-white" placeholder="Job Title" value={exp.role} onChange={(e) => updateCv((p) => ({ ...p, experience: p.experience.map((x, idx) => idx === i ? { ...x, role: e.target.value } : x) }))} />
                    <div className="grid grid-cols-2 gap-2">
                      <input className="border p-1.5 rounded text-sm bg-white" placeholder="Company" value={exp.company} onChange={(e) => updateCv((p) => ({ ...p, experience: p.experience.map((x, idx) => idx === i ? { ...x, company: e.target.value } : x) }))} />
                      <input className="border p-1.5 rounded text-sm bg-white" placeholder="Dates" value={exp.dates} onChange={(e) => updateCv((p) => ({ ...p, experience: p.experience.map((x, idx) => idx === i ? { ...x, dates: e.target.value } : x) }))} />
                    </div>
                    <textarea rows={2} className="w-full border p-1.5 rounded text-sm bg-white" placeholder="Achievements (one per line)" value={exp.bullets} onChange={(e) => updateCv((p) => ({ ...p, experience: p.experience.map((x, idx) => idx === i ? { ...x, bullets: e.target.value } : x) }))} />
                  </div>
                ))}
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-extrabold text-sm">Education</h3>
                  <button onClick={() => updateCv((p) => ({ ...p, education: [...p.education, { degree: "", school: "", dates: "" }] }))} className="inline-flex items-center gap-1 text-xs font-bold bg-slate-100 px-2.5 py-1 rounded-md">
                    <Plus size={12} /> Add Education
                  </button>
                </div>
                {cv.education.map((ed, i) => (
                  <div key={i} className="p-3 bg-slate-50 border rounded-lg space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span>Education #{i + 1}</span>
                      <button onClick={() => updateCv((p) => ({ ...p, education: p.education.filter((_, idx) => idx !== i) }))} className="text-red-600"><Trash2 size={13} /></button>
                    </div>
                    <input className="w-full border p-1.5 rounded text-sm bg-white" placeholder="Degree / Certificate" value={ed.degree} onChange={(e) => updateCv((p) => ({ ...p, education: p.education.map((x, idx) => idx === i ? { ...x, degree: e.target.value } : x) }))} />
                    <div className="grid grid-cols-2 gap-2">
                      <input className="border p-1.5 rounded text-sm bg-white" placeholder="Institution" value={ed.school} onChange={(e) => updateCv((p) => ({ ...p, education: p.education.map((x, idx) => idx === i ? { ...x, school: e.target.value } : x) }))} />
                      <input className="border p-1.5 rounded text-sm bg-white" placeholder="Year" value={ed.dates} onChange={(e) => updateCv((p) => ({ ...p, education: p.education.map((x, idx) => idx === i ? { ...x, dates: e.target.value } : x) }))} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                <h3 className="font-extrabold text-sm">Core Skills (Comma Separated)</h3>
                <textarea rows={2} className="w-full border p-2 rounded-lg text-sm" value={cv.skills} onChange={(e) => updateCv((p) => ({ ...p, skills: e.target.value }))} />
              </div>
            </div>
          )}

          {tab === "ats" && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold">ATS Keyword Scanner</h3>
                <span className="text-xs font-bold text-teal-700">{isPro ? "Unlimited Pro Scans" : `Free scans left: ${scansLeft}/5`}</span>
              </div>
              <textarea rows={5} className="w-full border p-2.5 rounded-lg text-sm" placeholder="Paste target job description here..." value={jd} onChange={(e) => setJd(e.target.value)} />
              <button onClick={runAtsScan} className="w-full py-2.5 bg-teal-700 text-white font-bold rounded-lg">Scan &amp; Match Keywords</button>
              {atsResult && (
                <div className="pt-3 border-t space-y-3">
                  <div className="text-lg font-extrabold text-teal-800">ATS Match Score: {atsResult.score}%</div>
                  <div>
                    <div className="text-xs font-bold text-red-700 mb-1.5">❌ Missing Keywords (Tap to add to CV):</div>
                    <div className="flex flex-wrap gap-1.5">
                      {atsResult.missing.map((w) => (
                        <button
                          key={w}
                          onClick={() => {
                            const formatted = w.charAt(0).toUpperCase() + w.slice(1);
                            updateCv((p) => ({
                              ...p,
                              skills: p.skills.trim() ? `${p.skills.trim()}, ${formatted}` : formatted,
                            }));
                            setAtsResult((prev) =>
                              prev
                                ? {
                                    matched: [...prev.matched, w],
                                    missing: prev.missing.filter((m) => m !== w),
                                    score: Math.round(((prev.matched.length + 1) / (prev.matched.length + prev.missing.length)) * 100),
                                  }
                                : null
                            );
                          }}
                          className="px-2.5 py-1 rounded-full bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold transition"
                        >
                          + {w}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-emerald-700 mb-1.5">✅ Matched Keywords:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {atsResult.matched.map((w) => (
                        <span key={w} className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                          ✓ {w}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "cover" && (
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-extrabold text-sm">1-Click Tailored Cover Letter</h3>
                  <button onClick={generateCoverLetter} className="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg">✨ Generate Letter</button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input className="border p-2 rounded-lg text-sm" placeholder="Company Name" value={company} onChange={(e) => setCompany(e.target.value)} />
                  <input className="border p-2 rounded-lg text-sm" placeholder="Hiring Manager" value={manager} onChange={(e) => setManager(e.target.value)} />
                </div>
                <textarea
                  rows={7}
                  className="w-full border p-2.5 rounded-lg text-xs leading-relaxed"
                  placeholder="Your tailored cover letter will appear here..."
                  value={cv.coverLetter}
                  onChange={(e) => updateCv((p) => ({ ...p, coverLetter: e.target.value }))}
                />
                {cv.coverLetter && (
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(cv.coverLetter);
                      alert("Cover letter copied to clipboard!");
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold"
                  >
                    <Copy size={13} /> Copy Cover Letter
                  </button>
                )}
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-extrabold text-sm">Interview Prep &amp; STAR Coach</h3>
                  {!isPro && <span className="text-[10px] font-extrabold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">PRO</span>}
                </div>
                <button onClick={generateInterviewPrep} className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg">
                  Generate 4 Interview Questions
                </button>
                                {questions.map((item, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border rounded-lg space-y-1">
                    <div className="text-xs font-extrabold text-slate-900">{item.q}</div>
                    <div className="text-xs text-teal-800">💡 {item.tip}</div>
                  </div>
                ))}

              </div>
            </div>
          )}

          {tab === "style" && (
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
                <h3 className="font-extrabold text-sm flex items-center gap-1.5">
                  <SlidersHorizontal size={15} /> Layout Structure
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {(["sidebar", "executive", "classic"] as const).map((l) => (
                    <button
                      key={l}
                      onClick={() => updateCv((p) => ({ ...p, layout: l }))}
                      className={`py-2.5 rounded-lg border text-xs font-extrabold capitalize transition ${
                        cv.layout === l
                          ? "border-teal-700 bg-teal-50 text-teal-800"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
                <h3 className="font-extrabold text-sm">Accent Color</h3>
                <div className="flex gap-3">
                  {["#0d9488", "#1e293b", "#2563eb", "#7c3aed", "#b91c1c", "#d97706"].map((c) => (
                    <button
                      key={c}
                      onClick={() => updateCv((p) => ({ ...p, accent: c }))}
                      className={`w-8 h-8 rounded-full border-2 transition ${
                        cv.accent === c ? "border-slate-900 scale-110" : "border-transparent"
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
                <h3 className="font-extrabold text-sm">Typography</h3>
                <select
                  value={cv.font}
                  onChange={(e) => updateCv((p) => ({ ...p, font: e.target.value }))}
                  className="w-full border p-2 rounded-lg text-sm font-semibold"
                >
                  <option value="sans-serif">Modern Sans (Clean)</option>
                  <option value="Georgia, serif">Executive Serif (Georgia)</option>
                  <option value="monospace">Tech &amp; Engineering Mono</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT LIVE A4 PREVIEW PANE */}
        <div className="space-y-3">
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 flex items-center justify-between print:hidden">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500">
              <Eye size={14} /> Live A4 Document Preview
            </span>
            <div className="flex gap-1.5">
              <button
                onClick={() => setPreviewDoc("cv")}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                  previewDoc === "cv" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                CV Document
              </button>
              <button
                onClick={() => setPreviewDoc("cover")}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                  previewDoc === "cover" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                Cover Letter
              </button>
            </div>
          </div>

          <div
            id="cv-document"
            className="bg-white shadow-xl border border-slate-200 mx-auto w-full max-w-[210mm] min-h-[297mm] p-10 sm:p-12 text-slate-800 print:shadow-none print:border-none print:p-0"
            style={{ fontFamily: cv.font }}
          >
            {previewDoc === "cover" ? (
              <div className="space-y-6">
                <div className="border-b-2 pb-4" style={{ borderColor: cv.accent }}>
                  <h1 className="text-2xl font-extrabold" style={{ color: cv.accent }}>
                    {cv.name || "Your Full Name"}
                  </h1>
                  <div className="text-sm font-bold text-slate-600">{cv.title}</div>
                  <div className="text-xs text-slate-500 mt-1">
                    {cv.email} • {cv.phone} • {cv.location}
                  </div>
                </div>
                <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {cv.coverLetter ||
                    "Open '3. Cover' on the left panel and click 'Generate Letter' to preview your tailored cover letter here."}
                </div>
              </div>
            ) : (
              <>
                <div
                  className={`border-b-2 pb-4 mb-6 ${cv.layout === "executive" ? "text-center" : ""}`}
                  style={{ borderColor: cv.accent }}
                >
                  <h1 className="text-3xl font-extrabold tracking-tight" style={{ color: cv.accent }}>
                    {cv.name || "Your Full Name"}
                  </h1>
                  <div className="text-base font-bold text-slate-600 mt-0.5">
                    {cv.title || "Target Job Title"}
                  </div>
                  <div className="text-xs text-slate-500 mt-1.5">
                    {cv.email} • {cv.phone} • {cv.location}
                  </div>
                </div>

                <div
                  className={
                    cv.layout === "sidebar"
                      ? "grid sm:grid-cols-[1.5fr_0.85fr] gap-8"
                      : "space-y-6"
                  }
                >
                  {/* Main Column */}
                  <div className="space-y-6">
                    <div>
                      <h2
                        className="text-xs font-extrabold uppercase tracking-wider border-b pb-1 mb-2"
                        style={{ color: cv.accent }}
                      >
                        Professional Summary
                      </h2>
                      <p className="text-sm leading-relaxed text-slate-700">{cv.summary}</p>
                    </div>

                    <div>
                      <h2
                        className="text-xs font-extrabold uppercase tracking-wider border-b pb-1 mb-3"
                        style={{ color: cv.accent }}
                      >
                        Work Experience
                      </h2>
                      <div className="space-y-4">
                        {cv.experience.map((exp, i) => (
                          <div key={i}>
                            <div className="flex justify-between font-bold text-sm text-slate-900">
                              <span>{exp.role || "Role Title"}</span>
                              <span className="text-xs font-semibold text-slate-500">{exp.dates}</span>
                            </div>
                            <div className="text-xs font-semibold italic text-slate-600 mb-1.5">
                              {exp.company}
                            </div>
                            <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                              {(exp.bullets || "")
                                .split("\n")
                                .filter((b) => b.trim())
                                .map((b, idx) => (
                                  <li key={idx}>{b.trim()}</li>
                                ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    {cv.layout !== "sidebar" && (
                      <>
                        <div>
                          <h2
                            className="text-xs font-extrabold uppercase tracking-wider border-b pb-1 mb-2.5"
                            style={{ color: cv.accent }}
                          >
                            Education
                          </h2>
                          <div className="space-y-2.5">
                            {cv.education.map((ed, i) => (
                              <div key={i} className="flex justify-between text-sm">
                                <div>
                                  <div className="font-bold text-slate-900">{ed.degree}</div>
                                  <div className="text-xs text-slate-600">{ed.school}</div>
                                </div>
                                <span className="text-xs font-semibold text-slate-500">{ed.dates}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h2
                            className="text-xs font-extrabold uppercase tracking-wider border-b pb-1 mb-2.5"
                            style={{ color: cv.accent }}
                          >
                            Core Skills
                          </h2>
                          <div className="flex flex-wrap gap-1.5">
                            {cv.skills
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean)
                              .map((s, i) => (
                                <span
                                  key={i}
                                  className="px-2.5 py-1 bg-slate-100 rounded text-xs font-bold text-slate-800"
                                >
                                  {s}
                                </span>
                              ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Right Sidebar Column (when layout === "sidebar") */}
                  {cv.layout === "sidebar" && (
                    <div className="bg-slate-50 p-4 rounded-xl space-y-6 border border-slate-100">
                      <div>
                        <h2
                          className="text-xs font-extrabold uppercase tracking-wider border-b pb-1 mb-2.5"
                          style={{ color: cv.accent }}
                        >
                          Core Skills
                        </h2>
                        <div className="flex flex-wrap gap-1.5">
                          {cv.skills
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean)
                            .map((s, i) => (
                              <span
                                key={i}
                                className="px-2.5 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-800"
                              >
                                {s}
                              </span>
                            ))}
                        </div>
                      </div>

                      <div>
                        <h2
                          className="text-xs font-extrabold uppercase tracking-wider border-b pb-1 mb-2.5"
                          style={{ color: cv.accent }}
                        >
                          Education
                        </h2>
                        <div className="space-y-3">
                          {cv.education.map((ed, i) => (
                            <div key={i}>
                              <div className="font-bold text-xs text-slate-900">{ed.degree}</div>
                              <div className="text-xs text-slate-600">{ed.school}</div>
                              <div className="text-[11px] font-semibold text-slate-400">{ed.dates}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* =========================================================
          FLUTTERWAVE / MTN MOMO / AIRTEL MONEY CHECKOUT MODAL
         ========================================================= */}
      {showCheckout && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCheckout(false);
          }}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 print:hidden"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowCheckout(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-xl font-bold"
            >
              ×
            </button>

            <div className="flex items-center gap-2 text-xs font-extrabold text-teal-700 uppercase mb-1">
              <ShieldCheck size={15} /> Instant Pro Activation
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">Upgrade to GetJobCV Pro</h2>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Unlock unlimited ATS scans, AI Cover Letters, Interview Q&amp;A, and multi-CV profiles.
            </p>

            {/* Plan Picker */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                { id: "pass48" as const, name: "48-Hr Pass", ugx: "UGX 5,000", usd: "$2" },
                { id: "quarterly" as const, name: "Quarterly", ugx: "UGX 60,000", usd: "$18" },
                { id: "monthly" as const, name: "Monthly", ugx: "UGX 25,000", usd: "$9" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPlan(item.id)}
                  className={`p-2.5 rounded-xl border-2 text-left transition ${
                    plan === item.id
                      ? "border-teal-700 bg-teal-50"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="text-[11px] font-bold text-slate-600">{item.name}</div>
                  <div className="text-xs font-extrabold text-teal-800 mt-0.5">
                    {payMethod === "card" ? item.usd : item.ugx}
                  </div>
                </button>
              ))}
            </div>

            {/* Payment Method Tabs */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                { id: "mtn" as const, label: "🟡 MTN MoMo" },
                { id: "airtel" as const, label: "🔴 Airtel Money" },
                { id: "card" as const, label: "💳 Visa / Card" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPayMethod(m.id)}
                  className={`py-2 px-2 rounded-lg border text-xs font-extrabold transition ${
                    payMethod === m.id
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <form onSubmit={submitCheckout} className="space-y-3">
              {payMethod !== "card" ? (
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {payMethod === "mtn"
                      ? "MTN Uganda Number (077 / 078 / 076)"
                      : "Airtel Uganda Number (070 / 075 / 074)"}
                  </label>
                  <div className="flex border border-slate-300 rounded-lg overflow-hidden">
                    <span className="bg-slate-100 px-3 py-2 text-xs font-extrabold text-slate-700 border-r">
                      +256
                    </span>
                    <input
                      type="tel"
                      maxLength={9}
                      placeholder="772123456"
                      value={payPhone}
                      onChange={(e) => setPayPhone(e.target.value.replace(/\D/g, ""))}
                      className="w-full px-3 py-2 text-sm focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border">
                  💳 You will be redirected to Flutterwave&apos;s encrypted checkout to pay{" "}
                  <strong>${amount} USD</strong> via Visa or Mastercard.
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-sm rounded-xl shadow-lg"
              >
                {payMethod === "card"
                  ? `Pay $${amount} USD Securely`
                  : `Pay UGX ${amount.toLocaleString()} via ${
                      payMethod === "mtn" ? "MTN MoMo" : "Airtel Money"
                    }`}
              </button>
            </form>

            {payStatus && (
              <div className="mt-3 text-center text-xs font-extrabold text-teal-800 bg-teal-50 p-2 rounded-lg">
                {payStatus}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
