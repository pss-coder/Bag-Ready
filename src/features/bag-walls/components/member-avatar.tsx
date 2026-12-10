import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const tints = ["bg-[#ffd9d6] text-[#8a2a22]", "bg-[#d3f2db] text-[#1f5a2e]", "bg-[#dcdcfa] text-[#33307a]", "bg-[#ffe4c2] text-[#7a4510]", "bg-[#cdeef5] text-[#145a66]", "bg-[#ffd6e2] text-[#7a1f3d]"];

function tintFor(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return tints[hash % tints.length];
}

export function MemberAvatar({ name, size = "sm", className }: { name: string; size?: "sm" | "default"; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return (
    <Avatar size={size} className={className}>
      <AvatarFallback className={cn("text-[11px] font-semibold", tintFor(name))}>{initials || "?"}</AvatarFallback>
    </Avatar>
  );
}
