import { PrismaClient } from "@prisma/client";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "../src/data/catalog";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Eat N Treat catalog...");

  const categoryMap = new Map<string, string>();

  for (const cat of SEED_CATEGORIES) {
    const upserted = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        image: cat.image,
        displayOrder: cat.displayOrder,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        image: cat.image,
        displayOrder: cat.displayOrder,
      },
    });
    categoryMap.set(cat.slug, upserted.id);
  }

  for (const prod of SEED_PRODUCTS) {
    const categoryId = categoryMap.get(prod.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing category for slug: ${prod.categorySlug}`);
    }

    const upsertedProduct = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        name: prod.name,
        description: prod.description,
        image: prod.image,
        basePrice: prod.basePrice,
        requiresVariant: prod.requiresVariant,
        categoryId,
        available: true,
        displayOrder: prod.displayOrder,
      },
      create: {
        name: prod.name,
        slug: prod.slug,
        description: prod.description,
        image: prod.image,
        basePrice: prod.basePrice,
        requiresVariant: prod.requiresVariant,
        categoryId,
        available: true,
        displayOrder: prod.displayOrder,
      },
    });

    if (prod.variants && prod.variants.length > 0) {
      for (const variant of prod.variants) {
        await prisma.productVariant.upsert({
          where: {
            productId_variantName: {
              productId: upsertedProduct.id,
              variantName: variant.variantName,
            },
          },
          update: {
            price: variant.price,
            available: true,
            displayOrder: variant.displayOrder,
          },
          create: {
            productId: upsertedProduct.id,
            variantName: variant.variantName,
            price: variant.price,
            available: true,
            displayOrder: variant.displayOrder,
          },
        });
      }
    }

    if (prod.options && prod.options.length > 0) {
      for (const option of prod.options) {
        await prisma.productOption.upsert({
          where: {
            productId_name: {
              productId: upsertedProduct.id,
              name: option.name,
            },
          },
          update: {
            additionalPrice: option.additionalPrice,
            applicableVariant: option.applicableVariant,
            available: true,
          },
          create: {
            productId: upsertedProduct.id,
            name: option.name,
            additionalPrice: option.additionalPrice,
            applicableVariant: option.applicableVariant,
            available: true,
          },
        });
      }
    }
  }

  const categoryCount = await prisma.category.count();
  const productCount = await prisma.product.count();
  console.log(`Seed complete: ${categoryCount} categories, ${productCount} products.`);
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
