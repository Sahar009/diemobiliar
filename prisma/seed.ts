import { PrismaClient, RoleName } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/password";
import { PERMISSIONS, ROLE_PRESETS } from "../src/lib/permissions";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding permissions…");
  for (const key of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key },
      update: {},
      create: { key, description: key },
    });
  }

  console.log("Seeding roles…");
  const roleIds: Record<RoleName, string> = {} as Record<RoleName, string>;
  for (const name of Object.values(RoleName)) {
    const role = await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} role (demo)` },
    });
    roleIds[name] = role.id;

    // Sync permissions for the role.
    const wanted = ROLE_PRESETS[name];
    const perms = await prisma.permission.findMany({ where: { key: { in: wanted } } });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: perms.map((p) => ({ roleId: role.id, permissionId: p.id })),
      skipDuplicates: true,
    });
    console.log(`  ${name}: ${perms.length} permissions`);
  }

  console.log("Seeding super admin…");
  const email = "devsahar09@gmail.com";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "Dev123@";
  const passwordHash = await hashPassword(password);

  const admin = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, status: "ACTIVE", emailVerifiedAt: new Date() },
    create: {
      email,
      passwordHash,
      firstName: "Dev",
      lastName: "Sahar",
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: admin.id, roleId: roleIds[RoleName.SUPER_ADMIN] } },
    update: {},
    create: { userId: admin.id, roleId: roleIds[RoleName.SUPER_ADMIN] },
  });

  console.log(`Super admin ready: ${email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
