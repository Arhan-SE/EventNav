export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-dvh flex flex-col items-center justify-center"
      style={{ background: "var(--gradient-hero)" }}
    >
      <div className="w-full max-w-sm mx-auto px-6">{children}</div>
    </div>
  );
}
