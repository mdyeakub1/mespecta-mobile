import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  back?: boolean;
  action?: React.ReactNode;
}

export function AppHeader({ title, subtitle, back, action }: AppHeaderProps) {
  const navigate = useNavigate();

  return (
    <header className="safe-top sticky top-0 z-20 bg-background/90 px-5 pb-3 pt-3 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        {back ? (
          <Button variant="secondary" size="icon" onClick={() => navigate(-1)} aria-label="Back">
            <ChevronLeft size={22} />
          </Button>
        ) : null}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-bold tracking-normal text-slate-950">{title}</h1>
          {subtitle ? <p className="mt-0.5 truncate text-sm font-medium text-slate-500">{subtitle}</p> : null}
        </div>
        {action}
      </div>
    </header>
  );
}
