import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/index.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { id: "00000000-0000-0000-0000-000000000001" },
    update: { modules: ["COMERCIO", "RESTAURANTE"] },
    create: {
      id: "00000000-0000-0000-0000-000000000001",
      name: "Bar do Samuel",
      cnpj: "00.000.000/0001-00",
      modules: ["COMERCIO", "RESTAURANTE"],
    },
  });

  const passwordHash = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@portal24h.com" },
    update: {},
    create: {
      tenantId: tenant.id,
      name: "Samuel",
      email: "admin@portal24h.com",
      password: passwordHash,
      role: "ADMIN",
    },
  });

  const cashierPasswordHash = await bcrypt.hash("caixa123", 10);
  await prisma.user.upsert({
    where: { email: "caixa@portal24h.com" },
    update: {},
    create: {
      tenantId: tenant.id,
      name: "Operador de Caixa",
      email: "caixa@portal24h.com",
      password: cashierPasswordHash,
      role: "CASHIER",
    },
  });

  const category = await prisma.category.upsert({
    where: { id: "00000000-0000-0000-0000-0000000000c1" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-0000000000c1",
      tenantId: tenant.id,
      name: "Bebidas",
    },
  });

  const products = [
    { name: "Cerveja Long Neck", price: 8.5, stock: 120, unit: "UN", barcode: "7891000100103" },
    { name: "Refrigerante Lata", price: 6.0, stock: 200, unit: "UN", barcode: "7891000100110" },
    { name: "Água Mineral 500ml", price: 4.0, stock: 150, unit: "UN", barcode: "7891000100127" },
    { name: "Caipirinha", price: 15.9, stock: 999, unit: "UN" },
    { name: "Porção de Batata Frita", price: 28.0, stock: 50, unit: "UN" },
    { name: "Espetinho de Carne", price: 12.5, stock: 80, unit: "UN", barcode: "7891000100134" },
    { name: "Suco Natural", price: 9.0, stock: 60, unit: "UN" },
    { name: "Amendoim Torrado", price: 7.5, stock: 100, unit: "UN", barcode: "7891000100141" },
  ];

  for (const product of products) {
    const existing = await prisma.product.findFirst({
      where: { tenantId: tenant.id, name: product.name },
    });
    if (!existing) {
      await prisma.product.create({
        data: { ...product, tenantId: tenant.id, categoryId: category.id },
      });
    } else if (product.barcode && !existing.barcode) {
      await prisma.product.update({
        where: { id: existing.id },
        data: { barcode: product.barcode },
      });
    }
  }

  console.log("Seed concluído.");
  console.log("Login admin: admin@portal24h.com / admin123");
  console.log("Login caixa: caixa@portal24h.com / caixa123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
