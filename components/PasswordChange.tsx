"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { Button, ErrorText, Input } from "./ui";

/** 내 정보: 비밀번호 바꾸기 (접어 두었다가 펼쳐서) */
export default function PasswordChange() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (next.length < 6) return setError("새 비밀번호는 6자 이상으로 정해 주세요.");
    if (next !== again) return setError("새 비밀번호 두 칸이 서로 달라요.");
    setBusy(true);
    try {
      await api("/api/me/password", { method: "POST", json: { current, next } });
      setCurrent("");
      setNext("");
      setAgain("");
      setOpen(false);
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <section className="rounded-2xl bg-sea-800 p-4">
        <button
          onClick={() => {
            setOpen(true);
            setDone(false);
          }}
          className="flex h-10 w-full items-center justify-between text-left font-bold"
        >
          <span>비밀번호 바꾸기</span>
          <span className="text-sm text-slate-400">{done ? "바꿨어요 ✓" : "열기"}</span>
        </button>
      </section>
    );
  }

  return (
    <section className="rounded-2xl bg-sea-800 p-4">
      <form onSubmit={submit} className="space-y-3">
        <h2 className="font-bold">비밀번호 바꾸기</h2>
        <Input
          label="지금 비밀번호"
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
        <Input
          label="새 비밀번호 (6자 이상)"
          type="password"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
        />
        <Input
          label="새 비밀번호 한 번 더"
          type="password"
          autoComplete="new-password"
          value={again}
          onChange={(e) => setAgain(e.target.value)}
        />
        <ErrorText>{error}</ErrorText>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" className="flex-1" onClick={() => setOpen(false)}>
            취소
          </Button>
          <Button type="submit" className="flex-1" disabled={busy || !current || !next || !again}>
            {busy ? "바꾸는 중…" : "바꾸기"}
          </Button>
        </div>
      </form>
    </section>
  );
}
