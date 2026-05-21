import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/Toast";
import { useAuthStore } from "@/store/authStore";

export function LoginPage() {
  const navigate = useNavigate();
  const showToast = useToast((state) => state.show);
  const login = useAuthStore((state) => state.login);
  const [username, setUsername] = useState("marco.bellini@mespecta.local");
  const [password, setPassword] = useState("production");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await login(username, password, remember);
      showToast("Session started", "success");
      navigate("/", { replace: true });
    } catch (error) {
      showToast("Real API login failed. Check your email and password.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[100svh] bg-slate-950 px-5 text-white">
      <div className="mx-auto flex min-h-[100svh] max-w-md flex-col justify-between py-8 safe-top safe-bottom">
        <section>
          <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-8">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary shadow-soft">
              <ShieldCheck size={32} />
            </div>
            <h1 className="mt-8 text-4xl font-black tracking-normal">Mespecta</h1>
            <p className="mt-3 max-w-xs text-base font-medium leading-6 text-slate-300">
              Mobile production tracking for leather manufacturing teams.
            </p>
          </motion.div>
        </section>

        <form onSubmit={onSubmit} className="rounded-[28px] bg-white p-4 text-slate-950 shadow-native">
          <div className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">Email</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <Input className="pl-12" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
              </div>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">Password</span>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <Input
                  className="pl-12 pr-12"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-slate-500 active:bg-slate-100"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </label>
            <label className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
              <span className="text-sm font-bold text-slate-700">Remember me</span>
              <input checked={remember} onChange={(event) => setRemember(event.target.checked)} type="checkbox" className="h-5 w-5 accent-blue-600" />
            </label>
            <Button className="w-full" size="lg" disabled={loading}>
              {loading ? "Authenticating..." : "Login"}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
