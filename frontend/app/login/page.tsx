
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase-browser";

function RulvoLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        className={compact ? "h-9 w-9" : "h-11 w-11"}
        fill="none"
      >
        <rect x="2" y="2" width="44" height="44" rx="14" fill="#F4C84A" />
        <path
          d="M15 31V17.5C15 15.57 16.57 14 18.5 14H28"
          stroke="#171717"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M18 25.5L23 30.5L34 18.5"
          stroke="#171717"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="33.5" cy="14.5" r="3.5" fill="#171717" />
      </svg>

      <span className="text-[25px] font-semibold tracking-[-0.07em] text-[#171717]">
        rulvo<span className="text-[#C69A18]">.</span>
      </span>
    </div>
  );
}

function FeatureMark() {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F8EEC9] text-[#80620C]">
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none">
        <path
          d="M4.5 10.2L8.2 13.7L15.5 6.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function EyeIcon({ visible }: { visible: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {visible ? (
        <>
          <path d="M3 3L21 21" />
          <path d="M10.6 10.6a2 2 0 002.8 2.8" />
          <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.1-2.3 3.1" />
          <path d="M6.2 6.2C3.9 7.6 2.7 9.7 2.5 12c.7 2 4.1 7 9.5 7 1.4 0 2.7-.3 3.8-.9" />
        </>
      ) : (
        <>
          <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );
}

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();

  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  const [loading, setLoading] = useState(false);

  function switchMode(nextMode: boolean) {
    setIsSignup(nextMode);
    setMessage("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (isSignup) {
        if (password !== confirmPassword) {
          throw new Error("Your passwords do not match.");
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: {
              full_name: fullName.trim(),
              company_name: companyName.trim(),
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          router.replace("/");
          router.refresh();
        } else {
          setMessageType("success");
          setMessage(
            "Your account has been created. Check your inbox to verify your email before signing in."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;

        router.replace("/");
        router.refresh();
      }
    } catch (error) {
      setMessageType("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Authentication failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F6F1] text-[#171717]">
      <div className="mx-auto grid min-h-screen w-full max-w-[1440px] lg:grid-cols-[1.02fr_0.98fr]">

        {/* Brand and Welcome Panel */}
        <section className="relative hidden overflow-hidden px-12 py-10 lg:flex lg:flex-col xl:px-20">
          <div className="absolute -left-36 top-48 h-[440px] w-[440px] rounded-full border border-[#E9E4D7]" />
          <div className="absolute -left-20 top-64 h-[310px] w-[310px] rounded-full border border-[#E9E4D7]" />
          <div className="absolute bottom-[-170px] right-[-120px] h-[430px] w-[430px] rounded-full bg-[#F3E8C2]/60 blur-3xl" />

          <div className="relative z-10">
            <RulvoLogo />
          </div>

          <div className="relative z-10 my-auto max-w-xl pb-12">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#E8E2D4] bg-white/70 px-3.5 py-2 text-xs font-medium text-[#6B6250]">
              <span className="h-2 w-2 rounded-full bg-[#D6A91F]" />
              Financial control for autonomous AI
            </div>

            <h1 className="max-w-lg text-5xl font-semibold leading-[1.08] tracking-[-0.055em] xl:text-[64px]">
              Let your agents
              <br />
              act. Keep control
              <br />
              of every{" "}
              <span className="relative inline-block">
                spend.
                <span className="absolute bottom-1 left-0 -z-10 h-3 w-full bg-[#F4D875]" />
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-7 text-[#777365]">
              Give autonomous agents room to work with clear spending rules,
              transaction limits and human oversight.
            </p>

            <div className="mt-11 space-y-4">
              {[
                ["Set boundaries", "Control budgets, limits and allowed merchants."],
                ["Review decisions", "Keep approval and transaction activity visible."],
                ["Stay in control", "Pause agents and manage their access when needed."],
              ].map(([title, description]) => (
                <div key={title} className="flex items-start gap-3.5">
                  <FeatureMark />
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-1 text-sm text-[#817D70]">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-[#E8E3D8] pt-5 text-xs text-[#969183]">
            <span>Rulvo · Agent spending control</span>
            <span>Built for teams building with AI</span>
          </div>
        </section>

        {/* Authentication Panel */}
        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:bg-white lg:px-12 xl:px-20">
          <div className="w-full max-w-[440px]">

            <div className="mb-10 lg:hidden">
              <RulvoLogo />
            </div>

            {/* Welcome Heading */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#A1842B]">
                {isSignup ? "Get started" : "Welcome back"}
              </p>

              <h2 className="text-[34px] font-semibold tracking-[-0.045em]">
                {isSignup ? "Create your workspace" : "Sign in to Rulvo"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#858174]">
                {isSignup
                  ? "Set up your account to start managing your AI agents."
                  : "Access your workspace and manage your AI agents."}
              </p>
            </div>

            {/* Sign In / Create Account Tabs */}
            <div className="mb-7 grid grid-cols-2 rounded-xl bg-[#F3F1EA] p-1">
              <button
                type="button"
                onClick={() => switchMode(false)}
                className={`rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  !isSignup
                    ? "bg-white text-[#171717] shadow-sm"
                    : "text-[#817D72] hover:text-[#34322C]"
                }`}
              >
                Sign in
              </button>

              <button
                type="button"
                onClick={() => switchMode(true)}
                className={`rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  isSignup
                    ? "bg-white text-[#171717] shadow-sm"
                    : "text-[#817D72] hover:text-[#34322C]"
                }`}
              >
                Create account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Full Name */}
              {isSignup && (
                <>
                  <div>
                    <label htmlFor="fullName" className="mb-2 block text-sm font-medium text-[#454239]">
                      Full name
                    </label>

                    <input
                      id="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      maxLength={80}
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="Your name"
                      className="h-12 w-full rounded-xl border border-[#E7E4DC] bg-white px-4 text-sm outline-none transition placeholder:text-[#B0ADA4] focus:border-[#C8A338] focus:ring-4 focus:ring-[#F4EAC8]/60"
                    />
                  </div>

                  {/* Company Name */}
                  <div>
                    <label htmlFor="companyName" className="mb-2 block text-sm font-medium text-[#454239]">
                      Company or organization (Optional)
                    </label>

                    <input
                      id="companyName"
                      type="text"
                      autoComplete="organization"
                      maxLength={100}
                      value={companyName}
                      onChange={(event) => setCompanyName(event.target.value)}
                      placeholder="Your company name"
                      className="h-12 w-full rounded-xl border border-[#E7E4DC] bg-white px-4 text-sm outline-none transition placeholder:text-[#B0ADA4] focus:border-[#C8A338] focus:ring-4 focus:ring-[#F4EAC8]/60"
                    />
                  </div>
                </>
              )}

              {/* Email */}
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#454239]">
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Email ID"
                  className="h-12 w-full rounded-xl border border-[#E7E4DC] bg-white px-4 text-sm outline-none transition placeholder:text-[#B0ADA4] focus:border-[#C8A338] focus:ring-4 focus:ring-[#F4EAC8]/60"
                />
              </div>

              {/* Password with Eye Toggle */}
              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#454239]">
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isSignup ? "new-password" : "current-password"}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="h-12 w-full rounded-xl border border-[#E7E4DC] bg-white px-4 pr-12 text-sm outline-none transition placeholder:text-[#B0ADA4] focus:border-[#C8A338] focus:ring-4 focus:ring-[#F4EAC8]/60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-[#817D72] hover:text-[#171717]"
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>
              </div>

              {/* Confirm Password with Eye Toggle */}
              {isSignup && (
                <div>
                  <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-[#454239]">
                    Confirm password
                  </label>

                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder="Confirm your password"
                      className="h-12 w-full rounded-xl border border-[#E7E4DC] bg-white px-4 pr-12 text-sm outline-none transition placeholder:text-[#B0ADA4] focus:border-[#C8A338] focus:ring-4 focus:ring-[#F4EAC8]/60"
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((previous) => !previous)}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      aria-pressed={showConfirmPassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-[#817D72] hover:text-[#171717]"
                    >
                      <EyeIcon visible={showConfirmPassword} />
                    </button>
                  </div>
                </div>
              )}

              {/* Success / Error Message */}
              {message && (
                <div
                  role="status"
                  className={`rounded-xl border px-4 py-3 text-sm leading-6 ${
                    messageType === "success"
                      ? "border-[#D9E8D7] bg-[#F2F8F0] text-[#426A3E]"
                      : "border-[#F0D9D4] bg-[#FFF5F2] text-[#A34F42]"
                  }`}
                >
                  {message}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex h-12 w-full items-center justify-center rounded-xl bg-[#F1C94D] px-4 text-sm font-semibold text-[#211D12] shadow-[0_5px_14px_rgba(193,151,31,0.16)] transition hover:bg-[#E9BD37] focus:outline-none focus:ring-4 focus:ring-[#F4EAC8] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "Please wait..."
                  : isSignup
                    ? "Create your account"
                    : "Sign in"}

                {!loading && (
                  <svg viewBox="0 0 20 20" className="ml-2 h-4 w-4" fill="none">
                    <path
                      d="M4 10H16M10.5 4.5L16 10L10.5 15.5"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            </form>

            {/* Switch Authentication Mode */}
            <p className="mt-7 text-center text-sm text-[#858174]">
              {isSignup ? "Already have an account?" : "New to Rulvo?"}{" "}
              <button
                type="button"
                onClick={() => switchMode(!isSignup)}
                className="font-semibold text-[#7B611A] underline-offset-4 hover:underline"
              >
                {isSignup ? "Sign in" : "Create an account"}
              </button>
            </p>

            {/* Footer */}
            <p className="mt-10 text-center text-xs leading-5 text-[#AAA69B]">
              By continuing, you agree to use Rulvo responsibly.
              <br />
              Your account details are handled securely.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
