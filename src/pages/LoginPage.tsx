import { FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/stores/toastStore";

export function LoginPage() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const login = useAuthStore((state) => state.login);
  const pushToast = useToastStore((state) => state.push);
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  if (accessToken) return <Navigate to="/" replace />;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setIsLoading(true);
    try {
      await login(usernameOrEmail, password);
      pushToast({ kind: "success", title: "Welcome back", description: "Production floor is ready." });
      navigate("/", { replace: true });
    } catch {
      pushToast({ kind: "error", title: "Login failed", description: "Check your credentials and try again." });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-[430px] flex-col bg-background px-5 pb-8 pt-[calc(env(safe-area-inset-top)+28px)]">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex-1">
        <div className="mb-9">
          <img
            src="https://www.mespecta.com/cdn/shop/files/Mespecta_logo_black_Made_in_Italy_1.png"
            alt="Mespecta"
            className="mb-5 h-12 w-auto object-contain"
          />
          <h1 className="text-4xl font-black tracking-normal">Mespecta</h1>
          <p className="mt-2 text-base leading-6 text-muted">Secure mobile production tracking for leather manufacturing.</p>
        </div>

        <Card className="p-5">
          <form onSubmit={onSubmit} className="space-y-4">
            <Input
              label="Username or email"
              placeholder="worker@mespecta.com"
              autoComplete="username"
              value={usernameOrEmail}
              onChange={(event) => setUsernameOrEmail(event.target.value)}
              icon={<Mail className="h-5 w-5" />}
              required
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                icon={<LockKeyhole className="h-5 w-5" />}
                className="pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute bottom-3 right-3 rounded-full p-2 text-muted"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
              Log in
            </Button>
          </form>
        </Card>
      </motion.div>
      <p className="text-center text-xs font-medium text-muted">PWA-ready factory application</p>
    </div>
  );
}
