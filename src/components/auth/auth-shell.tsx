import Link from "next/link";
import { ReactNode } from "react";
import { ArrowLeft, CheckCircle2, Sparkles, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  footer?: ReactNode;
  children: ReactNode;
};

const launchPoints = [
  "Unified posting and scheduling",
  "Cross-platform notifications and inbox",
  "Forge AI-assisted captions and ideas",
];

export function AuthShell({
  eyebrow,
  title,
  description,
  footer,
  children,
}: AuthShellProps) {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between lg:hidden">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-bg">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="font-display text-xl font-semibold tracking-tight">
            Creator<span className="gradient-text">Forge</span>
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <Badge variant="gradient" className="px-3 py-1 text-xs">
          <Sparkles className="mr-1.5 h-3 w-3" />
          {eyebrow}
        </Badge>
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white">{title}</h1>
          <p className="max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
      </div>

      <div className="space-y-3 rounded-3xl border border-foreground/10 bg-foreground/[0.03] p-5">
        {launchPoints.map((item) => (
          <div key={item} className="flex items-center gap-3 text-sm text-slate-300">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>{item}</span>
          </div>
        ))}
      </div>

      {children}

      {footer ? <div>{footer}</div> : null}
    </div>
  );
}
