import Image from "next/image";
import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/utils";

interface AvatarProps {
  src?: string;
  name?: string;
  size?: number;
  className?: string;
  showRing?: boolean;
  ringColor?: string;
}

export function Avatar({
  src,
  name = "?",
  size = 36,
  className,
  showRing = false,
  ringColor,
}: AvatarProps) {
  return (
    <div
      className={cn(
        "relative rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center font-semibold",
        showRing && "ring-2 ring-offset-1",
        className
      )}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        backgroundColor: src ? "transparent" : "var(--accent-light)",
        color: "var(--accent)",
      }}
    >
      {src ? (
        <Image
          src={src}
          alt={name}
          width={size}
          height={size}
          className="object-cover w-full h-full"
          unoptimized
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
