"use client";

import { FormEvent, useState } from "react";

export function LoginCard() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    // Fake mode: auth is bypassed while using local in-memory storage.
    setError("Authentication is disabled in fake database mode.");
  };

  return (
    <div className="h-screen flex items-center justify-center p-4">
      <form onSubmit={onSubmit} className="glass-card w-full max-w-md rounded-3xl p-8 space-y-4">
        <h1 className="text-3xl font-semibold text-center">Habivox AI</h1>
        <p className="text-center text-sm text-slate-700">Voice-powered daily productivity</p>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl p-3 bg-white/60 outline-none"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl p-3 bg-white/60 outline-none"
          required
        />
        {error && <p className="text-red-700 text-sm">{error}</p>}
        <button
          type="submit"
          className="w-full rounded-xl bg-violet-600 text-white p-3 hover:scale-[1.02] transition-transform"
        >
          {isSignup ? "Create Account" : "Login"}
        </button>
        <button type="button" onClick={() => setIsSignup((v) => !v)} className="w-full text-sm text-slate-700">
          {isSignup ? "Already have an account? Login" : "New user? Create account"}
        </button>
      </form>
    </div>
  );
}
