"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useRef, useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const actionStarted = useRef(false);

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (actionStarted.current) return;
    actionStarted.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.message ?? "Gagal mendaftar. Coba lagi.");
        actionStarted.current = false;
        setBusy(false);
        return;
      }
      setPassword("");
      router.replace("/");
      router.refresh();
    } catch {
      actionStarted.current = false;
      setBusy(false);
      setError("Pendaftaran tidak dapat diproses. Silakan coba lagi.");
    }
  }

  return (
    <main className="min-h-screen bg-[#100c26]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col lg:flex-row">
        <section className="relative flex min-h-[408px] w-full flex-col justify-between overflow-hidden bg-[#20145b] px-6 py-8 lg:min-h-screen lg:w-1/2 lg:rounded-[28px] lg:border lg:border-[rgba(144,129,222,.28)] lg:px-12 lg:py-12">
          <Image src="/image/killua-assets/Bocah%20Anime%20Rambut%20Putih%20Enerjik-9.webp" alt="" fill className="object-cover object-[50%_25%]" priority />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#29147b52_0%,#29147b47_36%,#1a1039e6_68%,#100c26_100%)]" />
          <div className="absolute inset-0 opacity-40 bg-[linear-gradient(180deg,#20125394_0%,#20125300_100%)]" />

          <div className="relative z-10">
            <span className="flex h-[52px] w-[88px] items-center justify-center rounded-[12px] bg-white lg:h-[64px] lg:w-[108px] lg:rounded-[16px]">
              <span className="text-[12px] font-black text-[#4b2ae8] lg:text-[15px]">TokoRobux</span>
            </span>
          </div>

          <div className="relative z-10 mt-auto pt-10">
            <h1 className="text-[32px] font-extrabold leading-[40px] tracking-[-1px] text-white lg:text-[64px] lg:leading-[76px] lg:tracking-[-2px]">Gabung Sekarang,</h1>
            <h2 className="text-[36px] font-extrabold leading-[44px] tracking-[-1px] text-[#a4fbed] lg:text-[70px] lg:leading-[82px] lg:tracking-[-2.5px]">Top Up Lebih Cepat.</h2>
            <p className="mt-4 max-w-[480px] text-[13px] font-medium leading-[20px] text-[#e0dcef] lg:mt-6 lg:text-[18px] lg:leading-[28px]">Daftar sekali, lalu top up Robux kapan pun.</p>
            <span className="mt-5 block h-[3px] w-[40px] rounded-[2px] bg-[#a4fbed] lg:mt-7 lg:h-[4px] lg:w-[56px]" />
            <p className="mt-5 text-[10px] font-semibold tracking-[.6px] text-[#aaa0c5] lg:mt-8 lg:text-[11px] lg:tracking-[1.4px] lg:text-white">TOKOROBUX / ROBUX &amp; ITEM ROBLOX</p>
          </div>
        </section>

        <section className="flex w-full flex-col items-center justify-between gap-6 bg-[#100c26] px-4 py-8 lg:w-1/2 lg:px-10 lg:py-10">
          <Link href="/" className="flex w-full max-w-[472px] items-center gap-[10px] text-[#c7c0dd]">
            <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span className="text-[12px] font-medium leading-5 lg:text-[13px]">Kembali ke Beranda TokoRobux</span>
          </Link>

          <div className="w-full max-w-[358px] rounded-[24px] bg-white p-6 shadow-[0_24px_64px_-12px_rgba(0,0,0,.28)] lg:max-w-[608px] lg:rounded-[28px] lg:p-8">
            <div className="mx-auto w-full max-w-[310px] lg:max-w-[472px]">
              <h2 className="text-[26px] font-bold leading-[34px] text-[#18142d] lg:text-[34px] lg:leading-[44px]">Daftar Akun TokoRobux</h2>
              <p className="mt-3 text-[13px] leading-[21px] text-[#677087] lg:text-[14px] lg:leading-[22px]">Buat akun dengan email dan password.</p>

              <form onSubmit={handleRegister} className="mt-6">
                <label htmlFor="reg-name" className="block text-[14px] font-semibold leading-[22px] text-[#27233e]">Nama</label>
                <input id="reg-name" type="text" autoComplete="name" required maxLength={60} value={name} onChange={(event) => setName(event.target.value)} className="mt-2 h-[54px] w-full rounded-[10px] border border-[#d9dce7] bg-[#fafafd] px-4 text-[14px] text-[#18142d] outline-none transition placeholder:text-[#7a8194] focus:border-[#5740db]" placeholder="Nama kamu" />

                <label htmlFor="reg-email" className="mt-5 block text-[14px] font-semibold leading-[22px] text-[#27233e]">Email</label>
                <input id="reg-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-[54px] w-full rounded-[10px] border border-[#d9dce7] bg-[#fafafd] px-4 text-[14px] text-[#18142d] outline-none transition placeholder:text-[#7a8194] focus:border-[#5740db]" placeholder="nama@email.com" />

                <label htmlFor="reg-password" className="mt-5 block text-[14px] font-semibold leading-[22px] text-[#27233e]">Password</label>
                <div className="relative mt-2">
                  <input id="reg-password" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={6} maxLength={100} value={password} onChange={(event) => setPassword(event.target.value)} className="h-[54px] w-full rounded-[10px] border border-[#d9dce7] bg-[#fafafd] px-4 pr-24 text-[14px] text-[#18142d] outline-none transition placeholder:text-[#7a8194] focus:border-[#5740db]" placeholder="Minimal 6 karakter" />
                  <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute inset-y-0 right-4 text-[12px] font-semibold text-[#5740db]">{showPassword ? "Sembunyikan" : "Tampilkan"}</button>
                </div>

                <button type="submit" disabled={busy} className="mt-6 flex h-[52px] w-full items-center justify-center gap-3 rounded-[12px] bg-[linear-gradient(180deg,#773ef5_0%,#4b2ae8_100%)] text-[15px] font-semibold text-white shadow-[0_5px_12px_rgba(88,51,214,.2)] transition hover:brightness-105 disabled:cursor-wait disabled:opacity-70">
                  {busy ? "Memproses..." : "Daftar"}
                </button>
              </form>

              {error ? <p role="alert" aria-live="polite" className="mt-4 rounded-[10px] border border-rose-200 bg-rose-50 px-3 py-2.5 text-[12px] leading-5 text-rose-700">{error}</p> : null}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-[5px] text-[14px] leading-[22px]">
                <span className="text-[#677087]">Sudah punya akun?</span>
                <Link href="/login" className="font-semibold text-[#5740db] hover:text-[#4130c9]">Masuk sekarang</Link>
              </div>
            </div>
          </div>

          <p className="w-full max-w-[472px] text-center text-[11px] font-normal leading-[18px] text-[#aaa0c5] lg:self-start lg:text-left">© 2026 TokoRobux. Semua hak dilindungi.</p>
        </section>
      </div>
    </main>
  );
}