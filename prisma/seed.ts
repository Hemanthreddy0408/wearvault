import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const img = (n: string) => [`/seed/${n}-1.svg`, `/seed/${n}-2.svg`];

const categories = [
  { name: "Men's Wear", slug: "mens-wear" },
  { name: "Women's Wear", slug: "womens-wear" },
  { name: "Casual Wear", slug: "casual-wear" },
  { name: "Formal Wear", slug: "formal-wear" },
  { name: "Ethnic Wear", slug: "ethnic-wear" },
];

const S = ["S", "M", "L", "XL"];
const products = [
  { name: "Washed Linen Shirt", cat: "mens-wear", price: 1499, sizes: S, colors: ["Sage"], img: "linen-shirt-sage", featured: true,
    description: "A relaxed-fit shirt in washed pure linen. Softens with every wash, breathes in humid weather and looks right with or without a tuck." },
  { name: "Oxford Button-Down", cat: "formal-wear", price: 1799, sizes: S, colors: ["Sky Blue"], img: "oxford-shirt-sky", featured: false,
    description: "Classic oxford weave in combed cotton with a soft collar roll. Smart enough for the office, easy enough for weekends." },
  { name: "Heavy Cotton Tee", cat: "casual-wear", price: 799, sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Ink", "Sand"], img: "cotton-tee-ink", featured: true,
    description: "240 GSM combed cotton with a ribbed collar that keeps its shape. A plain tee that actually holds up after a year of washing." },
  { name: "Everyday Crew Tee", cat: "casual-wear", price: 649, sizes: ["S", "M", "L", "XL"], colors: ["Sand"], img: "cotton-tee-sand", featured: false,
    description: "A lighter-weight tee for hot days. Pre-shrunk, with a slightly longer body so it stays tucked." },
  { name: "Indigo Block-Print Kurta", cat: "ethnic-wear", price: 2299, sizes: S, colors: ["Indigo"], img: "kurta-indigo", featured: true,
    description: "Hand block-printed cotton kurta with a mandarin collar, side slits and a fine embroidered hem band. Made for festivals and long family dinners." },
  { name: "Ivory Festive Kurta", cat: "ethnic-wear", price: 2799, sizes: S, colors: ["Ivory"], img: "kurta-ivory", featured: false,
    description: "Fine cotton-silk blend with subtle self-weave texture and a contrast placket. Pairs with a churidar or straight trousers." },
  { name: "Mustard Cotton Kurta", cat: "ethnic-wear", price: null, sizes: S, colors: ["Mustard"], img: "kurta-mustard", featured: false,
    description: "A bright everyday kurta in soft handloom cotton. Ask the dealer about bulk and wedding-party pricing." },
  { name: "Bottle Green Midi Dress", cat: "womens-wear", price: 2599, sizes: ["XS", "S", "M", "L"], colors: ["Bottle Green"], img: "dress-bottle", featured: true,
    description: "Fitted bodice, defined waist and a full skirt with room to move. Lined cotton-crepe that drapes without clinging." },
  { name: "Rose Summer Dress", cat: "womens-wear", price: 1999, sizes: ["XS", "S", "M", "L"], colors: ["Dusty Rose"], img: "dress-rose", featured: false,
    description: "A light, easy dress in breathable cotton voile. Adjustable straps and a flared hem." },
  { name: "Straight-Fit Chinos", cat: "mens-wear", price: 1699, sizes: ["28", "30", "32", "34", "36"], colors: ["Khaki"], img: "chinos-khaki", featured: false,
    description: "Stretch cotton twill chinos with a clean straight leg. Mid-rise, with deep pockets that don't pull." },
  { name: "Tailored Trousers", cat: "formal-wear", price: 2199, sizes: ["28", "30", "32", "34", "36"], colors: ["Charcoal"], img: "trousers-charcoal", featured: true,
    description: "Pleat-front trousers in a wool-blend suiting with a half-lined waistband and a sharp, lasting crease." },
  { name: "Unlined Cotton Blazer", cat: "formal-wear", price: 4499, sizes: S, colors: ["Navy", "Stone"], img: "blazer-navy", featured: false, isAvailable: false,
    description: "A soft-shouldered, unlined blazer that works over a tee or a shirt. Currently out of stock; tap Interested to hear when it returns." },
];

async function main() {
  const bySlug: Record<string, string> = {};
  for (const [i, c] of categories.entries()) {
    const row = await prisma.category.upsert({ where: { slug: c.slug }, update: { name: c.name, sortOrder: i }, create: { ...c, sortOrder: i } });
    bySlug[c.slug] = row.id;
  }

  if ((await prisma.product.count()) > 0) {
    console.log("Products already exist; skipping product seed.");
    return;
  }
  // Stagger createdAt so "newest first" has a stable, realistic order.
  for (const [i, p] of products.entries()) {
    await prisma.product.create({
      data: {
        name: p.name,
        description: p.description,
        categoryId: bySlug[p.cat],
        price: p.price,
        images: img(p.img),
        sizes: p.sizes,
        colors: p.colors,
        isFeatured: p.featured,
        isAvailable: p.isAvailable ?? true,
        createdAt: new Date(Date.now() - (products.length - i) * 86_400_000),
      },
    });
  }
  console.log(`Seeded ${categories.length} categories and ${products.length} products.`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
