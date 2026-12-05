import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { useAuth } from "../AuthProvider";
import { assetUrl, cdnImage } from "@/lib/api";

const logo = assetUrl(cdnImage("site/ev-logo.png"));

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const from = (location.state as { from?: string } | null)?.from || "/admin";
  if (user) return <Navigate to={from} replace />;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-[hsl(220_20%_96%)] px-4">
      <div className="pointer-events-none absolute -left-32 -top-32 h-[34rem] w-[34rem] rounded-full bg-emerald-300/40 blur-3xl animate-float" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[36rem] w-[36rem] rounded-full bg-cyan-300/40 blur-3xl animate-float [animation-delay:-5s]" />
      <div className="pointer-events-none absolute bottom-10 left-1/4 h-72 w-72 rounded-full bg-lime-200/40 blur-3xl" />

      <form onSubmit={submit} className="glass-strong relative w-full max-w-sm rounded-5xl p-8 animate-fade-up">
        <div className="flex flex-col items-center text-center">
          <span className="grid h-16 w-16 place-items-center rounded-3xl bg-white shadow-md ring-1 ring-black/5">
            <img src={logo} alt="" className="h-11 w-11 object-contain" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">Sign in to Trideva</h1>
          <p className="mt-1 text-sm text-muted-foreground">Admin console</p>
        </div>

        <div className="mt-8 space-y-3">
          <input
            className="glass-input h-12"
            type="email"
            placeholder="Email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
          <div className="relative">
            <input
              className="glass-input h-12 pr-11"
              type={show ? "text" : "password"}
              placeholder="Password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-black/5" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && <p className="mt-3 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">{error}</p>}

        <button type="submit" disabled={busy} className="btn-primary mt-6 w-full py-3">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
          {busy ? "Signing in…" : "Sign in"}
        </button>

        <p className="mt-6 text-center text-xs text-muted-foreground">Protected area · Authorised personnel only</p>
      </form>
    </div>
  );
}
