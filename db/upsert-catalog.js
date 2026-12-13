require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const {
  PRODUCTS,
  VENDORS,
  CATEGORIES,
  GIFT_PERSONS,
  OCCASIONS,
  PRICE_BANDS,
  REVIEWS,
  PRODUCT_REVIEWS
} = require("../data/catalog");

const DUMMY_WORSHIP_IDS = [
  "jasmine-incense",
  "rose-incense",
  "patchouli-incense",
  "mystic-woods-incense",
  "tulsi-incense",
  "jasmine-bambooless",
  "rose-bambooless",
  "tulsi-bambooless",
  "rose-incense-cones",
  "jasmine-incense-cones",
  "tulsi-incense-cones",
  "flower-hawan-kund",
  "cowdung-hawan-kund",
  "curated-joy-puja-pack",
  "ganpati-puja-pack",
  "crafted-bliss-luxury",
  "pure-indulgence-pack"
];

async function upsertCatalog() {
  await prisma.$executeRawUnsafe("CREATE SEQUENCE IF NOT EXISTS order_seq START WITH 1001");

  await prisma.product.deleteMany({ where: { id: { in: DUMMY_WORSHIP_IDS } } });

  for (const [i, v] of VENDORS.entries()) {
    await prisma.vendor.upsert({
      where: { id: v.id },
      create: {
        id: v.id,
        name: v.name,
        tagline: v.tagline,
        city: v.city,
        story: v.story,
        since: v.since,
        image: v.image,
        specialties: v.specialties || [],
        sortOrder: i
      },
      update: {
        name: v.name,
        tagline: v.tagline,
        city: v.city,
        story: v.story,
        since: v.since,
        image: v.image,
        specialties: v.specialties || [],
        sortOrder: i
      }
    });
  }

  for (const [i, c] of CATEGORIES.entries()) {
    await prisma.category.upsert({
      where: { id: c.id },
      create: {
        id: c.id,
        label: c.label,
        emoji: c.emoji,
        image: c.image,
        blurb: c.blurb,
        sortOrder: i
      },
      update: {
        label: c.label,
        emoji: c.emoji,
        image: c.image,
        blurb: c.blurb,
        sortOrder: i
      }
    });
  }

  for (const [i, g] of GIFT_PERSONS.entries()) {
    await prisma.giftPerson.upsert({
      where: { id: g.id },
      create: {
        id: g.id,
        label: g.label,
        text: g.text,
        image: g.image,
        sortOrder: i
      },
      update: {
        label: g.label,
        text: g.text,
        image: g.image,
        sortOrder: i
      }
    });
  }

  for (const [i, o] of OCCASIONS.entries()) {
    await prisma.occasion.upsert({
      where: { id: o.id },
      create: {
        id: o.id,
        label: o.label,
        image: o.image,
        featured: !!o.featured,
        sortOrder: i
      },
      update: {
        label: o.label,
        image: o.image,
        featured: !!o.featured,
        sortOrder: i
      }
    });
  }

  for (const [i, b] of PRICE_BANDS.entries()) {
    await prisma.priceBand.upsert({
      where: { id: b.id },
      create: {
        id: b.id,
        label: b.label,
        minPrice: b.min,
        maxPrice: b.max,
        sortOrder: i
      },
      update: {
        label: b.label,
        minPrice: b.min,
        maxPrice: b.max,
        sortOrder: i
      }
    });
  }

  for (const p of PRODUCTS) {
    await prisma.product.upsert({
      where: { id: p.id },
      create: {
        id: p.id,
        name: p.name,
        shortDesc: p.shortDesc,
        description: p.description,
        price: p.price,
        originalPrice: p.originalPrice,
        rating: p.rating,
        reviewCount: p.reviewCount,
        sold: p.sold,
        createdAt: p.createdAt ? new Date(p.createdAt) : null,
        badge: p.badge,
        image: p.image,
        gallery: p.gallery,
        tags: p.tags,
        features: p.features,
        specs: p.specs || {},
        perfectFor: p.perfectFor,
        categories: p.categories,
        forWho: p.forWho,
        occasions: p.occasions,
        vendorId: p.vendorId || null
      },
      update: {
        name: p.name,
        shortDesc: p.shortDesc,
        description: p.description,
        price: p.price,
        originalPrice: p.originalPrice,
        rating: p.rating,
        reviewCount: p.reviewCount,
        sold: p.sold,
        createdAt: p.createdAt ? new Date(p.createdAt) : null,
        badge: p.badge,
        image: p.image,
        gallery: p.gallery,
        tags: p.tags,
        features: p.features,
        specs: p.specs || {},
        perfectFor: p.perfectFor,
        categories: p.categories,
        forWho: p.forWho,
        occasions: p.occasions,
        vendorId: p.vendorId || null
      }
    });

    if (PRODUCT_REVIEWS[p.id]) {
      const existing = await prisma.review.count({ where: { productId: p.id } });
      if (!existing) {
        await prisma.review.createMany({
          data: PRODUCT_REVIEWS[p.id].map((r) => ({
            productId: p.id,
            name: r.name,
            city: r.city,
            stars: r.stars,
            text: r.text,
            featured: false
          }))
        });
      }
    }
  }

  const featuredCount = await prisma.review.count({ where: { featured: true } });
  if (featuredCount < REVIEWS.length) {
    const have = await prisma.review.findMany({
      where: { featured: true },
      select: { name: true, text: true }
    });
    const seen = new Set(have.map((r) => `${r.name}|${r.text}`));
    const missing = REVIEWS.filter((r) => !seen.has(`${r.name}|${r.text}`));
    if (missing.length) {
      await prisma.review.createMany({
        data: missing.map((r) => ({
          name: r.name,
          city: r.city,
          stars: r.stars,
          text: r.text,
          featured: true
        }))
      });
    }
  }

  console.log(
    `Upserted ${PRODUCTS.length} products, ${CATEGORIES.length} categories, ${VENDORS.length} keepers`
  );
}

upsertCatalog()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
