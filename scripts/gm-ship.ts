/**
 * GM(관리자) 해적단의 배를 GM 전용 배(플라잉 더치맨)로 바꾸거나 되돌린다. 체력은 가득 채운다.
 * 사용법: npm run gm:ship            → 플라잉 더치맨
 *         npm run gm:ship -- <단계>  → 그 단계로 (예: 5 = 유령선, 7 = 꽥꽥 반란호)
 * 앱의 해적단 > 조선소 탭에서도 GM이 직접 고를 수 있다.
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { eq } from "drizzle-orm";

async function main() {
  const { db } = await import("../db");
  const { crews, users } = await import("../db/schema");
  const { DUTCHMAN_TIER, SHIPS } = await import("../lib/naval");

  const tier = process.argv[2] === undefined ? DUTCHMAN_TIER : Number(process.argv[2]);
  if (!Number.isInteger(tier) || !SHIPS[tier]) {
    console.error(`단계는 0~${SHIPS.length - 1} 중 하나예요.`);
    process.exit(1);
  }
  const [admin] = await db.select().from(users).where(eq(users.role, "admin")).limit(1);
  if (!admin) {
    console.error("관리자가 없어요.");
    process.exit(1);
  }
  const [done] = await db
    .update(crews)
    .set({ shipTier: tier, hp: 99999, hpAt: new Date() }) // 체력은 조회 때 최대 체력으로 잘린다
    .where(eq(crews.userId, admin.id))
    .returning({ name: crews.name });
  if (!done) {
    console.error(`${admin.nickname}님은 아직 해적단이 없어요. 앱에서 먼저 창단해 주세요.`);
    process.exit(1);
  }
  console.log(`${admin.nickname}님의 ${done.name}: ${SHIPS[tier].name}(으)로 바꿨어요.`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
