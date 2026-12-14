import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { crews } from "@/db/schema";
import { bad, handle, readJson, requireAdmin } from "@/lib/auth";
import { fleetState } from "@/lib/fleetState";
import { SHIPS } from "@/lib/naval";

/** GM(관리자) 전용: 내 해적단의 배를 아무 단계로나 바꾼다 (GM 전용 배 포함, 금화 없음). 체력은 가득 */
export const POST = handle(async (req: Request) => {
  const admin = await requireAdmin();
  const body = await readJson(req);
  const tier = typeof body.tier === "number" ? body.tier : NaN;
  const ship = SHIPS[tier];
  if (!Number.isInteger(tier) || !ship) bad("없는 배예요.");
  const done = await db
    .update(crews)
    .set({ shipTier: tier, hp: 99999, hpAt: new Date() }) // 체력은 조회 때 최대 체력으로 잘린다
    .where(eq(crews.userId, admin.id))
    .returning({ id: crews.userId });
  if (!done.length) bad("해적단을 먼저 만들어 주세요.");
  return NextResponse.json({ message: `⛵ ${ship.name}(으)로 갈아탔어요!`, state: await fleetState(admin.id) });
});
