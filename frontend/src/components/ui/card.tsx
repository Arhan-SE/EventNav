import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  glass?: boolean;
}

export function Card({ children, className, style, onClick, glass = false }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-2xl border overflow-hidden",
        glass ? "glass" : "bg-card-theme",
        onClick && "cursor-pointer transition-transform active:scale-[0.98]",
        className
      )}
      style={{
        borderColor: "var(--border)",
        boxShadow: "var(--shadow-md)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
