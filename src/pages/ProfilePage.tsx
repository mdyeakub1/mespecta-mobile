import { FormEvent, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { LogOut, Shield, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { useToast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { initials } from "@/lib/utils";
import { mespectaApi } from "@/api/mespectaApi";
import { useAuthStore } from "@/store/authStore";

export function ProfilePage() {
  const navigate = useNavigate();
  const showToast = useToast((state) => state.show);
  const logout = useAuthStore((state) => state.logout);
  const { data: user, isLoading } = useQuery({ queryKey: ["me"], queryFn: mespectaApi.me });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });

  const passwordMutation = useMutation({
    mutationFn: () => mespectaApi.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword }),
    onSuccess: () => {
      showToast("Password updated", "success");
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
    },
  });

  const submitPassword = (event: FormEvent) => {
    event.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      showToast("Passwords do not match", "error");
      return;
    }
    passwordMutation.mutate();
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      <AppHeader title="Profile" subtitle="Account and security" />
      <div className="space-y-5 px-5">
        {isLoading || !user ? (
          <Skeleton className="h-44" />
        ) : (
          <Card className="p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-[28px] bg-primary text-2xl font-black text-white">
                {initials(user.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xl font-black text-slate-950">{user.name}</p>
                <p className="mt-1 truncate text-sm font-semibold text-slate-500">{user.email}</p>
                <p className="mt-2 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-primary">{user.role}</p>
              </div>
            </div>
            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                <UserRound size={18} /> {user.department ?? "Production"}
              </div>
            </div>
          </Card>
        )}

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Shield className="text-primary" size={21} />
            <h2 className="text-lg font-black">Change Password</h2>
          </div>
          <form onSubmit={submitPassword} className="mt-4 space-y-3">
            <Input type="password" placeholder="Current password" value={passwords.currentPassword} onChange={(event) => setPasswords((current) => ({ ...current, currentPassword: event.target.value }))} />
            <Input type="password" placeholder="New password" value={passwords.newPassword} onChange={(event) => setPasswords((current) => ({ ...current, newPassword: event.target.value }))} />
            <Input type="password" placeholder="Confirm password" value={passwords.confirmPassword} onChange={(event) => setPasswords((current) => ({ ...current, confirmPassword: event.target.value }))} />
            <Button className="w-full" disabled={passwordMutation.isPending}>
              {passwordMutation.isPending ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </Card>

        <Button variant="danger" size="lg" className="w-full" onClick={handleLogout}>
          <LogOut size={20} /> Logout
        </Button>
      </div>
    </>
  );
}
