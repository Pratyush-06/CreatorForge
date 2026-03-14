import Link from "next/link";
import { ArrowRight, Construction } from "lucide-react";

interface ComingSoonProps {
  title: string;
  description: string;
  feature: string;
}

export default function ComingSoon({ title, description, feature }: ComingSoonProps) {
  return (
    <div className="flex min-h-full items-center justify-center p-8">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10">
          <Construction className="h-6 w-6 text-violet-400" />
        </div>
        <span className="inline-block rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-[11px] font-medium text-violet-300 mb-4">
          {feature}
        </span>
        <h2 className="font-display text-2xl font-semibold text-white">{title}</h2>
        <p className="mt-3 text-[14px] text-slate-400 leading-relaxed">{description}</p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-lg gradient-bg px-5 py-2.5 text-[13px] font-medium text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 transition-all"
        >
          Back to overview
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
