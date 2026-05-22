import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";

export function PageHeader({ title, subtitle, back }: { title: string; subtitle?: string; back?: boolean }) {
  const navigate = useNavigate();

  return (
    <header className="mb-5 flex items-center gap-3">
      {back ? (
        <Button type="button" variant="secondary" size="sm" className="h-10 w-10 rounded-full p-0" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
      ) : null}
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-black tracking-normal">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
      </div>
    </header>
  );
}
