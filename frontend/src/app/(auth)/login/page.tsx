"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Envelope, Lock, Eye, EyeSlash, GoogleLogo, AppleLogo } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/authStore";
import { useTheme } from "@/hooks/useTheme";
import { auth } from "@/lib/api";

function badgeForRole(role: string) {
  if (role === "ADMIN") return "Admin";
  if (role === "ORGANIZER") return "Event Organizer";
  return "Festival Explorer";
}

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const { isGlow } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError("Enter your email and password"); return; }
    setLoading(true);
    setError("");
    try {
      const res = await auth.login({ email, password });
      login({
        id: res.user.id,
        name: res.user.name,
        email: res.user.email,
        avatar: res.user.avatar ?? "https://i.pravatar.cc/150?img=33",
        badgeLevel: badgeForRole(res.user.role),
      });
      router.replace("/home");
    } catch (err: any) {
      setError(err.message ?? "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      className="py-12 space-y-8"
    >
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
          Welcome back
        </h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Sign in to continue to EventNav
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleLogin} className="space-y-4">
        <InputField
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="your@email.com"
          icon={<Envelope size={18} />}
          label="Email"
        />
        <div>
          <InputField
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={setPassword}
            placeholder="Password"
            icon={<Lock size={18} />}
            label="Password"
            rightSlot={
              <button type="button" onClick={() => setShowPassword((v) => !v)}>
                {showPassword ? (
                  <EyeSlash size={18} style={{ color: "var(--text-muted)" }} />
                ) : (
                  <Eye size={18} style={{ color: "var(--text-muted)" }} />
                )}
              </button>
            }
          />
          <div className="flex justify-end mt-1.5">
            <button type="button" className="text-xs font-medium" style={{ color: "var(--accent)" }}>
              Forgot password?
            </button>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          variant={isGlow ? "glow" : "primary"}
          className="w-full mt-2"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign In"}
        </Button>
        {error && (
          <p className="text-xs text-center" style={{ color: "#f87171" }}>{error}</p>
        )}
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px" style={{ backgroundColor: "var(--border)" }} />
        <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
          or continue with
        </span>
        <div className="flex-1 h-px" style={{ backgroundColor: "var(--border)" }} />
      </div>

      {/* Social */}
      <div className="grid grid-cols-2 gap-3">
        <SocialButton icon={<GoogleLogo size={18} weight="bold" />} label="Google" />
        <SocialButton icon={<AppleLogo size={18} weight="fill" />} label="Apple" />
      </div>

      {/* Footer */}
      <p className="text-center text-sm" style={{ color: "var(--text-muted)" }}>
        No account?{" "}
        <Link href="/register" className="font-semibold" style={{ color: "var(--accent)" }}>
          Create one
        </Link>
      </p>
    </motion.div>
  );
}

function InputField({
  type,
  value,
  onChange,
  placeholder,
  icon,
  label,
  rightSlot,
}: {
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  icon: React.ReactNode;
  label: string;
  rightSlot?: React.ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
        {label}
      </label>
      <div
        className="flex items-center gap-3 px-4 py-3.5 rounded-2xl border transition-all duration-150"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: focused ? "var(--accent)" : "var(--border)",
          boxShadow: focused ? "0 0 0 2px var(--accent-light)" : "none",
        }}
      >
        <span style={{ color: focused ? "var(--accent)" : "var(--text-muted)" }}>{icon}</span>
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-sm font-medium outline-none"
          style={{ color: "var(--text-primary)" }}
        />
        {rightSlot}
      </div>
    </div>
  );
}

function SocialButton({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button
      className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border text-sm font-semibold transition-transform active:scale-[0.97]"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border)",
        color: "var(--text-primary)",
      }}
    >
      {icon}
      {label}
    </button>
  );
}
