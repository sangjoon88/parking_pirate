/**
 * 선원 비밀번호 초기화 (비밀번호를 잊은 선원용)
 * 사용법: npm run reset:password -- <닉네임> <새 비밀번호>
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

async function main() {
  const [nickname, password] = process.argv.slice(2);
  if (!nickname || !password) {
    console.error("사용법: npm run reset:password -- <닉네임> <새 비밀번호>");
    process.exit(1);
  }
  const { db } = await import("../db");
  const { users } = await import("../db/schema");

  const passwordHash = await bcrypt.hash(password, 10);
  const [updated] = await db
    .update(users)
    .set({ passwordHash })
    .where(eq(users.nickname, nickname))
    .returning({ id: users.id, status: users.status });
  if (!updated) {
    console.error(`'${nickname}' 선원을 찾을 수 없어요.`);
    process.exit(1);
  }
  console.log(`비밀번호 초기화 완료: ${nickname} (${updated.id}, ${updated.status})`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
