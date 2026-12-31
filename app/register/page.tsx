"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password }) });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.message || "Gagal daftar");
      router.push("/");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal daftar");
    } finally { setLoading(false); }
  }

  return (
    <div className="mx-auto my-10 w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6">
      <h1 className="text-[22px] font-bold text-[#121518]">Daftar</h1>
      <p className="mt-1 text-[12px] text-[#64748B]">Buat akun baru pakai email.</p>
      {err ? <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[12px] font-semibold text-rose-600">{err}</p> : null}
      <form onSubmit={onSubmit} className="mt-4 space-y-3">
        <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-[13px] outline-none focus:border-[#2168E8]" />
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-[13px] outline-none focus:border-[#2168E8]" />
        <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6)" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-[13px] outline-none focus:border-[#2168E8]" />
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#2168E8] py-2.5 text-[13px] font-bold text-white disabled:opacity-50">{loading ? "Memproses..." : "Daftar"}</button>
      </form>
      <p className="mt-3 text-[12px] text-[#64748B]">Sudah punya akun? <Link href="/login" className="font-semibold text-[#2168E8]">Login</Link></p>
    </div>
  );
}