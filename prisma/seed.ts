import fs from "node:fs";
import { PrismaClient, type Prisma } from "@prisma/client";
import { demoListings } from "../lib/seed-data";

// Load .env when the script is run directly with tsx.
if (!process.env.DATABASE_URL) {
  try {
    const env = fs.readFileSync(".env", "utf8");
    for (const line of env.split(/\r?\n/)) {
      const match = line.match(/^([A-Z0-9_]+)=["']?(.*?)["']?$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
    }
  } catch {
    // ignore missing .env
  }
}

async function main() {
  const prisma = new PrismaClient();
  console.log(`Seeding ${demoListings.length} listings...`);

  for (const item of demoListings) {
    const data = {
      slug: item.slug,
      type: item.type,
      category: item.category,
      title: item.title,
      tagline: item.tagline,
      brand: item.brand,
      model: item.model,
      year: item.year,
      price: item.price,
      compareAtPrice: item.compareAtPrice,
      mileage: item.mileage,
      condition: item.condition,
      fuel: item.fuel,
      transmission: item.transmission,
      engine: item.engine,
      power: item.power,
      torque: item.torque,
      zeroToSixty: item.zeroToSixty,
      topSpeed: item.topSpeed,
      color: item.color,
      colorHex: item.colorHex,
      stock: item.stock,
      status: item.status,
      featured: item.featured,
      description: item.description,
      highlights: item.highlights,
      features: item.features,
      images: item.images,
      spinFrames: item.spinFrames,
      hotspots: item.hotspots as unknown as Prisma.InputJsonValue,
    };

    await prisma.listing.upsert({
      where: { id: item.id },
      create: { id: item.id, ...data },
      update: data,
    });
    console.log(`  ✓ ${item.title}`);
  }

  await prisma.$disconnect();
  console.log("Seed complete.");
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
