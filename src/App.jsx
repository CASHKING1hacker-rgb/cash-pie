import React, { useState, useEffect, useRef } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  ArrowUpRight, ArrowDownRight, LogOut, Send, X, ShieldCheck, Sparkles,
  Wand2, LineChart as LineChartIcon, Mail, Lock, User as UserIcon, Loader2,
  ArrowDownToLine, ArrowUpFromLine, Landmark, Settings as SettingsIcon,
  Home, History, ChevronRight, CheckCircle2,
} from "lucide-react";

/* ---------------------------------------------------------------------- */
/* Design tokens                                                          */
/* ---------------------------------------------------------------------- */
const COLORS = {
  ink: "#132420",
  ink2: "#1B342D",
  cream: "#F3EEDF",
  creamDim: "#C9C2A8",
  gold: "#C99A3E",
  sage: "#5C8265",
  berry: "#8C4A56",
  slate: "#5B7A8C",
  line: "rgba(243,238,223,0.14)",
};

const SLICE_COLORS = [COLORS.gold, COLORS.sage, COLORS.berry, COLORS.slate, COLORS.creamDim];

const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Public+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');

    .cp-root { font-family: 'Public Sans', sans-serif; background: ${COLORS.ink}; color: ${COLORS.cream}; }
    .cp-display { font-family: 'Fraunces', serif; }
    .cp-mono { font-family: 'IBM Plex Mono', monospace; }

    .cp-bg-ink { background: ${COLORS.ink}; }
    .cp-bg-ink2 { background: ${COLORS.ink2}; }
    .cp-bg-cream { background: ${COLORS.cream}; }
    .cp-text-cream { color: ${COLORS.cream}; }
    .cp-text-dim { color: ${COLORS.creamDim}; }
    .cp-text-ink { color: ${COLORS.ink}; }
    .cp-text-gold { color: ${COLORS.gold}; }
    .cp-text-sage { color: ${COLORS.sage}; }
    .cp-text-berry { color: ${COLORS.berry}; }
    .cp-border-line { border-color: ${COLORS.line}; }
    .cp-btn-gold { background: ${COLORS.gold}; color: ${COLORS.ink}; }
    .cp-btn-gold:hover { background: #dcae52; }
    .cp-btn-outline { border: 1px solid ${COLORS.line}; color: ${COLORS.cream}; }
    .cp-btn-outline:hover { border-color: ${COLORS.gold}; color: ${COLORS.gold}; }
    .cp-card { background: ${COLORS.ink2}; border: 1px solid ${COLORS.line}; }
    .cp-input { background: rgba(243,238,223,0.05); border: 1px solid ${COLORS.line}; color: ${COLORS.cream}; }
    .cp-input::placeholder { color: ${COLORS.creamDim}; opacity: 0.7; }
    .cp-input:focus { outline: none; border-color: ${COLORS.gold}; box-shadow: 0 0 0 3px rgba(201,154,62,0.18); }
    .cp-tab { color: ${COLORS.creamDim}; border-bottom: 2px solid transparent; }
    .cp-tab-active { color: ${COLORS.cream}; border-bottom: 2px solid ${COLORS.gold}; }

    @keyframes cpRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
    .cp-rise { animation: cpRise 0.7s ease both; }
    @keyframes cpTick { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
    .cp-tick { animation: cpTick 1.8s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) {
      .cp-rise { animation: none; }
      .cp-tick { animation: none; }
      * { transition: none !important; }
    }

    .cp-focus:focus-visible { outline: 2px solid ${COLORS.gold}; outline-offset: 2px; }
  `}</style>
);

/* ---------------------------------------------------------------------- */
/* Storage helpers (prototype only — not secure auth, not real banking).  */
/* Uses localStorage, which is per-browser and NOT a real database. For a */
/* production app, replace these four functions with calls to Firestore  */
/* (or another real backend) — see README.md.                            */
/* ---------------------------------------------------------------------- */
async function loadUsers() {
  try {
    const raw = localStorage.getItem("cashpie:users");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}
async function saveUsers(users) {
  try {
    localStorage.setItem("cashpie:users", JSON.stringify(users));
  } catch (e) {
    console.error("storage error", e);
  }
}
async function loadSession() {
  try {
    return localStorage.getItem("cashpie:session");
  } catch {
    return null;
  }
}
async function saveSession(email) {
  try {
    if (email) localStorage.setItem("cashpie:session", email);
    else localStorage.removeItem("cashpie:session");
  } catch (e) {
    console.error("storage error", e);
  }
}

function rngFrom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makePortfolio(seed) {
  const rand = rngFrom(seed);
  const balance = Math.round(18000 + rand() * 40000);
  const allocation = [
    { label: "US Stocks", value: 45 },
    { label: "Bonds", value: 20 },
    { label: "Real Estate", value: 15 },
    { label: "Crypto", value: 10 },
    { label: "Cash", value: 10 },
  ];
  const history = [];
  let v = balance * 0.82;
  const months = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];
  for (let i = 0; i < 12; i++) {
    v = v * (1 + (rand() - 0.42) * 0.06);
    history.push({ month: months[i], value: Math.round(v) });
  }
  history[11].value = balance;
  const change = Math.round(((balance - history[10].value) / history[10].value) * 1000) / 10;

  const transactions = [
    { id: "t0", type: "deposit", label: "Opening deposit", amount: Math.round(balance * 0.7), date: shiftDate(-118) },
    { id: "t1", type: "market", label: "Market movement", amount: Math.round(balance * 0.09), date: shiftDate(-64) },
    { id: "t2", type: "deposit", label: "Deposit — Linked bank", amount: Math.round(balance * 0.15), date: shiftDate(-21) },
    { id: "t3", type: "market", label: "Market movement", amount: Math.round(balance * 0.02), date: shiftDate(-3) },
  ];

  return { balance, allocation, history, change, transactions };
}

function shiftDate(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() + daysAgo);
  return d.toISOString();
}
function fmtDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

/* Small deterministic per-holding "today" move — illustrates that a real
   portfolio drifts up and down day to day, not a fixed guaranteed return. */
function dailyMoves(allocation, daySeed) {
  const rand = rngFrom(daySeed);
  return allocation.map((a) => ({ ...a, dayPct: Math.round((rand() - 0.48) * 240) / 100 }));
}

/* ---------------------------------------------------------------------- */
/* Allocation ring (signature element)                                    */
/* ---------------------------------------------------------------------- */
function AllocationRing({ data, size = 260, strokeWidth = 26, centerLabel, centerValue }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let acc = 0;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <g transform={`translate(${size / 2},${size / 2}) rotate(-90)`}>
          <circle r={radius} fill="none" stroke="rgba(243,238,223,0.08)" strokeWidth={strokeWidth} />
          {data.map((d, i) => {
            const frac = d.value / total;
            const dashArray = `${frac * circumference} ${circumference - frac * circumference}`;
            const dashOffset = -acc * circumference;
            acc += frac;
            return (
              <circle
                key={d.label}
                r={radius}
                fill="none"
                stroke={SLICE_COLORS[i % SLICE_COLORS.length]}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                style={{ transition: "stroke-dashoffset 1s ease, stroke-dasharray 1s ease" }}
              />
            );
          })}
        </g>
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {centerValue && <div className="cp-mono cp-text-cream" style={{ fontSize: size * 0.11, fontWeight: 600 }}>{centerValue}</div>}
        {centerLabel && <div className="cp-text-dim" style={{ fontSize: size * 0.045, marginTop: 4 }}>{centerLabel}</div>}
      </div>
    </div>
  );
}

function Legend({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="flex flex-col gap-2">
      {data.map((d, i) => (
        <div key={d.label} className="flex items-center gap-3 text-sm">
          <span style={{ width: 10, height: 10, borderRadius: 3, background: SLICE_COLORS[i % SLICE_COLORS.length], flexShrink: 0 }} />
          <span className="cp-text-cream" style={{ flex: 1 }}>{d.label}</span>
          <span className="cp-mono cp-text-dim">{Math.round((d.value / total) * 1000) / 10}%</span>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Landing page                                                           */
/* ---------------------------------------------------------------------- */
function Landing({ onSignIn, onGetStarted }) {
  const sample = [
    { label: "US Stocks", value: 45 },
    { label: "Bonds", value: 20 },
    { label: "Real Estate", value: 15 },
    { label: "Crypto", value: 10 },
    { label: "Cash", value: 10 },
  ];

  const features = [
    { icon: Wand2, title: "Auto-baked allocation", body: "Answer a few questions and Cash Pie assembles a diversified mix suited to your goals and timeline." },
    { icon: LineChartIcon, title: "Plain-language insights", body: "See exactly why your pie looks the way it does, in everyday language instead of jargon." },
    { icon: Sparkles, title: "Ask Cash Pie anytime", body: "Your built-in AI assistant explains your holdings, market terms, and what a move might mean for your mix." },
    { icon: ShieldCheck, title: "Built with care", body: "Clear disclosures, no hidden fees, and you're always one tap from a human if you need one." },
  ];

  const steps = [
    { n: "01", title: "Tell us your goal", body: "Retirement, a house, or just growing savings — your goal sets the recipe." },
    { n: "02", title: "We bake your pie", body: "A diversified mix of stocks, bonds, and more is allocated to match your goal and comfort with risk." },
    { n: "03", title: "Track and rebalance", body: "Watch your pie move with the market, and let Cash Pie nudge you when it's time to rebalance a slice." },
  ];

  return (
    <div className="cp-root min-h-screen">
      <nav className="max-w-6xl mx-auto flex items-center justify-between px-6 py-6">
        <div className="cp-display cp-text-cream text-2xl font-semibold tracking-tight">Cash Pie</div>
        <div className="flex items-center gap-3">
          <button onClick={onSignIn} className="cp-focus px-4 py-2 text-sm rounded-full cp-btn-outline transition-colors">Sign in</button>
          <button onClick={onGetStarted} className="cp-focus px-4 py-2 text-sm rounded-full cp-btn-gold font-medium transition-colors">Get started</button>
        </div>
      </nav>

      <header className="max-w-6xl mx-auto px-6 pt-10 pb-20 grid md:grid-cols-2 gap-12 items-center">
        <div className="cp-rise">
          <div className="cp-text-gold cp-mono text-xs tracking-widest uppercase mb-4">Investing, sliced simple</div>
          <h1 className="cp-display text-5xl md:text-6xl leading-[1.05] font-semibold cp-text-cream mb-6">
            Grow a pie<br/>worth waiting for.
          </h1>
          <p className="cp-text-dim text-lg max-w-md mb-8 leading-relaxed">
            Cash Pie splits your money into a diversified mix built around your goals, then keeps you fluent in what every slice is doing — with an AI assistant on call.
          </p>
          <div className="flex items-center gap-4">
            <button onClick={onGetStarted} className="cp-focus px-6 py-3 rounded-full cp-btn-gold font-medium transition-colors">Start your pie</button>
            <button onClick={onSignIn} className="cp-focus px-6 py-3 rounded-full cp-btn-outline transition-colors">I have an account</button>
          </div>
        </div>
        <div className="cp-rise flex items-center justify-center gap-8" style={{ animationDelay: "0.15s" }}>
          <AllocationRing data={sample} size={260} centerLabel="sample pie" centerValue="$25,400" />
          <Legend data={sample} />
        </div>
      </header>

      <section className="cp-bg-ink2 border-y cp-border-line py-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="cp-display text-3xl cp-text-cream mb-2">Four slices, one pie</h2>
          <p className="cp-text-dim mb-12 max-w-lg">Everything Cash Pie does is in service of one thing: making your money easier to understand and grow.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f, i) => (
              <div key={f.title} className="cp-card rounded-2xl p-6 cp-rise" style={{ animationDelay: `${i * 0.08}s`, borderTop: `3px solid ${SLICE_COLORS[i]}` }}>
                <f.icon size={22} className="cp-text-gold mb-4" />
                <div className="cp-text-cream font-semibold mb-2">{f.title}</div>
                <div className="cp-text-dim text-sm leading-relaxed">{f.body}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="cp-display text-3xl cp-text-cream mb-12">How your pie gets made</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((s) => (
            <div key={s.n}>
              <div className="cp-mono cp-text-gold text-sm mb-3">{s.n}</div>
              <div className="cp-text-cream font-semibold text-lg mb-2">{s.title}</div>
              <div className="cp-text-dim text-sm leading-relaxed">{s.body}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="cp-bg-ink2 border-t cp-border-line py-16">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="cp-display text-2xl cp-text-cream mb-1">Ready to start baking?</div>
            <div className="cp-text-dim text-sm">Set up a demo pie in under a minute.</div>
          </div>
          <button onClick={onGetStarted} className="cp-focus px-6 py-3 rounded-full cp-btn-gold font-medium transition-colors">Get started</button>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 py-10">
        <p className="cp-text-dim text-xs leading-relaxed max-w-2xl">
          Cash Pie is a prototype interface for demonstration purposes only. It does not hold real funds, is not a registered broker-dealer or investment adviser, and nothing here is financial advice. Deposits and withdrawals in this demo are simulated — no real payment or bank information is collected or transmitted. Market movement shown is randomly generated for illustration and is not a promise of any return. Account data is stored locally for testing and is not secure.
        </p>
      </footer>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Auth                                                                    */
/* ---------------------------------------------------------------------- */
function Auth({ mode, setMode, onAuthed, onBack }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password || (mode === "signup" && !name)) {
      setError("Please fill in every field.");
      return;
    }
    setBusy(true);
    const users = await loadUsers();
    const key = email.trim().toLowerCase();

    if (mode === "signup") {
      if (users[key]) {
        setError("An account with that email already exists.");
        setBusy(false);
        return;
      }
      const portfolio = makePortfolio(key.length * 97 + 13);
      users[key] = { name, email: key, password, portfolio, linkedAccount: { label: "Cash Pie Checking", last4: "4471" } };
      await saveUsers(users);
      await saveSession(key);
      setBusy(false);
      onAuthed(users[key]);
    } else {
      const u = users[key];
      if (!u || u.password !== password) {
        setError("Email or password doesn't match our records.");
        setBusy(false);
        return;
      }
      await saveSession(key);
      setBusy(false);
      onAuthed(u);
    }
  };

  return (
    <div className="cp-root min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm cp-rise">
        <button onClick={onBack} className="cp-focus cp-text-dim text-sm mb-8 hover:cp-text-gold">&larr; Back to Cash Pie</button>
        <div className="cp-display text-3xl cp-text-cream mb-1">{mode === "signup" ? "Start your pie" : "Welcome back"}</div>
        <div className="cp-text-dim text-sm mb-8">{mode === "signup" ? "Takes about a minute." : "Sign in to see your pie."}</div>

        <form onSubmit={submit} className="flex flex-col gap-4">
          {mode === "signup" && (
            <label className="flex flex-col gap-1.5">
              <span className="cp-text-dim text-xs uppercase tracking-wide">Name</span>
              <div className="cp-input rounded-xl flex items-center gap-2 px-3 py-2.5">
                <UserIcon size={16} className="cp-text-dim" />
                <input value={name} onChange={(e) => setName(e.target.value)} className="bg-transparent flex-1 outline-none text-sm" placeholder="Jordan Lee" />
              </div>
            </label>
          )}
          <label className="flex flex-col gap-1.5">
            <span className="cp-text-dim text-xs uppercase tracking-wide">Email</span>
            <div className="cp-input rounded-xl flex items-center gap-2 px-3 py-2.5">
              <Mail size={16} className="cp-text-dim" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-transparent flex-1 outline-none text-sm" placeholder="you@example.com" />
            </div>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="cp-text-dim text-xs uppercase tracking-wide">Password</span>
            <div className="cp-input rounded-xl flex items-center gap-2 px-3 py-2.5">
              <Lock size={16} className="cp-text-dim" />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="bg-transparent flex-1 outline-none text-sm" placeholder="••••••••" />
            </div>
          </label>

          {error && <div className="cp-text-berry text-sm">{error}</div>}

          <button type="submit" disabled={busy} className="cp-focus cp-btn-gold rounded-full py-2.5 font-medium mt-2 flex items-center justify-center gap-2 transition-colors disabled:opacity-60">
            {busy && <Loader2 size={16} className="animate-spin" />}
            {mode === "signup" ? "Create account" : "Sign in"}
          </button>
        </form>

        <div className="cp-text-dim text-sm mt-6 text-center">
          {mode === "signup" ? (
            <>Already have a pie? <button onClick={() => setMode("signin")} className="cp-focus cp-text-gold">Sign in</button></>
          ) : (
            <>New here? <button onClick={() => setMode("signup")} className="cp-focus cp-text-gold">Create an account</button></>
          )}
        </div>
        <p className="cp-text-dim text-xs mt-8 leading-relaxed opacity-70">
          Demo only — data is stored locally for testing, not securely. Don't use a real password.
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Cash Pie AI assistant panel                                            */
/* ---------------------------------------------------------------------- */
function CashPieChat({ user, open, onClose }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: `Hi ${user.name.split(" ")[0]}, I'm Cash Pie. I can see your pie is ${user.portfolio.allocation[0].value}% US stocks, ${user.portfolio.allocation[1].value}% bonds, and a few other slices. Ask me about your allocation, a market term, or how rebalancing works.` },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, busy]);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setBusy(true);

    const portfolioSummary = user.portfolio.allocation.map((a) => `${a.label} ${a.value}%`).join(", ");
    const systemPrompt = `You are "Cash Pie", a friendly, concise AI investing assistant built into the Cash Pie app for a logged-in client named ${user.name}.
Their current demo portfolio: total balance $${user.portfolio.balance.toLocaleString()}, allocation: ${portfolioSummary}.
Style: warm, plain language, short paragraphs, occasional light use of the "pie/slice" metaphor since that's the brand — don't overdo it.
Rules: You are not a licensed financial advisor and this is not personalized financial advice. You can explain investing concepts, define terms, help the client understand their own allocation, and discuss general, widely-held principles (e.g. diversification, risk/time horizon tradeoffs, why returns fluctuate day to day). For anything that sounds like a request for a specific buy/sell/allocate decision, give general educational context and clearly recommend they consult a licensed financial advisor before acting. Never suggest that returns are guaranteed or fixed. Keep replies under ~150 words unless asked for more detail.`;

    try {
      // Calls our own backend (Firebase Cloud Function), which holds the
      // real Anthropic API key server-side. See /functions/index.js.
      const response = await fetch("/api/cashpie-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system: systemPrompt,
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await response.json();
      const textOut = (data.content || []).map((b) => b.text || "").join("\n").trim() || "Sorry, I didn't catch that — could you try again?";
      setMessages((m) => [...m, { role: "assistant", content: textOut }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: "I'm having trouble connecting right now. Please try again in a moment." }]);
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" style={{ background: "rgba(19,36,32,0.5)" }} onClick={onClose}>
      <div className="cp-root w-full max-w-sm h-full cp-bg-ink2 flex flex-col border-l cp-border-line cp-rise" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b cp-border-line">
          <div className="flex items-center gap-3">
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Sparkles size={16} color={COLORS.ink} />
            </div>
            <div>
              <div className="cp-text-cream font-semibold text-sm">Cash Pie assistant</div>
              <div className="cp-text-dim text-xs">Not financial advice</div>
            </div>
          </div>
          <button onClick={onClose} className="cp-focus cp-text-dim hover:cp-text-gold"><X size={20} /></button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
          {messages.map((m, i) => (
            <div key={i} className={`max-w-[85%] text-sm leading-relaxed px-4 py-2.5 rounded-2xl ${m.role === "user" ? "self-end cp-btn-gold" : "self-start cp-card cp-text-cream"}`}>
              {m.content}
            </div>
          ))}
          {busy && (
            <div className="self-start cp-card cp-text-dim text-sm px-4 py-2.5 rounded-2xl flex items-center gap-2">
              <Loader2 size={14} className="animate-spin" /> thinking…
            </div>
          )}
        </div>

        <div className="px-4 py-4 border-t cp-border-line flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Ask about your pie…"
            className="cp-input flex-1 rounded-full px-4 py-2.5 text-sm outline-none"
          />
          <button onClick={send} disabled={busy} className="cp-focus cp-btn-gold rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0 disabled:opacity-60">
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Overview tab                                                           */
/* ---------------------------------------------------------------------- */
function OverviewTab({ user, liveBalance, todaysMoves }) {
  const { allocation, history } = user.portfolio;
  const change = user.portfolio.change;
  const up = change >= 0;

  return (
    <>
      <div className="cp-rise mb-2">
        <div className="cp-text-dim text-sm">Total balance</div>
        <div className="flex items-end gap-4 flex-wrap">
          <div className="cp-mono cp-display cp-text-cream text-5xl font-semibold">
            ${liveBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
          <div className={`flex items-center gap-1 text-sm mb-2 ${up ? "cp-text-sage" : "cp-text-berry"}`}>
            {up ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
            {Math.abs(change)}% this month
          </div>
          <span className="cp-tick cp-text-dim text-xs mb-2">● live market simulation</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6 mt-8">
        <div className="lg:col-span-3 cp-card rounded-2xl p-6 cp-rise">
          <div className="cp-text-cream font-semibold mb-4">Performance, last 12 months</div>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={history} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={COLORS.line} />
                <XAxis dataKey="month" stroke={COLORS.creamDim} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={COLORS.creamDim} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} width={48} />
                <Tooltip
                  contentStyle={{ background: COLORS.ink, border: `1px solid ${COLORS.line}`, borderRadius: 10, color: COLORS.cream, fontSize: 13 }}
                  formatter={(v) => [`$${v.toLocaleString()}`, "Balance"]}
                />
                <Line type="monotone" dataKey="value" stroke={COLORS.gold} strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="cp-text-dim text-xs mt-3">Simulated for demonstration — not a real market feed or a promise of returns.</p>
        </div>

        <div className="lg:col-span-2 cp-card rounded-2xl p-6 flex flex-col items-center cp-rise" style={{ animationDelay: "0.1s" }}>
          <div className="cp-text-cream font-semibold self-start mb-4">Your allocation</div>
          <AllocationRing data={allocation} size={190} strokeWidth={20} centerLabel="allocated" centerValue={`$${Math.round(liveBalance).toLocaleString()}`} />
          <div className="w-full mt-6">
            <Legend data={allocation} />
          </div>
        </div>
      </div>

      <div className="cp-card rounded-2xl p-6 mt-6 cp-rise" style={{ animationDelay: "0.15s" }}>
        <div className="flex items-center justify-between mb-4">
          <div className="cp-text-cream font-semibold">Holdings</div>
          <div className="cp-text-dim text-xs">Today's move</div>
        </div>
        <div className="flex flex-col divide-y cp-border-line">
          {todaysMoves.map((a, i) => (
            <div key={a.label} className="flex items-center justify-between py-3 text-sm">
              <div className="flex items-center gap-3">
                <span style={{ width: 10, height: 10, borderRadius: 3, background: SLICE_COLORS[i % SLICE_COLORS.length] }} />
                <span className="cp-text-cream">{a.label}</span>
              </div>
              <div className="flex items-center gap-6">
                <span className={`cp-mono text-xs ${a.dayPct >= 0 ? "cp-text-sage" : "cp-text-berry"}`}>
                  {a.dayPct >= 0 ? "+" : ""}{a.dayPct}%
                </span>
                <span className="cp-text-dim w-10 text-right">{a.value}%</span>
                <span className="cp-mono cp-text-cream w-24 text-right">${Math.round((a.value / 100) * liveBalance).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------------- */
/* Transfers tab (fully simulated — no real payment info collected)       */
/* ---------------------------------------------------------------------- */
function TransfersTab({ user, onTransact }) {
  const [mode, setMode] = useState("deposit"); // deposit | withdraw
  const [amount, setAmount] = useState("");
  const [step, setStep] = useState("form"); // form | processing | done
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    setError("");
    const val = Number(amount);
    if (!val || val <= 0) {
      setError("Enter an amount greater than $0.");
      return;
    }
    if (mode === "withdraw" && val > user.portfolio.balance) {
      setError("That's more than your current balance.");
      return;
    }
    setStep("processing");
    setTimeout(() => {
      onTransact(mode, val);
      setStep("done");
    }, 1100);
  };

  const reset = () => {
    setAmount("");
    setStep("form");
  };

  return (
    <div className="max-w-lg cp-rise">
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => { setMode("deposit"); reset(); }}
          className={`cp-focus flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-medium transition-colors ${mode === "deposit" ? "cp-btn-gold" : "cp-btn-outline"}`}
        >
          <ArrowDownToLine size={15} /> Deposit
        </button>
        <button
          onClick={() => { setMode("withdraw"); reset(); }}
          className={`cp-focus flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-medium transition-colors ${mode === "withdraw" ? "cp-btn-gold" : "cp-btn-outline"}`}
        >
          <ArrowUpFromLine size={15} /> Withdraw
        </button>
      </div>

      {step === "form" && (
        <form onSubmit={submit} className="cp-card rounded-2xl p-6 flex flex-col gap-4">
          <div className="cp-text-dim text-xs uppercase tracking-wide">Amount</div>
          <div className="cp-input rounded-xl flex items-center gap-2 px-4 py-3">
            <span className="cp-text-dim cp-mono">$</span>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
              placeholder="0.00"
              className="bg-transparent flex-1 outline-none cp-mono text-lg"
              inputMode="decimal"
            />
          </div>

          <div className="cp-text-dim text-xs uppercase tracking-wide mt-2">{mode === "deposit" ? "From" : "To"}</div>
          <div className="cp-card rounded-xl px-4 py-3 flex items-center gap-3">
            <Landmark size={18} className="cp-text-gold" />
            <div className="flex-1">
              <div className="cp-text-cream text-sm">{user.linkedAccount?.label || "Cash Pie Checking"}</div>
              <div className="cp-text-dim text-xs">•••• {user.linkedAccount?.last4 || "4471"} (simulated demo account)</div>
            </div>
            <ChevronRight size={16} className="cp-text-dim" />
          </div>

          {error && <div className="cp-text-berry text-sm">{error}</div>}

          <button type="submit" className="cp-focus cp-btn-gold rounded-full py-3 font-medium mt-2 transition-colors">
            {mode === "deposit" ? "Deposit funds" : "Withdraw funds"}
          </button>
          <p className="cp-text-dim text-xs leading-relaxed">
            This is a simulated transfer for demo purposes. No real bank connection, card, or account number is collected — this only updates your demo balance.
          </p>
        </form>
      )}

      {step === "processing" && (
        <div className="cp-card rounded-2xl p-10 flex flex-col items-center text-center gap-3">
          <Loader2 size={28} className="animate-spin cp-text-gold" />
          <div className="cp-text-cream font-medium">Processing your {mode}…</div>
          <div className="cp-text-dim text-sm">Simulated — nothing real is being transferred.</div>
        </div>
      )}

      {step === "done" && (
        <div className="cp-card rounded-2xl p-10 flex flex-col items-center text-center gap-3">
          <CheckCircle2 size={32} className="cp-text-sage" />
          <div className="cp-text-cream font-medium text-lg">
            {mode === "deposit" ? "Deposit" : "Withdrawal"} of ${Number(amount).toLocaleString()} complete
          </div>
          <div className="cp-text-dim text-sm">Your demo balance has been updated.</div>
          <button onClick={reset} className="cp-focus cp-btn-outline rounded-full px-5 py-2 text-sm mt-3 transition-colors">Make another transfer</button>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Activity tab                                                           */
/* ---------------------------------------------------------------------- */
function ActivityTab({ transactions }) {
  const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
  const iconFor = (type) => {
    if (type === "deposit") return <ArrowDownToLine size={16} className="cp-text-sage" />;
    if (type === "withdraw") return <ArrowUpFromLine size={16} className="cp-text-berry" />;
    return <LineChartIcon size={16} className="cp-text-gold" />;
  };
  return (
    <div className="cp-card rounded-2xl p-6 max-w-2xl cp-rise">
      <div className="cp-text-cream font-semibold mb-4">Activity</div>
      <div className="flex flex-col divide-y cp-border-line">
        {sorted.map((t) => (
          <div key={t.id} className="flex items-center justify-between py-3.5 text-sm">
            <div className="flex items-center gap-3">
              <div className="cp-bg-ink2" style={{ width: 34, height: 34, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${COLORS.line}` }}>
                {iconFor(t.type)}
              </div>
              <div>
                <div className="cp-text-cream">{t.label}</div>
                <div className="cp-text-dim text-xs">{fmtDate(t.date)}</div>
              </div>
            </div>
            <span className={`cp-mono ${t.amount >= 0 ? "cp-text-sage" : "cp-text-berry"}`}>
              {t.amount >= 0 ? "+" : "-"}${Math.abs(Math.round(t.amount)).toLocaleString()}
            </span>
          </div>
        ))}
        {sorted.length === 0 && <div className="cp-text-dim text-sm py-6 text-center">No activity yet.</div>}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Settings tab                                                           */
/* ---------------------------------------------------------------------- */
function SettingsTab({ user, onLogOut }) {
  return (
    <div className="max-w-lg flex flex-col gap-6 cp-rise">
      <div className="cp-card rounded-2xl p-6">
        <div className="cp-text-cream font-semibold mb-4">Profile</div>
        <div className="flex flex-col gap-3 text-sm">
          <div className="flex justify-between"><span className="cp-text-dim">Name</span><span className="cp-text-cream">{user.name}</span></div>
          <div className="flex justify-between"><span className="cp-text-dim">Email</span><span className="cp-text-cream">{user.email}</span></div>
        </div>
      </div>
      <div className="cp-card rounded-2xl p-6">
        <div className="cp-text-cream font-semibold mb-4">Linked account</div>
        <div className="flex items-center gap-3">
          <Landmark size={18} className="cp-text-gold" />
          <div>
            <div className="cp-text-cream text-sm">{user.linkedAccount?.label || "Cash Pie Checking"}</div>
            <div className="cp-text-dim text-xs">•••• {user.linkedAccount?.last4 || "4471"} (simulated demo account)</div>
          </div>
        </div>
      </div>
      <div className="cp-card rounded-2xl p-6">
        <div className="cp-text-cream font-semibold mb-3">Session</div>
        <button onClick={onLogOut} className="cp-focus flex items-center gap-2 px-4 py-2 text-sm rounded-full cp-btn-outline transition-colors">
          <LogOut size={14} /> Log out
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Dashboard                                                               */
/* ---------------------------------------------------------------------- */
function Dashboard({ user, setUser, onLogOut }) {
  const [chatOpen, setChatOpen] = useState(false);
  const [tab, setTab] = useState("overview");
  const [liveBalance, setLiveBalance] = useState(user.portfolio.balance);

  useEffect(() => { setLiveBalance(user.portfolio.balance); }, [user.portfolio.balance]);

  // Cosmetic live-market tick — small non-persisted wobble so the number feels alive.
  useEffect(() => {
    const id = setInterval(() => {
      setLiveBalance((v) => {
        const wobble = v * (Math.random() - 0.5) * 0.0009;
        return Math.max(0, v + wobble);
      });
    }, 2500);
    return () => clearInterval(id);
  }, []);

  const todaysMoves = dailyMoves(user.portfolio.allocation, new Date().toDateString().length * 31 + user.email.length);

  const handleTransact = async (mode, amount) => {
    const delta = mode === "deposit" ? amount : -amount;
    const newBalance = Math.max(0, user.portfolio.balance + delta);
    const tx = {
      id: `t${Date.now()}`,
      type: mode,
      label: mode === "deposit" ? "Deposit — Linked bank" : "Withdrawal — Linked bank",
      amount: delta,
      date: new Date().toISOString(),
    };
    const updatedUser = {
      ...user,
      portfolio: {
        ...user.portfolio,
        balance: newBalance,
        transactions: [...user.portfolio.transactions, tx],
      },
    };
    setUser(updatedUser);
    const users = await loadUsers();
    users[user.email] = updatedUser;
    await saveUsers(users);
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: Home },
    { id: "transfers", label: "Transfers", icon: ArrowDownToLine },
    { id: "activity", label: "Activity", icon: History },
    { id: "settings", label: "Settings", icon: SettingsIcon },
  ];

  return (
    <div className="cp-root min-h-screen">
      <nav className="max-w-6xl mx-auto flex items-center justify-between px-6 py-6">
        <div className="cp-display cp-text-cream text-2xl font-semibold tracking-tight">Cash Pie</div>
        <div className="flex items-center gap-4">
          <span className="cp-text-dim text-sm hidden sm:inline">{user.name}</span>
          <button onClick={onLogOut} className="cp-focus flex items-center gap-2 px-4 py-2 text-sm rounded-full cp-btn-outline transition-colors">
            <LogOut size={14} /> Log out
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 flex items-center gap-6 border-b cp-border-line mb-8">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`cp-focus flex items-center gap-2 pb-3 text-sm font-medium transition-colors cp-tab ${tab === t.id ? "cp-tab-active" : ""}`}
          >
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      <main className="max-w-6xl mx-auto px-6 pb-24">
        {tab === "overview" && <OverviewTab user={user} liveBalance={liveBalance} todaysMoves={todaysMoves} />}
        {tab === "transfers" && <TransfersTab user={user} onTransact={handleTransact} />}
        {tab === "activity" && <ActivityTab transactions={user.portfolio.transactions} />}
        {tab === "settings" && <SettingsTab user={user} onLogOut={onLogOut} />}
      </main>

      <button
        onClick={() => setChatOpen(true)}
        className="cp-focus fixed bottom-6 right-6 cp-btn-gold rounded-full px-5 py-3.5 flex items-center gap-2 font-medium shadow-lg transition-colors"
      >
        <Sparkles size={16} /> Ask Cash Pie
      </button>

      <CashPieChat user={user} open={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* App shell                                                               */
/* ---------------------------------------------------------------------- */
export default function App() {
  const [view, setView] = useState("landing"); // landing | auth | dashboard
  const [authMode, setAuthMode] = useState("signup");
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    (async () => {
      const email = await loadSession();
      if (email) {
        const users = await loadUsers();
        if (users[email]) {
          setUser(users[email]);
          setView("dashboard");
        }
      }
      setCheckingSession(false);
    })();
  }, []);

  const handleAuthed = (u) => {
    setUser(u);
    setView("dashboard");
  };

  const handleLogOut = async () => {
    await saveSession(null);
    setUser(null);
    setView("landing");
  };

  if (checkingSession) {
    return (
      <div className="cp-root min-h-screen flex items-center justify-center">
        <GlobalStyle />
        <Loader2 className="animate-spin cp-text-gold" size={28} />
      </div>
    );
  }

  return (
    <>
      <GlobalStyle />
      {view === "landing" && (
        <Landing
          onSignIn={() => { setAuthMode("signin"); setView("auth"); }}
          onGetStarted={() => { setAuthMode("signup"); setView("auth"); }}
        />
      )}
      {view === "auth" && (
        <Auth mode={authMode} setMode={setAuthMode} onAuthed={handleAuthed} onBack={() => setView("landing")} />
      )}
      {view === "dashboard" && user && (
        <Dashboard user={user} setUser={setUser} onLogOut={handleLogOut} />
      )}
    </>
  );
}
