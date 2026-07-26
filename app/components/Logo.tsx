import { BetaBadge } from "@/app/components/BetaBadge";

export default function Logo({
  className = "",
  dark = false,
  showBeta = true,
}: {
  className?: string;
  dark?: boolean;
  showBeta?: boolean;
}) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent shadow-sm shadow-accent/20 transition-transform duration-300 hover:scale-[1.02]">
        <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a3.001 3.001 0 0 0 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a3.001 3.001 0 0 0 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" />
        </svg>
      </div>
      <div className="flex items-center gap-2">
        <span className={`text-xl font-semibold tracking-tight ${dark ? "text-white" : "text-foreground"}`}>
          Coup<span className="text-accent">ovia</span>
        </span>
        {showBeta ? <BetaBadge /> : null}
      </div>
    </div>
  );
}
