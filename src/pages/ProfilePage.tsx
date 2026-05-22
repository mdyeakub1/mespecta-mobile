import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, KeyRound, LogOut, UserRound } from "lucide-react";
import { userApi } from "@/api/endpoints";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuthStore } from "@/stores/authStore";

export function ProfilePage() {
  const logout = useAuthStore((state) => state.logout);
  const userQuery = useQuery({ queryKey: ["me"], queryFn: userApi.me });

  return (
    <div>
      <PageHeader title="Profile" subtitle="Worker account and security" />
      <Card className="mb-4">
        {userQuery.isLoading ? (
          <Skeleton className="h-24" />
        ) : (
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary text-white">
              <UserRound className="h-8 w-8" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-xl font-black">{userQuery.data?.fullName ?? "Mespecta Worker"}</h2>
              <p className="mt-1 truncate text-sm text-muted">{userQuery.data?.email ?? userQuery.data?.username}</p>
              <p className="mt-1 text-xs font-bold uppercase text-primary">{userQuery.data?.role ?? "Craftsman"}</p>
            </div>
          </div>
        )}
      </Card>

      <Link to="/profile/change-password">
        <Card className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-black">Change Password</h2>
              <p className="text-sm text-muted">Update account security</p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-muted" />
        </Card>
      </Link>

      <Button
        variant="danger"
        className="w-full"
        onClick={async () => {
          await logout();
          window.location.href = "/login";
        }}
      >
        <LogOut className="h-4 w-4" />
        Logout
      </Button>
    </div>
  );
}
