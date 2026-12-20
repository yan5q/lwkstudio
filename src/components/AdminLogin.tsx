import { useState, type FormEvent } from "react";
import { adminLogin } from "@/lib/api";
import { SplitButton } from "@/components/brand";

/** /admin/login: email + password for the two managing directors. */
function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await adminLogin(email, password);
      window.location.href = "/admin";
    } catch (err) {
      setError(err instanceof Error && err.message !== "Invalid email or password" ? err.message : "Nesprávný e-mail nebo heslo.");
    } finally {
      setLoading(false);
    }
  };

  const field = "w-full border border-input-border bg-input px-3 py-2.5 text-sm text-foreground outline-none focus:border-foreground";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-sm border border-border bg-card p-8">
        <p className="label">Lowkey Studio · administrace</p>
        <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight">Přihlášení</h1>
        <form className="mt-8 space-y-4" onSubmit={submit}>
          {error && <p className="border border-destructive px-3 py-2 text-sm text-destructive" role="alert">{error}</p>}
          <label className="block">
            <span className="label">E-mail</span>
            <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={`mt-1.5 ${field}`} />
          </label>
          <label className="block">
            <span className="label">Heslo</span>
            <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={`mt-1.5 ${field}`} />
          </label>
          <SplitButton type="submit" disabled={loading} className="w-full">
            {loading ? "Přihlašuji…" : "Přihlásit"}
          </SplitButton>
        </form>
        <a href="/" className="mt-6 inline-block text-sm text-muted-foreground underline-offset-4 hover:underline">← Zpět na web</a>
      </div>
    </div>
  );
}

export default AdminLogin;
