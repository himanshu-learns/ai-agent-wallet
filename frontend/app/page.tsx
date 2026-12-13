 "use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "../lib/supabase-browser";
import type { Transaction } from "../lib/transactionLedger";

type Agent = {
  id: number;
  name: string;
  balance: number;
  dailyLimit: number;
  transactionLimit: number;
  active: boolean;
  spentToday: number;
};

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

const dateLabel = (value: string | Date) =>
  new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });

function Icon({
  name,
  size = 18,
}: {
  name: "grid" | "bot" | "activity" | "shield" | "plus" | "arrow" | "refresh" | "logout" | "wallet" | "clock" | "check" | "close" | "copy" | "key" | "menu";
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
    bot: <><rect x="4" y="7" width="16" height="13" rx="3" /><path d="M12 3v4M9 13h.01M15 13h.01M9 17h6" /><path d="M2 12h2M20 12h2" /></>,
    activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
    shield: <><path d="M12 3 20 6v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6l8-3Z" /><path d="m9 12 2 2 4-4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.5-3" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    wallet: <><rect x="3" y="5" width="18" height="15" rx="2.5" /><path d="M3 9h18M16 14h2" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    key: <><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M16 7l2 2M18 5l2 2" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

function SectionTitle({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9a8e77]">{eyebrow}</p>}
        <h2 className="text-xl font-semibold tracking-tight text-[#24231f] sm:text-2xl">{title}</h2>
        {description && <p className="mt-1.5 text-sm text-[#817b70]">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export default function Home() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newAgentApiKey, setNewAgentApiKey] = useState<string | null>(null);
  const [apiKeyAction, setApiKeyAction] = useState<"created" | "rotated">("created");
  const [isCreatingAgent, setIsCreatingAgent] = useState(false);
  const [createAgentError, setCreateAgentError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [balance, setBalance] = useState("100");
  const [dailyLimit, setDailyLimit] = useState("20");
  const [transactionLimit, setTransactionLimit] = useState("5");
  const [paymentMerchant, setPaymentMerchant] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [selectedAgentId, setSelectedAgentId] = useState(0);
  const [selectedMerchants, setSelectedMerchants] = useState<string[]>(["OpenAI API", "AWS"]);
  const [paymentResult, setPaymentResult] = useState<{ approved: boolean; reason: string } | null>(null);
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [busyAgentId, setBusyAgentId] = useState<number | null>(null);
  const [busyTransactionId, setBusyTransactionId] = useState<number | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [transactionFilter, setTransactionFilter] = useState("All");
  const [notice, setNotice] = useState<string | null>(null);
  const paymentAttemptRef = useRef<{ fingerprint: string; key: string } | null>(null);

  const loadData = useCallback(async (quiet = false) => {
    if (quiet) setIsRefreshing(true);
    else setIsLoading(true);
    setLoadError(null);
    try {
      const [agentResponse, transactionResponse] = await Promise.all([
        fetch("/api/agents"),
        fetch("/api/transactions"),
      ]);
      const [agentData, transactionData] = await Promise.all([
        agentResponse.json(),
        transactionResponse.json(),
      ]);
      if (!agentResponse.ok) throw new Error(agentData.reason || agentData.error || "Could not load agents.");
      if (!transactionResponse.ok) throw new Error(transactionData.reason || transactionData.error || "Could not load transactions.");
      const nextAgents = Array.isArray(agentData.agents) ? agentData.agents : [];
      setAgents(nextAgents);
      setTransactions(Array.isArray(transactionData.transactions) ? transactionData.transactions : []);
      setSelectedAgentId((current) =>
        nextAgents.some((agent: Agent) => agent.id === current) ? current : nextAgents[0]?.id ?? 0
      );
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to load dashboard data.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setIsMounted(true);
    void loadData();
  }, [loadData]);

  const totalBalance = agents.reduce((total, agent) => total + agent.balance, 0);
  const totalSpending = agents.reduce((total, agent) => total + agent.spentToday, 0);
  const activeAgents = agents.filter((agent) => agent.active).length;
  const pendingTransactions = transactions.filter((transaction) => transaction.status === "Pending");
  const filteredTransactions = useMemo(
    () => transactionFilter === "All" ? transactions : transactions.filter((item) => item.status === transactionFilter),
    [transactions, transactionFilter]
  );
  const spendRatio = agents.reduce((sum, agent) => sum + (agent.dailyLimit > 0 ? Math.min(agent.spentToday / agent.dailyLimit, 1) : 0), 0);
  const avgSpendRatio = agents.length ? Math.round((spendRatio / agents.length) * 100) : 0;

  async function handleLogout() {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      setNotice("Logout failed. Please try again.");
      return;
    }
    window.location.href = "/login";
  }

  async function createAgent() {
    setCreateAgentError(null);
    if (!name.trim()) {
      setCreateAgentError("Agent name is required.");
      return;
    }
    setIsCreatingAgent(true);
    try {
      const response = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          balance: Number(balance),
          dailyLimit: Number(dailyLimit),
          transactionLimit: Number(transactionLimit),
          allowedMerchants: selectedMerchants,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setCreateAgentError(data.reason || data.error || "Failed to create agent.");
        return;
      }
      setAgents((current) => [...current, data.agent]);
      setSelectedAgentId(data.agent.id);
      setApiKeyAction("created");
      setNewAgentApiKey(data.apiKey);
      setName("");
      setBalance("100");
      setDailyLimit("20");
      setTransactionLimit("5");
      setSelectedMerchants(["OpenAI API", "AWS"]);
      setShowCreateForm(false);
      setNotice("Agent created. Copy its API key before closing this notice.");
    } catch {
      setCreateAgentError("Unable to connect. Please try again.");
    } finally {
      setIsCreatingAgent(false);
    }
  }

  async function toggleAgent(agentId: number) {
    setBusyAgentId(agentId);
    try {
      const response = await fetch("/api/agents/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.reason || "Could not update agent status.");
      if (data.agent) {
        setAgents((current) => current.map((agent) => agent.id === data.agent.id ? { ...agent, active: data.agent.active } : agent));
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not update agent status.");
    } finally {
      setBusyAgentId(null);
    }
  }

  async function rotateAgentKey(agentId: number) {
    if (!window.confirm("Rotating this API key will immediately invalidate the old key. Continue?")) return;
    setBusyAgentId(agentId);
    try {
      const response = await fetch("/api/agents/rotate-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.reason || "Failed to rotate API key.");
      setApiKeyAction("rotated");
      setNewAgentApiKey(data.apiKey);
      setNotice("API key rotated. Copy the new key now; it will not be shown again.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong while rotating the API key.");
    } finally {
      setBusyAgentId(null);
    }
  }

  async function revokeAgentKey(agentId: number) {
    if (!window.confirm("Revoking this API key will permanently disable it. Continue?")) return;
    setBusyAgentId(agentId);
    try {
      const response = await fetch("/api/agents/revoke-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.reason || "Failed to revoke API key.");
      setNotice("API key revoked successfully.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong while revoking the API key.");
    } finally {
      setBusyAgentId(null);
    }
  }

  async function requestPayment() {
    const agent = agents.find((item) => item.id === selectedAgentId);
    if (!agent) {
      setPaymentResult({ approved: false, reason: "Create an agent before requesting a payment." });
      return;
    }
    if (!paymentMerchant.trim() || !Number.isFinite(Number(paymentAmount)) || Number(paymentAmount) <= 0) {
      setPaymentResult({ approved: false, reason: "Enter a merchant and a valid amount greater than zero." });
      return;
    }
    const fingerprint = JSON.stringify({ agentId: agent.id, merchant: paymentMerchant.trim(), amount: Number(paymentAmount) });
    if (!paymentAttemptRef.current || paymentAttemptRef.current.fingerprint !== fingerprint) {
      paymentAttemptRef.current = { fingerprint, key: crypto.randomUUID() };
    }
    setIsSubmittingPayment(true);
    try {
      const response = await fetch("/api/dashboard-payments", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": paymentAttemptRef.current.key },
        body: JSON.stringify({ agentId: agent.id, merchant: paymentMerchant.trim(), amount: Number(paymentAmount) }),
      });
      const data = await response.json();
      setPaymentResult({ approved: Boolean(data.approved), reason: data.reason || (response.ok ? "Request processed." : "Payment request failed.") });
      if (data.transaction) {
        setTransactions((current) => [data.transaction, ...current]);
        paymentAttemptRef.current = null;
      }
      if (data.approved && data.agent) {
        setAgents((current) => current.map((item) => item.id === data.agent.id ? { ...item, balance: data.agent.balance, spentToday: data.agent.spentToday } : item));
      }
    } catch {
      setPaymentResult({ approved: false, reason: "Unable to connect to payment API. Retry the same request safely." });
    } finally {
      setIsSubmittingPayment(false);
    }
  }

  async function reviewPayment(transactionId: number, action: "approve" | "reject") {
    setBusyTransactionId(transactionId);
    try {
      const response = await fetch(action === "approve" ? "/api/approve" : "/api/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.reason || `Unable to ${action} payment.`);
      if (data.transaction) {
        setTransactions((current) => current.map((item) => item.id === data.transaction.id ? data.transaction : item));
      }
      if (data.agent) {
        setAgents((current) => current.map((item) => item.id === data.agent.id ? { ...item, balance: data.agent.balance, spentToday: data.agent.spentToday } : item));
      }
      setPaymentResult(null);
      setNotice(action === "approve" ? "Payment approved." : "Payment rejected.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : `Unable to ${action} payment.`);
    } finally {
      setBusyTransactionId(null);
    }
  }

  async function copyApiKey() {
    if (!newAgentApiKey) return;
    try {
      await navigator.clipboard.writeText(newAgentApiKey);
      setNotice("API key copied to clipboard.");
    } catch {
      setNotice("Clipboard access unavailable. Select and copy the key manually.");
    }
  }

  const navItems = [
    { label: "Overview", icon: "grid" as const, target: "#overview" },
    { label: "AI agents", icon: "bot" as const, target: "#agents" },
    { label: "Payment controls", icon: "wallet" as const, target: "#payment" },
    { label: "Activity", icon: "activity" as const, target: "#activity" },
    { label: "Security", icon: "shield" as const, target: "#security" },
  ];

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-[#24231f]">
      <div className="flex min-h-screen">
        <aside className={`${mobileNavOpen ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-[#e9e4d8] bg-[#fbfaf6] px-5 py-6 transition-transform duration-200 lg:static lg:translate-x-0`}>
          <a href="#overview" className="flex items-center gap-3 px-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[#f4d34f] text-[#28251b]"><Icon name="wallet" size={21} /></span>
            <span><span className="block text-[15px] font-bold tracking-tight">agentwallet</span><span className="block text-[10px] font-medium tracking-[0.14em] text-[#9a927f]">CONTROL LAYER</span></span>
          </a>

          <div className="mt-10 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#aaa18f]">Workspace</div>
          <nav className="mt-3 space-y-1">
            {navItems.map((item, index) => (
              <a key={item.label} href={item.target} onClick={() => setMobileNavOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${index === 0 ? "bg-[#f4d34f] text-[#29261c]" : "text-[#777164] hover:bg-[#f1eee6] hover:text-[#29261c]"}`}>
                <Icon name={item.icon} size={17} />{item.label}
              </a>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-[#e9e4d8] bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-semibold"><span className="h-2 w-2 rounded-full bg-[#d4a900]" /> Sandbox environment</div>
            <p className="mt-2 text-[11px] leading-5 text-[#8b8477]">Payments are simulated in your wallet ledger. No external funds are moved.</p>
          </div>
          <button onClick={handleLogout} className="mt-4 flex items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-medium text-[#817b70] hover:bg-[#f1eee6] hover:text-[#29261c]"><Icon name="logout" size={17} />Sign out</button>
        </aside>

        {mobileNavOpen && <button aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} className="fixed inset-0 z-30 bg-black/20 lg:hidden" />}

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-[#e9e4d8] bg-[#f7f5ef]/90 backdrop-blur-xl">
            <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8">
              <div className="flex items-center gap-3">
                <button onClick={() => setMobileNavOpen(true)} className="rounded-lg border border-[#e6e0d4] bg-white p-2 lg:hidden" aria-label="Open navigation"><Icon name="menu" /></button>
                <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a39a87]">Workspace / Overview</p><h1 className="mt-0.5 text-lg font-semibold tracking-tight">Your control center</h1></div>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <span className="hidden items-center gap-2 rounded-full border border-[#e6dfd0] bg-white px-3 py-2 text-[11px] font-semibold text-[#716b5f] sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-[#d4a900]" />Sandbox mode</span>
                <button onClick={() => void loadData(true)} disabled={isRefreshing} className="flex items-center gap-2 rounded-xl border border-[#e6dfd0] bg-white px-3 py-2.5 text-xs font-semibold text-[#5f5a50] transition hover:bg-[#fdfcf8] disabled:opacity-50"><span className={isRefreshing ? "animate-spin" : ""}><Icon name="refresh" size={15} /></span><span className="hidden sm:inline">Refresh</span></button>
                <button onClick={handleLogout} className="rounded-xl bg-[#28271f] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#444136]">Sign out</button>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 sm:py-9">
            {notice && <div role="status" className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#eadb9d] bg-[#fff8d9] px-4 py-3 text-sm text-[#67551b]"><span>{notice}</span><button onClick={() => setNotice(null)} aria-label="Dismiss notice"><Icon name="close" size={16} /></button></div>}
            {loadError && <div role="alert" className="mb-5 flex flex-col gap-3 rounded-xl border border-[#e8c7bd] bg-[#fff0eb] p-4 text-sm text-[#984b38] sm:flex-row sm:items-center sm:justify-between"><span>{loadError}</span><button onClick={() => void loadData()} className="font-semibold underline">Try again</button></div>}

            <section id="overview" className="mb-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#a49a85]">Monday starts with clarity</p><h2 className="mt-2 max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-[40px]">Give your agents room to act.<br className="hidden sm:block" /><span className="text-[#9b8d62]">Keep spending in control.</span></h2><p className="mt-3 max-w-xl text-sm leading-6 text-[#817b70]">One place to set budgets, approve payment requests and understand what your autonomous agents are spending.</p></div>
                <button onClick={() => { setShowCreateForm(true); setCreateAgentError(null); }} className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#f4d34f] px-5 py-3 text-sm font-bold text-[#29261c] shadow-[0_3px_0_#d7b83e] transition hover:-translate-y-0.5 hover:shadow-[0_5px_0_#d7b83e] sm:self-auto"><Icon name="plus" size={17} /> Create an agent</button>
              </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-[#e9e4d8] bg-white p-5"><div className="flex items-center justify-between"><span className="text-xs font-medium text-[#898274]">Total wallet balance</span><span className="rounded-lg bg-[#f8f5e9] p-2 text-[#8f7a2e]"><Icon name="wallet" /></span></div><p className="mt-4 text-[30px] font-semibold tracking-tight">{money(totalBalance)}</p><p className="mt-1 text-[11px] text-[#aaa294]">Across all your agents</p></div>
              <div className="rounded-2xl border border-[#e9e4d8] bg-white p-5"><div className="flex items-center justify-between"><span className="text-xs font-medium text-[#898274]">Active agents</span><span className="rounded-lg bg-[#eef5e9] p-2 text-[#64804d]"><Icon name="bot" /></span></div><p className="mt-4 text-[30px] font-semibold tracking-tight">{activeAgents}<span className="ml-2 text-base font-medium text-[#aaa294]">/ {agents.length}</span></p><p className="mt-1 text-[11px] text-[#aaa294]">Currently authorized to act</p></div>
              <div className="rounded-2xl border border-[#e9e4d8] bg-white p-5"><div className="flex items-center justify-between"><span className="text-xs font-medium text-[#898274]">Today's spending</span><span className="rounded-lg bg-[#f5f0e8] p-2 text-[#8b7552]"><Icon name="activity" /></span></div><p className="mt-4 text-[30px] font-semibold tracking-tight">{money(totalSpending)}</p><p className="mt-1 text-[11px] text-[#aaa294]">Recorded in the sandbox ledger</p></div>
              <div className="rounded-2xl border border-[#e9e4d8] bg-[#292820] p-5 text-white"><div className="flex items-center justify-between"><span className="text-xs font-medium text-[#c5c0ae]">Daily limit utilization</span><span className="rounded-lg bg-white/10 p-2 text-[#f4d34f]"><Icon name="activity" /></span></div><p className="mt-4 text-[30px] font-semibold tracking-tight">{avgSpendRatio}%</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-[#f4d34f] transition-all" style={{ width: `${avgSpendRatio}%` }} /></div><p className="mt-2 text-[11px] text-[#c5c0ae]">Average per-agent daily limit used</p></div>
            </section>

            {newAgentApiKey && <section className="mt-6 rounded-2xl border border-[#e7d58a] bg-[#fff9df] p-5 sm:p-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8e7621]">One-time secret</p><h3 className="mt-1 text-lg font-semibold text-[#39321c]">{apiKeyAction === "created" ? "Agent created successfully" : "API key rotated successfully"}</h3><p className="mt-1 text-sm text-[#81734a]">Copy this key now. It will not be shown again.</p></div><button onClick={() => setNewAgentApiKey(null)} aria-label="Dismiss API key" className="self-end rounded-lg p-2 text-[#81734a] hover:bg-[#f5edc9] sm:self-start"><Icon name="close" /></button></div><div className="mt-4 flex flex-col gap-2 sm:flex-row"><code className="min-w-0 flex-1 break-all rounded-xl border border-[#e8dcae] bg-white px-4 py-3 text-xs text-[#4b432d]">{newAgentApiKey}</code><button onClick={() => void copyApiKey()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#292820] px-4 py-3 text-xs font-bold text-white"><Icon name="copy" size={15} />Copy API key</button></div></section>}

            {showCreateForm && <section className="mt-7 rounded-2xl border border-[#e6dfd0] bg-white p-5 shadow-sm sm:p-7"><div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a49a85]">New workspace identity</p><h3 className="mt-1 text-xl font-semibold">Create an AI agent</h3><p className="mt-1 text-sm text-[#817b70]">Set its initial budget and spending permissions.</p></div><button onClick={() => setShowCreateForm(false)} className="rounded-lg p-2 text-[#817b70] hover:bg-[#f5f2eb]" aria-label="Close form"><Icon name="close" /></button></div>
              {createAgentError && <p role="alert" className="mt-4 rounded-lg bg-[#fff0eb] px-3 py-2 text-sm text-[#984b38]">{createAgentError}</p>}
              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <label className="text-xs font-semibold text-[#625d53]">Agent name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Research agent" className="mt-2 w-full rounded-xl border border-[#e7e1d6] bg-[#fcfbf8] px-3.5 py-3 text-sm font-normal outline-none transition focus:border-[#c4a62f]" /></label>
                <label className="text-xs font-semibold text-[#625d53]">Initial balance ($)<input type="number" min="0" value={balance} onChange={(e) => setBalance(e.target.value)} className="mt-2 w-full rounded-xl border border-[#e7e1d6] bg-[#fcfbf8] px-3.5 py-3 text-sm font-normal outline-none focus:border-[#c4a62f]" /></label>
                <label className="text-xs font-semibold text-[#625d53]">Daily limit ($)<input type="number" min="0" value={dailyLimit} onChange={(e) => setDailyLimit(e.target.value)} className="mt-2 w-full rounded-xl border border-[#e7e1d6] bg-[#fcfbf8] px-3.5 py-3 text-sm font-normal outline-none focus:border-[#c4a62f]" /></label>
                <label className="text-xs font-semibold text-[#625d53]">Per-transaction limit ($)<input type="number" min="0" value={transactionLimit} onChange={(e) => setTransactionLimit(e.target.value)} className="mt-2 w-full rounded-xl border border-[#e7e1d6] bg-[#fcfbf8] px-3.5 py-3 text-sm font-normal outline-none focus:border-[#c4a62f]" /></label>
              </div>
              <div className="mt-5"><p className="text-xs font-semibold text-[#625d53]">Allowed merchants</p><div className="mt-2 flex flex-wrap gap-2">{["OpenAI API", "AWS"].map((merchant) => <label key={merchant} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${selectedMerchants.includes(merchant) ? "border-[#ddc45c] bg-[#fff9df] text-[#5b4d1b]" : "border-[#e7e1d6] text-[#817b70]"}`}><input type="checkbox" checked={selectedMerchants.includes(merchant)} onChange={(event) => setSelectedMerchants((current) => event.target.checked ? [...current, merchant] : current.filter((item) => item !== merchant))} className="accent-[#b89a27]" />{merchant}</label>)}</div></div>
              <div className="mt-6 flex flex-wrap gap-2"><button onClick={() => void createAgent()} disabled={isCreatingAgent} className="rounded-xl bg-[#f4d34f] px-5 py-3 text-xs font-bold text-[#29261c] disabled:opacity-50">{isCreatingAgent ? "Creating agent…" : "Create agent"}</button><button onClick={() => setShowCreateForm(false)} className="rounded-xl border border-[#e7e1d6] px-5 py-3 text-xs font-semibold text-[#716b5f]">Cancel</button></div>
            </section>}

            <section id="agents" className="mt-10">
              <SectionTitle eyebrow="Your workforce" title="AI agents" description="Manage each agent's budget, permissions and access keys." action={<span className="rounded-full border border-[#e6dfd0] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#817b70]">{agents.length} total</span>} />
              {isLoading ? <div className="rounded-2xl border border-[#e9e4d8] bg-white p-8 text-center text-sm text-[#8b8477]">Loading your agents…</div> : agents.length === 0 ? <div className="rounded-2xl border border-dashed border-[#dcd4c4] bg-white px-5 py-12 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f8f1d5] text-[#8d772b]"><Icon name="bot" size={22} /></div><h3 className="mt-4 font-semibold">Your first agent starts here</h3><p className="mx-auto mt-1 max-w-sm text-sm text-[#8b8477]">Create an agent, give it a controlled budget and decide which merchants it can request payments from.</p><button onClick={() => setShowCreateForm(true)} className="mt-5 rounded-xl bg-[#f4d34f] px-4 py-2.5 text-xs font-bold">Create your first agent</button></div> : <div className="grid gap-4 xl:grid-cols-2">{agents.map((agent) => <article key={agent.id} className="rounded-2xl border border-[#e9e4d8] bg-white p-5 transition hover:border-[#d9c982] sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#f5f1e5] text-[#8a783c]"><Icon name="bot" size={21} /></div><div><h3 className="font-semibold tracking-tight">{agent.name}</h3><p className="mt-0.5 text-[11px] text-[#aaa294]">Agent ID · {agent.id}</p></div></div><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-bold ${agent.active ? "bg-[#edf4e8] text-[#557446]" : "bg-[#f8ece8] text-[#a15c49]"}`}><span className={`h-1.5 w-1.5 rounded-full ${agent.active ? "bg-[#6f9957]" : "bg-[#c27660]"}`} />{agent.active ? "Active" : "Paused"}</span></div>
                  <div className="mt-6 grid grid-cols-3 gap-2 border-y border-[#f0ede6] py-4"><div><p className="text-[10px] text-[#a49c8e]">Wallet balance</p><p className="mt-1 text-lg font-semibold">{money(agent.balance)}</p></div><div><p className="text-[10px] text-[#a49c8e]">Daily limit</p><p className="mt-1 text-lg font-semibold">{money(agent.dailyLimit)}</p></div><div><p className="text-[10px] text-[#a49c8e]">Per transaction</p><p className="mt-1 text-lg font-semibold">{money(agent.transactionLimit)}</p></div></div>
                  <div className="mt-4"><div className="mb-2 flex justify-between text-[10px]"><span className="text-[#8b8477]">Today's usage</span><span className="font-semibold text-[#5e594e]">{money(agent.spentToday)} / {money(agent.dailyLimit)}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-[#f0ede6]"><div className="h-full rounded-full bg-[#d8bb43]" style={{ width: `${agent.dailyLimit > 0 ? Math.min((agent.spentToday / agent.dailyLimit) * 100, 100) : 0}%` }} /></div></div>
                  <div className="mt-5 flex flex-wrap gap-2"><button disabled={busyAgentId === agent.id} onClick={() => void toggleAgent(agent.id)} className="rounded-lg bg-[#292820] px-3 py-2 text-[11px] font-semibold text-white disabled:opacity-50">{busyAgentId === agent.id ? "Working…" : agent.active ? "Pause agent" : "Activate agent"}</button><button disabled={busyAgentId === agent.id} onClick={() => void rotateAgentKey(agent.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-[#e7e1d6] px-3 py-2 text-[11px] font-semibold text-[#716b5f] hover:bg-[#faf8f2] disabled:opacity-50"><Icon name="key" size={13} />Rotate key</button><button disabled={busyAgentId === agent.id} onClick={() => void revokeAgentKey(agent.id)} className="rounded-lg border border-[#ead8d2] px-3 py-2 text-[11px] font-semibold text-[#a15c49] hover:bg-[#fff5f1] disabled:opacity-50">Revoke key</button></div>
                </article>)}</div>}
            </section>

            <section id="payment" className="mt-10 grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
              <div><SectionTitle eyebrow="Controlled spending" title="Request a payment" description="Run a sandbox payment request through your agent's wallet rules." /><div className="rounded-2xl border border-[#e9e4d8] bg-white p-5 sm:p-6"><div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-semibold text-[#625d53] sm:col-span-2">Choose agent<select value={selectedAgentId} onChange={(e) => setSelectedAgentId(Number(e.target.value))} disabled={!agents.length} className="mt-2 w-full rounded-xl border border-[#e7e1d6] bg-[#fcfbf8] px-3.5 py-3 text-sm font-normal outline-none focus:border-[#c4a62f]"><option value={0}>Select an agent</option>{agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}</select></label><label className="text-xs font-semibold text-[#625d53]">Merchant<input value={paymentMerchant} onChange={(e) => setPaymentMerchant(e.target.value)} placeholder="e.g. OpenAI API" className="mt-2 w-full rounded-xl border border-[#e7e1d6] bg-[#fcfbf8] px-3.5 py-3 text-sm font-normal outline-none focus:border-[#c4a62f]" /></label><label className="text-xs font-semibold text-[#625d53]">Amount (USD)<input type="number" min="0" step="0.01" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} placeholder="0.15" className="mt-2 w-full rounded-xl border border-[#e7e1d6] bg-[#fcfbf8] px-3.5 py-3 text-sm font-normal outline-none focus:border-[#c4a62f]" /></label></div><button onClick={() => void requestPayment()} disabled={isSubmittingPayment || !agents.length} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#f4d34f] px-5 py-3 text-xs font-bold text-[#29261c] disabled:opacity-50 sm:w-auto">{isSubmittingPayment ? "Checking wallet rules…" : "Submit payment request"}<Icon name="arrow" size={15} /></button>{paymentResult && <div role="status" className={`mt-4 rounded-xl border p-4 ${paymentResult.approved ? "border-[#d8e5ce] bg-[#f2f7ed]" : "border-[#ead8d2] bg-[#fff3ef]"}`}><p className={`text-xs font-bold ${paymentResult.approved ? "text-[#557446]" : "text-[#a15c49]"}`}>{paymentResult.approved ? "PAYMENT APPROVED" : "PAYMENT NOT APPROVED"}</p><p className="mt-1 text-sm text-[#6f695e]">{paymentResult.reason}</p></div>}<p className="mt-4 text-[10px] leading-5 text-[#a49c8e]">Sandbox simulation only. The request is evaluated against balance, merchant allowlist, agent status and spending limits.</p></div></div>

              <div><SectionTitle eyebrow="Human-in-the-loop" title="Pending approvals" description="Review requests that need a human decision." action={<span className="rounded-full bg-[#fff5d5] px-3 py-1.5 text-[11px] font-bold text-[#8a7020]">{pendingTransactions.length} waiting</span>} /><div className="overflow-hidden rounded-2xl border border-[#e9e4d8] bg-white">{pendingTransactions.length === 0 ? <div className="px-5 py-10 text-center"><div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5f1e5] text-[#8a783c]"><Icon name="check" /></div><p className="mt-3 text-sm font-semibold">You're all caught up</p><p className="mt-1 text-xs text-[#a49c8e]">No payment requests are waiting for approval.</p></div> : pendingTransactions.map((transaction) => <div key={transaction.id} className="flex flex-col gap-3 border-b border-[#f0ede6] p-4 last:border-0 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="truncate text-sm font-semibold">{transaction.merchant}</p><p className="mt-1 text-xs text-[#918a7d]">Transaction #{transaction.id} · {money(transaction.amount)}</p></div><div className="flex gap-2"><button disabled={busyTransactionId === transaction.id} onClick={() => void reviewPayment(transaction.id, "approve")} className="rounded-lg bg-[#eaf2e4] px-3 py-2 text-[11px] font-bold text-[#567447] disabled:opacity-50">Approve</button><button disabled={busyTransactionId === transaction.id} onClick={() => void reviewPayment(transaction.id, "reject")} className="rounded-lg border border-[#ead8d2] px-3 py-2 text-[11px] font-bold text-[#a15c49] disabled:opacity-50">Reject</button></div></div>)}</div></div>
            </section>

            <section id="activity" className="mt-10">
              <SectionTitle eyebrow="Audit trail" title="Recent activity" description="A transparent record of requests and their outcomes." action={<select value={transactionFilter} onChange={(e) => setTransactionFilter(e.target.value)} className="rounded-xl border border-[#e6dfd0] bg-white px-3 py-2 text-xs font-semibold text-[#716b5f] outline-none"><option>All</option><option>Approved</option><option>Pending</option><option>Rejected</option><option>Blocked</option></select>} />
              <div className="overflow-hidden rounded-2xl border border-[#e9e4d8] bg-white">
                {isLoading ? <p className="p-6 text-sm text-[#8b8477]">Loading activity…</p> : filteredTransactions.length === 0 ? <div className="px-5 py-12 text-center"><div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5f1e5] text-[#8a783c]"><Icon name="clock" /></div><p className="mt-3 text-sm font-semibold">No activity yet</p><p className="mt-1 text-xs text-[#a49c8e]">Payment requests will appear here.</p></div> : <><div className="hidden grid-cols-[1.4fr_1fr_0.8fr_0.7fr] gap-4 border-b border-[#f0ede6] bg-[#fcfbf8] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#a49c8e] sm:grid"><span>Merchant / reference</span><span>Date</span><span>Amount</span><span>Status</span></div>{filteredTransactions.map((transaction) => <div key={transaction.id} className="grid gap-2 border-b border-[#f0ede6] px-5 py-4 last:border-0 sm:grid-cols-[1.4fr_1fr_0.8fr_0.7fr] sm:items-center sm:gap-4"><div className="min-w-0"><p className="truncate text-sm font-semibold">{transaction.merchant}</p><p className="mt-0.5 text-[10px] text-[#aaa294]">Transaction #{transaction.id}</p></div><p className="text-xs text-[#817b70]">{isMounted ? dateLabel(transaction.createdAt) : "—"}</p><p className="text-sm font-semibold">{money(transaction.amount)}</p><span className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-bold ${transaction.status === "Approved" ? "bg-[#edf4e8] text-[#557446]" : transaction.status === "Pending" ? "bg-[#fff5d5] text-[#8a7020]" : transaction.status === "Blocked" || transaction.status === "Rejected" ? "bg-[#f8ece8] text-[#a15c49]" : "bg-[#f0eee9] text-[#777164]"}`}>{transaction.status}</span></div>)}</>}
              </div>
            </section>

            <section id="security" className="mt-8 rounded-2xl border border-[#e9e4d8] bg-[#eeece4] p-5 sm:p-6"><div className="flex flex-col gap-3 sm:flex-row sm:items-center"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-white text-[#80703a]"><Icon name="shield" size={21} /></div><div><h3 className="text-sm font-semibold">Security and control stay at the center</h3><p className="mt-1 max-w-3xl text-xs leading-5 text-[#817b70]">Agent API keys are managed separately from your account. Rotate a key to invalidate its previous value, revoke access when needed, and keep each agent constrained by its own configured limits and merchant permissions.</p></div></div></section>

            <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-[#e9e4d8] py-5 text-[10px] text-[#aaa294] sm:flex-row"><span>agentwallet · Financial control for autonomous AI agents</span><span>Sandbox environment · Simulated wallet ledger</span></footer>
          </div>
        </div>
      </div>
    </main>
  );
}
