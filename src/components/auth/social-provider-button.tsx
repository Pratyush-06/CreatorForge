import { Button } from "@/components/ui/button";

type SocialProviderButtonProps = {
  label: string;
  icon: React.ReactNode;
};

export function SocialProviderButton({ label, icon }: SocialProviderButtonProps) {
  return (
    <Button type="button" variant="outline" className="border-foreground/10 bg-foreground/[0.02]">
      {icon}
      {label}
    </Button>
  );
}
