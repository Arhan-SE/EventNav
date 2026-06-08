import { PhoneFrame } from "@/components/layout/PhoneFrame";
import { BottomNav } from "@/components/layout/BottomNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <PhoneFrame>
      <div className="flex flex-col h-full min-h-dvh md:min-h-[844px]">
        <main className="flex-1 overflow-y-auto" style={{ paddingBottom: "80px" }}>
          {children}
        </main>
        <BottomNav />
      </div>
    </PhoneFrame>
  );
}
