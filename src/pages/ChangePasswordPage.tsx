import { FormEvent, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { KeyRound } from "lucide-react";
import { authApi } from "@/api/endpoints";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useToastStore } from "@/stores/toastStore";

export function ChangePasswordPage() {
  const pushToast = useToastStore((state) => state.push);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const changePassword = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      pushToast({ kind: "success", title: "Password changed" });
    },
    onError: () => pushToast({ kind: "error", title: "Password update failed", description: "Check the fields and try again." }),
  });

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      pushToast({ kind: "error", title: "Passwords do not match" });
      return;
    }
    await changePassword.mutateAsync({ currentPassword, newPassword });
  }

  return (
    <form onSubmit={onSubmit}>
      <PageHeader title="Change password" subtitle="Update account security" back />
      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-primary" />
          <h2 className="font-black">Security</h2>
        </div>
        <Input label="Current Password" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
        <Input label="New Password" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required />
        <Input label="Confirm Password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
      </Card>
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[430px] bg-gradient-to-t from-background via-background px-4 pt-4 sticky-safe">
        <Button type="submit" size="lg" className="w-full" isLoading={changePassword.isPending}>
          Update Password
        </Button>
      </div>
    </form>
  );
}
