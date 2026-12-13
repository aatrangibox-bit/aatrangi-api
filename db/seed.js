require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const bcrypt = require("bcryptjs");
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

async function seed() {
  await prisma.$executeRawUnsafe("CREATE SEQUENCE IF NOT EXISTS order_seq START WITH 1001");

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.product.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.category.deleteMany();
  await prisma.giftPerson.deleteMany();
  await prisma.occasion.deleteMany();
  await prisma.priceBand.deleteMany();
  await prisma.subscriber.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.storeSetting.deleteMany();
  await prisma.user.deleteMany();

  await prisma.vendor.createMany({
    data: VENDORS.map((v, i) => ({
      id: v.id,
      name: v.name,
      tagline: v.tagline,
      city: v.city,
      story: v.story,
      since: v.since,
      image: v.image,
      specialties: v.specialties || [],
      sortOrder: i
    }))
  });

  await prisma.category.createMany({
    data: CATEGORIES.map((c, i) => ({
      id: c.id,
      label: c.label,
      emoji: c.emoji,
      image: c.image,
      blurb: c.blurb,
      sortOrder: i
    }))
  });

  await prisma.giftPerson.createMany({
    data: GIFT_PERSONS.map((g, i) => ({
      id: g.id,
      label: g.label,
      text: g.text,
      image: g.image,
      sortOrder: i
    }))
  });

  await prisma.occasion.createMany({
    data: OCCASIONS.map((o, i) => ({
      id: o.id,
      label: o.label,
      image: o.image,
      featured: !!o.featured,
      sortOrder: i
    }))
  });

  await prisma.priceBand.createMany({
    data: PRICE_BANDS.map((b, i) => ({
      id: b.id,
      label: b.label,
      minPrice: b.min,
      maxPrice: b.max,
      sortOrder: i
    }))
  });

  for (const p of PRODUCTS) {
    await prisma.product.create({
      data: {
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
        vendorId: p.vendorId || null,
        reviews: {
          create: (PRODUCT_REVIEWS[p.id] || PRODUCT_REVIEWS.default).map((r) => ({
            name: r.name,
            city: r.city,
            stars: r.stars,
            text: r.text,
            featured: false
          }))
        }
      }
    });
  }

  await prisma.review.createMany({
    data: REVIEWS.map((r) => ({
      name: r.name,
      city: r.city,
      stars: r.stars,
      text: r.text,
      featured: true
    }))
  });

  await prisma.storeSetting.create({
    data: {
      key: "meta",
      value: {
        announcement: "✦ FREE SHIPPING ON ORDERS ABOVE ₹999 ✦",
        freeShippingAt: 999,
        shippingFee: 79,
        tagline: "Stay Weird. Stay Aatrangi."
      }
    }
  });

  const hash = await bcrypt.hash("aatrangi123", 10);
  await prisma.user.create({
    data: {
      name: "Aatrangi Guest",
      email: "hello@aatrangi.test",
      phone: "9999999999",
      passwordHash: hash
    }
  });

  console.log(
    `Seeded ${PRODUCTS.length} products, ${CATEGORIES.length} categories, demo user hello@aatrangi.test / aatrangi123`
  );
}

seed()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
