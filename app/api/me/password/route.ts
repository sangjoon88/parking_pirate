import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { bad, handle, readJson, requireUser } from "@/lib/auth";
import { validPassword } from "@/lib/validate";

/** 내 비밀번호 바꾸기: 지금 비밀번호를 확인한 뒤 새 비밀번호(6자 이상)로 */
export const POST = handle(async (req: Request) => {
  const me = await requireUser();
  const body = await readJson(req);
  const current = typeof body.current === "string" ? body.current : "";
  const next = validPassword(body.next);
  if (!current) bad("지금 비밀번호를 입력해 주세요.");
  if (!next) bad("새 비밀번호는 6자 이상으로 정해 주세요.");
  if (current === next) bad("지금과 다른 비밀번호로 정해 주세요.");

  const ok = await bcrypt.compare(current, me.passwordHash);
  if (!ok) bad("지금 비밀번호가 맞지 않아요.", 401);

  const passwordHash = await bcrypt.hash(next, 10);
  await db.update(users).set({ passwordHash }).where(eq(users.id, me.id));
  return NextResponse.json({ ok: true });
});
