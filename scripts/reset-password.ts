import "dotenv/config";
import { hash } from "@node-rs/argon2";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const [emailArg, passwordArg] = process.argv.slice(2);

  if (!emailArg || !passwordArg) {
    console.error(
      'Pemakaian: npm run auth:reset-password -- "email@contoh.com" "password-baru"',
    );
    process.exitCode = 1;
    return;
  }

  const email = emailArg.trim().toLowerCase();
  const password = passwordArg;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("Email tidak valid.");
    process.exitCode = 1;
    return;
  }

  if (password.length < 8 || password.length > 128) {
    console.error("Password baru harus 8-128 karakter.");
    process.exitCode = 1;
    return;
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    console.error(`Akun dengan email ${email} tidak ditemukan.`);
    process.exitCode = 1;
    return;
  }

  const passwordHash = await hash(password);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    }),
    prisma.session.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  console.log(`Password untuk ${email} berhasil direset.`);
  console.log("Semua sesi lama sudah dikeluarkan. Silakan login dengan password baru.");
}

main()
  .catch((error) => {
    console.error("Gagal mereset password:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
