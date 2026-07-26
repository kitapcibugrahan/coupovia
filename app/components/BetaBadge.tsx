import { cn } from "@/app/lib/cn";

type BetaBadgeProps = {
  className?: string;
};

export function BetaBadge({ className }: BetaBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-accent/25 bg-accent/10 px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-accent uppercase",
        className,
      )}
    >
      Beta
    </span>
  );
}
