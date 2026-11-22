import { PrismaClient, RoleName } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/password";
import { PERMISSIONS, ROLE_PRESETS } from "../src/lib/permissions";
import { categories, products } from "../src/lib/catalog-data";

const prisma = new PrismaClient();

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// Parse deductible factor from the catalog-data note: "+15% premium" → 1.15, "−10%" → 0.9.
function deductibleFactor(note: string): number {
  const m = note.match(/([+\-−])\s*(\d+)\s*%/);
  if (!m) return 1;
  const sign = m[1] === "+" ? 1 : -1;
  return round2(1 + (sign * parseInt(m[2], 10)) / 100);
}

const round2 = (n: number) => Math.round(n * 100) / 100;

async function seedCatalog() {
  console.log("Seeding categories…");
  const categoryIds: Record<string, string> = {};
  for (const [i, c] of categories.entries()) {
    const cat = await prisma.productCategory.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, sortOrder: i, isActive: true },
      create: { slug: c.slug, name: c.name, description: c.description, sortOrder: i },
    });
    categoryIds[c.slug] = cat.id;
  }
  console.log(`  ${categories.length} categories`);

  console.log("Seeding products…");
  let productCount = 0;
  let planCount = 0;
  for (const p of products) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        categoryId: categoryIds[p.categorySlug],
        summary: p.summary,
        benefits: p.benefits,
        coverages: p.coverages,
        exclusions: p.exclusions,
        addOns: p.addOns,
        deductibles: p.deductibles,
        faqs: p.faqs,
        status: "PUBLISHED",
        isFeatured: p.popular ?? false,
      },
      create: {
        code: `MOB-${slugify(p.slug).toUpperCase().replace(/-/g, "_")}`,
        slug: p.slug,
        name: p.name,
        categoryId: categoryIds[p.categorySlug],
        summary: p.summary,
        benefits: p.benefits,
        coverages: p.coverages,
        exclusions: p.exclusions,
        addOns: p.addOns,
        deductibles: p.deductibles,
        faqs: p.faqs,
        status: "PUBLISHED",
        isFeatured: p.popular ?? false,
      },
    });
    productCount++;

    // Two coverage plans per product (Basic default + Premium).
    const planDefs = [
      { code: "basic", name: "Basic", sortOrder: 0, isDefault: true, factor: 1 },
      { code: "premium", name: "Premium", sortOrder: 1, isDefault: false, factor: 1.25 },
    ];
    for (const d of planDefs) {
      await prisma.coveragePlan.upsert({
        where: { productId_code: { productId: product.id, code: d.code } },
        update: { name: d.name, isDefault: d.isDefault, sortOrder: d.sortOrder, isActive: true },
        create: {
          productId: product.id,
          code: d.code,
          name: d.name,
          description: `${d.name} coverage tier`,
          isDefault: d.isDefault,
          sortOrder: d.sortOrder,
        },
      });
      planCount++;
    }

    // One active pricing version per product.
    const deductibleFactors: Record<string, number> = {};
    for (const d of p.deductibles) deductibleFactors[String(d.amount)] = deductibleFactor(d.note);

    const isHomeContents = p.slug === "home-contents";
    const rules = {
      basePremium: p.fromPremium,
      deductibleFactors,
      addOns: p.addOns.map((a) => ({ code: slugify(a.name), name: a.name, price: a.price })),
      // PRD §8 illustrative home example bands.
      valueFactors: isHomeContents
        ? [
            { max: 200000, factor: 1.0 },
            { max: 500000, factor: 1.25 },
            { max: null, factor: 1.6 },
          ]
        : undefined,
      discounts: [{ code: "MULTI_PRODUCT", percent: 10, reason: "Multi-product discount" }],
      planFactors: { premium: 1.25 },
      monthlySurcharge: 3,
    };

    await prisma.pricingVersion.upsert({
      where: { productId_version: { productId: product.id, version: 1 } },
      update: { status: "ACTIVE", rules },
      create: { productId: product.id, version: 1, status: "ACTIVE", rules },
    });
  }
  console.log(`  ${productCount} products, ${planCount} plans, ${productCount} pricing versions`);
}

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
      create: { name, description: `${name} role` },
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

  await seedCatalog();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
