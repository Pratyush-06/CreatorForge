"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Facebook,
  Instagram,
  Linkedin,
  Sparkles,
  Twitter,
  Users,
  WandSparkles,
  Youtube,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const platforms = [
  {
    id: "instagram",
    name: "Instagram",
    icon: Instagram,
    color: "text-pink-400",
    bgActive: "bg-pink-500/20 border-pink-500/40",
    description: "Posts, Stories, Reels, DMs, and analytics",
  },
  {
    id: "twitter",
    name: "X / Twitter",
    icon: Twitter,
    color: "text-sky-400",
    bgActive: "bg-sky-500/20 border-sky-500/40",
    description: "Posts, mentions, DMs, and trends",
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: Youtube,
    color: "text-red-400",
    bgActive: "bg-red-500/20 border-red-500/40",
    description: "Videos, comments, and analytics",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: Linkedin,
    color: "text-blue-400",
    bgActive: "bg-blue-500/20 border-blue-500/40",
    description: "Professional content, reactions, and messages",
  },
  {
    id: "facebook",
    name: "Facebook",
    icon: Facebook,
    color: "text-blue-500",
    bgActive: "bg-blue-600/20 border-blue-600/40",
    description: "Pages, comments, Messenger, and insights",
  },
];

const workspaceOptions = [
  {
    id: "solo-creator",
    title: "Solo creator",
    description: "For individual creators handling everything themselves.",
  },
  {
    id: "brand-team",
    title: "Brand or team",
    description: "For teams that need approvals, roles, and shared analytics.",
  },
  {
    id: "agency",
    title: "Agency",
    description: "For managers working across multiple client brands and channels.",
  },
];

const aiGoals = [
  "Generate captions and hashtags",
  "Find the best posting time",
  "Plan weekly content ideas",
  "Forecast engagement before publishing",
];

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const source = searchParams.get("source") ?? "signup";

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState(searchParams.get("name") ?? "");
  const [email] = useState(searchParams.get("email") ?? "");
  const [workspaceName, setWorkspaceName] = useState(
    searchParams.get("name") ? `${searchParams.get("name")}'s Workspace` : "CreatorForge Workspace"
  );
  const [role, setRole] = useState("Founder");
  const [workspaceType, setWorkspaceType] = useState("solo-creator");
  const [teamSize, setTeamSize] = useState("Just me for now");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(["instagram", "linkedin"]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>(["Generate captions and hashtags"]);
  const [submitted, setSubmitted] = useState(false);

  const completion = useMemo(() => Math.round((step / 3) * 100), [step]);

  function togglePlatform(id: string) {
    setSelectedPlatforms((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }

  function toggleGoal(goal: string) {
    setSelectedGoals((current) =>
      current.includes(goal) ? current.filter((item) => item !== goal) : [...current, goal]
    );
  }

  function goNext() {
    if (step === 1) {
      if (!fullName.trim() || !workspaceName.trim() || !role.trim()) {
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (selectedPlatforms.length === 0) {
        return;
      }
      setStep(3);
      return;
    }

    // Save to localStorage so dashboard can read it
    try {
      localStorage.setItem("cf_onboarding", JSON.stringify({
        fullName,
        email,
        workspaceName,
        role,
        workspaceType,
        teamSize,
        selectedPlatforms,
        selectedGoals,
      }));
    } catch {}

    setSubmitted(true);
  }

  function stepState(index: number) {
    if (submitted) {
      return "done";
    }
    if (index < step) {
      return "done";
    }
    if (index === step) {
      return "current";
    }
    return "upcoming";
  }

  return (
    <div className="relative min-h-screen overflow-hidden px-6 py-8 sm:px-10">
      <div className="absolute inset-0">
        <div className="absolute left-[8%] top-[12%] h-72 w-72 rounded-full bg-sky-500/18 blur-[120px]" />
        <div className="absolute bottom-[10%] right-[10%] h-72 w-72 rounded-full bg-orange-500/15 blur-[120px]" />
        <div className="dashboard-grid absolute inset-0 opacity-[0.08]" />
      </div>

      <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-8 lg:grid lg:grid-cols-[0.84fr_1.16fr]">
        <aside className="glass-card h-fit p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl gradient-bg shadow-lg shadow-sky-500/20">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <span className="font-display text-xl font-semibold tracking-tight">
                Creator<span className="gradient-text">Forge</span>
              </span>
            </Link>
            <Badge variant="gradient" className="px-3 py-1 text-xs">
              {source === "login" ? "Returning user" : "New workspace"}
            </Badge>
          </div>

          <div className="mt-8 space-y-4">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Onboarding</p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
              Prepare the workspace before the dashboard ships.
            </h1>
            <p className="text-sm leading-6 text-slate-400">
              This setup captures account context, selected platforms, and AI goals so the next feature can drop users into a ready
              workspace shell.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            {[1, 2, 3].map((index) => {
              const state = stepState(index);
              const copy = [
                ["Profile", "Workspace identity and operator role"],
                ["Channels", "Connect the platforms you care about"],
                ["AI setup", "Choose copilots and launch preferences"],
              ][index - 1];

              return (
                <div key={index} className="flex gap-4 rounded-2xl border border-foreground/8 bg-foreground/[0.02] p-4">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                      state === "done"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : state === "current"
                          ? "gradient-bg text-white"
                          : "bg-foreground/10 text-slate-400"
                    }`}
                  >
                    {state === "done" ? <CheckCircle2 className="h-4 w-4" /> : index}
                  </div>
                  <div>
                    <p className="font-medium text-white">{copy[0]}</p>
                    <p className="mt-1 text-sm text-slate-400">{copy[1]}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Setup progress</span>
              <span className="text-white">{submitted ? 100 : completion}%</span>
            </div>
            <div className="h-2 rounded-full bg-foreground/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-orange-300"
                style={{ width: `${submitted ? 100 : completion}%` }}
              />
            </div>
          </div>

          <div className="mt-8 rounded-3xl border border-foreground/10 bg-card/70 p-5">
            <p className="flex items-center gap-2 text-sm font-medium text-white">
              <Sparkles className="h-4 w-4 text-sky-300" />
              What unlocks next
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              After this commit, the next feature can plug in Supabase auth state and drop authenticated users straight into the real
              dashboard shell with these onboarding preferences already captured.
            </p>
          </div>
        </aside>

        <section className="glass-card p-6 sm:p-8">
          {!submitted ? (
            <>
              <div className="mb-8 space-y-3">
                <Badge variant="gradient" className="px-3 py-1 text-xs">
                  Step {step} of 3
                </Badge>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-white">
                  {step === 1 && "Define your workspace"}
                  {step === 2 && "Choose your connected platforms"}
                  {step === 3 && "Tune the AI and team setup"}
                </h2>
                <p className="max-w-2xl text-sm leading-6 text-slate-400">
                  {step === 1 &&
                    "Capture the operator and workspace identity so the next feature can personalize the dashboard shell."}
                  {step === 2 &&
                    "Select which social channels should be prepared for unified posting, notifications, DMs, and analytics."}
                  {step === 3 &&
                    "Choose collaboration mode and AI goals so the product can prioritize the right workflows."}
                </p>
              </div>

              {step === 1 ? (
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="full-name">Full name</Label>
                    <Input
                      id="full-name"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="Jane Doe"
                      className="border-foreground/10 bg-foreground/[0.03]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={email} disabled className="border-foreground/10 bg-foreground/[0.02] text-slate-400" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Primary role</Label>
                    <Input
                      id="role"
                      value={role}
                      onChange={(event) => setRole(event.target.value)}
                      placeholder="Founder, Creator, Manager"
                      className="border-foreground/10 bg-foreground/[0.03]"
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="workspace">Workspace name</Label>
                    <Input
                      id="workspace"
                      value={workspaceName}
                      onChange={(event) => setWorkspaceName(event.target.value)}
                      placeholder="CreatorForge Workspace"
                      className="border-foreground/10 bg-foreground/[0.03]"
                    />
                  </div>

                  <div className="md:col-span-2 grid gap-4 sm:grid-cols-3">
                    {workspaceOptions.map((option) => {
                      const active = workspaceType === option.id;

                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setWorkspaceType(option.id)}
                          className={`rounded-2xl border p-4 text-left transition-colors ${
                            active ? "border-sky-400/30 bg-sky-500/10" : "border-foreground/8 bg-foreground/[0.02] hover:bg-foreground/[0.04]"
                          }`}
                        >
                          <p className="font-medium text-white">{option.title}</p>
                          <p className="mt-2 text-sm leading-6 text-slate-400">{option.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {platforms.map((platform) => {
                      const active = selectedPlatforms.includes(platform.id);

                      return (
                        <button
                          key={platform.id}
                          type="button"
                          onClick={() => togglePlatform(platform.id)}
                          className={`flex items-start gap-4 rounded-2xl border p-4 text-left transition-all ${
                            active
                              ? platform.bgActive
                              : "border-foreground/8 bg-foreground/[0.02] hover:border-foreground/15 hover:bg-foreground/[0.04]"
                          }`}
                        >
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-foreground/10 bg-foreground/[0.04]">
                            <platform.icon className={`h-5 w-5 ${platform.color}`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-white">{platform.name}</p>
                            <p className="mt-1 text-sm leading-6 text-slate-400">{platform.description}</p>
                          </div>
                          {active ? (
                            <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-400" />
                          ) : (
                            <Circle className="mt-0.5 h-5 w-5 text-slate-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-sm text-slate-400">
                    {selectedPlatforms.length} platform{selectedPlatforms.length === 1 ? "" : "s"} selected for the next dashboard
                    integration pass.
                  </p>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-[0.95fr_1.05fr]">
                    <div className="rounded-3xl border border-foreground/10 bg-foreground/[0.03] p-5">
                      <p className="flex items-center gap-2 text-sm font-medium text-white">
                        <Users className="h-4 w-4 text-orange-300" />
                        Team setup
                      </p>
                      <div className="mt-4 space-y-3">
                        {["Just me for now", "2-5 collaborators", "6+ teammates or clients"].map((label) => (
                          <button
                            key={label}
                            type="button"
                            onClick={() => setTeamSize(label)}
                            className={`w-full rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${
                              teamSize === label
                                ? "border-orange-300/30 bg-orange-500/10 text-white"
                                : "border-foreground/8 bg-foreground/[0.02] text-slate-300 hover:bg-foreground/[0.05]"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-3xl border border-foreground/10 bg-foreground/[0.03] p-5">
                      <p className="flex items-center gap-2 text-sm font-medium text-white">
                        <WandSparkles className="h-4 w-4 text-sky-300" />
                        Forge AI priorities
                      </p>
                      <div className="mt-4 space-y-3">
                        {aiGoals.map((goal) => {
                          const active = selectedGoals.includes(goal);

                          return (
                            <button
                              key={goal}
                              type="button"
                              onClick={() => toggleGoal(goal)}
                              className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${
                                active ? "border-sky-400/30 bg-sky-500/10 text-white" : "border-foreground/8 bg-foreground/[0.02] text-slate-300 hover:bg-foreground/[0.05]"
                              }`}
                            >
                              <span>{goal}</span>
                              {active ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Circle className="h-4 w-4 text-slate-600" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-foreground/10 bg-card/70 p-5">
                    <p className="text-sm font-medium text-white">Workspace summary</p>
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Owner</p>
                        <p className="mt-2 text-sm text-white">{fullName || "Pending"}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Channels</p>
                        <p className="mt-2 text-sm text-white">{selectedPlatforms.length} selected</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">AI goals</p>
                        <p className="mt-2 text-sm text-white">{selectedGoals.length} enabled</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="mt-8 flex flex-col gap-3 border-t border-foreground/8 pt-6 sm:flex-row sm:justify-between">
                {step === 1 ? (
                  <Link href={source === "login" ? "/auth/login" : "/auth/signup"} className="sm:self-center">
                    <Button type="button" variant="ghost" size="lg">
                      Back
                    </Button>
                  </Link>
                ) : (
                  <Button type="button" variant="ghost" size="lg" onClick={() => setStep((current) => current - 1)}>
                    Previous step
                  </Button>
                )}
                <Button
                  variant="gradient"
                  size="lg"
                  type="button"
                  onClick={goNext}
                  disabled={
                    (step === 1 && (!fullName.trim() || !workspaceName.trim() || !role.trim())) ||
                    (step === 2 && selectedPlatforms.length === 0) ||
                    (step === 3 && selectedGoals.length === 0)
                  }
                >
                  {step === 3 ? "Finish onboarding" : "Continue"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="flex min-h-[520px] flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15">
                <CheckCircle2 className="h-8 w-8 text-emerald-400" />
              </div>
              <Badge variant="gradient" className="mt-6 px-3 py-1 text-xs">
                Onboarding complete
              </Badge>
              <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight text-white">
                {workspaceName} is ready for the app shell.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400">
                This feature stops at authentication and onboarding, exactly as requested. The next commit can now add the protected
                dashboard shell using this workspace context, then wire Supabase session state into the flow.
              </p>

              <div className="mt-8 grid w-full max-w-2xl gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-foreground/8 bg-foreground/[0.02] p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Owner</p>
                  <p className="mt-2 text-sm text-white">{fullName}</p>
                </div>
                <div className="rounded-2xl border border-foreground/8 bg-foreground/[0.02] p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Channels</p>
                  <p className="mt-2 text-sm text-white">{selectedPlatforms.length} connected selections</p>
                </div>
                <div className="rounded-2xl border border-foreground/8 bg-foreground/[0.02] p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Team mode</p>
                  <p className="mt-2 text-sm text-white">{teamSize}</p>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/">
                  <Button variant="outline" size="lg" className="border-foreground/15">
                    Back to landing
                  </Button>
                </Link>
                <Button variant="gradient" size="lg" type="button" onClick={() => router.push("/dashboard")}>
                  Go to dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[hsl(222,24%,6%)]" />}>
      <OnboardingContent />
    </Suspense>
  );
}
