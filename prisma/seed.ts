import { Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/lib/prisma';

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=600&auto=format&fit=crop&q=60`;

async function main() {
  console.log('Clearing existing data...');
  // Ordered delete to prevent foreign key constraint violations
  await prisma.review.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.passwordResetToken.deleteMany();

  console.log('Seeding Users...');
  const adminPasswordHash = await bcrypt.hash('admin123', 12);
  const customerPasswordHash = await bcrypt.hash('customer123', 12);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@ecommerce.com',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'customer@ecommerce.com',
      passwordHash: customerPasswordHash,
      role: Role.CUSTOMER,
      addresses: {
        create: {
          line1: '456 Customer Ave',
          city: 'Shop City',
          state: 'CA',
          postalCode: '90210',
          country: 'US',
          isDefault: true,
        },
      },
    },
  });

  console.log('Seeding Categories...');
  const beauty = await prisma.category.create({
    data: { name: 'Beauty & Personal Care', slug: 'beauty-personal-care' },
  });

  const books = await prisma.category.create({
    data: { name: 'Books & Stationery', slug: 'books-stationery' },
  });

  const clothing = await prisma.category.create({
    data: { name: 'Clothing & Apparel', slug: 'clothing-apparel' },
  });

  const electronics = await prisma.category.create({
    data: { name: 'Electronics', slug: 'electronics' },
  });

  const home = await prisma.category.create({
    data: { name: 'Home & Kitchen', slug: 'home-kitchen' },
  });

  const sports = await prisma.category.create({
    data: { name: 'Sports & Outdoors', slug: 'sports-outdoors' },
  });

  const toys = await prisma.category.create({
    data: { name: 'Toys & Games', slug: 'toys-games' },
  });

  console.log('Seeding Products...');

  // --- ELECTRONICS (8 Products) ---

  await prisma.product.create({
    data: {
      name: 'MacBook Pro 16" M3 Max',
      slug: 'macbook-pro-16-m3-max',
      description:
        'The ultimate laptop for developers, creators, and power users. Featuring the Apple M3 Max chip with 16-core CPU, 40-core GPU, 48GB unified memory, and 1TB SSD. Includes a stunning 16.2-inch Liquid Retina XDR display.',
      price: 3499.0,
      compareAtPrice: 3799.0,
      stock: 15,
      categoryId: electronics.id,
      brand: 'Apple',
      images: JSON.stringify([unsplash('1517336714731-489689fd1ca8')]),
      variants: {
        createMany: {
          data: [
            { name: 'Space Black / 48GB / 1TB', sku: 'AP-MBP16-SB-48', priceDelta: 0.0, stock: 10 },
            { name: 'Silver / 48GB / 1TB', sku: 'AP-MBP16-SL-48', priceDelta: 0.0, stock: 5 },
          ],
        },
      },
    },
  });

  const iphone = await prisma.product.create({
    data: {
      name: 'Apple iPhone 14 — 128GB, Unlocked',
      slug: 'apple-iphone-14-128gb',
      description:
        'A15 Bionic chip, a 6.1-inch Super Retina XDR display, and a dual-camera system with Photonic Engine for sharp low-light photos. Ceramic Shield front, durable aluminum frame, and all-day battery life. Factory unlocked and ready for any carrier.',
      price: 799.0,
      compareAtPrice: 899.0,
      stock: 30,
      categoryId: electronics.id,
      brand: 'Apple',
      images: JSON.stringify([unsplash('1511707171634-5f897ff02aa9')]),
      variants: {
        createMany: {
          data: [
            { name: 'Midnight / 128GB', sku: 'AP-IP14-MD-128', priceDelta: 0.0, stock: 18 },
            { name: 'Starlight / 128GB', sku: 'AP-IP14-ST-128', priceDelta: 0.0, stock: 12 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Sony WH-1000XM5 ANC Headphones',
      slug: 'sony-wh-1000xm5-anc-headphones',
      description:
        'Industry-leading noise canceling wireless over-ear headphones with two processors controlling 8 microphones, Auto NC Optimizer, and exceptional call quality with 4 beamforming microphones.',
      price: 398.0,
      compareAtPrice: 420.0,
      stock: 50,
      categoryId: electronics.id,
      brand: 'Sony',
      images: JSON.stringify([unsplash('1505740420928-5e560c06d30e')]),
      variants: {
        createMany: {
          data: [
            { name: 'Onyx Black', sku: 'SN-XM5-BK', priceDelta: 0.0, stock: 30 },
            { name: 'Platinum Silver', sku: 'SN-XM5-SL', priceDelta: 0.0, stock: 20 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Apple iPad 10.9-inch (10th Gen, 64GB)',
      slug: 'apple-ipad-10-9-10th-gen',
      description:
        'The colorful 10.9-inch iPad with the A14 Bionic chip delivers fluid multitasking, vivid Liquid Retina colors, and all-day battery life. Works with Apple Pencil for notes, sketching, and streaming anywhere.',
      price: 449.0,
      stock: 25,
      categoryId: electronics.id,
      brand: 'Apple',
      images: JSON.stringify([unsplash('1544244015-0df4b3ffc6b0')]),
      variants: {
        createMany: {
          data: [
            { name: 'Wi-Fi / 64GB', sku: 'AP-IPAD10-WF-64', priceDelta: 0.0, stock: 15 },
            { name: 'Wi-Fi / 256GB', sku: 'AP-IPAD10-WF-256', priceDelta: 200.0, stock: 10 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Sony Alpha 7 IV Mirrorless Camera',
      slug: 'sony-alpha-7-iv-mirrorless-camera',
      description:
        'The ideal hybrid mirrorless camera featuring a 33MP Exmor R CMOS sensor, high-speed BIONZ XR processing engine, advanced Real-time Eye AF, and up to 4K 60p video capture with 10-bit color depth.',
      price: 2499.0,
      stock: 12,
      categoryId: electronics.id,
      brand: 'Sony',
      images: JSON.stringify([unsplash('1516035069371-29a1b244cc32')]),
    },
  });

  await prisma.product.create({
    data: {
      name: 'Keychron Q1 Mechanical Keyboard',
      slug: 'keychron-q1-mechanical-keyboard',
      description:
        'Fully customizable, 75% layout mechanical keyboard with full CNC aluminum body, double-gasket design, QMK/VIA support, hot-swappable switches, and south-facing RGB backlights.',
      price: 189.0,
      stock: 40,
      categoryId: electronics.id,
      brand: 'Keychron',
      images: JSON.stringify([unsplash('1618384887929-16ec33fab9ef')]),
      variants: {
        createMany: {
          data: [
            { name: 'Gateron Brown Switches', sku: 'KC-Q1-BRN', priceDelta: 0.0, stock: 20 },
            { name: 'Gateron Red Switches', sku: 'KC-Q1-RED', priceDelta: 0.0, stock: 20 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'JBL Charge 5 Waterproof Speaker',
      slug: 'jbl-charge-5-waterproof-speaker',
      description:
        'Take the party with you in any weather. Delivering bold JBL Original Pro Sound, with an optimized long excursion driver, separate tweeter, and dual pumping bass radiators. Up to 20 hours of playtime.',
      price: 179.95,
      stock: 45,
      categoryId: electronics.id,
      brand: 'JBL',
      images: JSON.stringify([unsplash('1608043152269-423dbba4e7e1')]),
    },
  });

  await prisma.product.create({
    data: {
      name: 'Apex Smart Sport Watch Ultra',
      slug: 'apex-smart-sport-watch-ultra',
      description:
        'A premium round-face outdoor sports watch with precise GPS tracking, built-in altimeter, optical heart rate sensor, and up to 14 days of battery life. Swimproof to 50 meters, with a crisp AMOLED display readable in direct sunlight.',
      price: 249.0,
      stock: 60,
      categoryId: electronics.id,
      brand: 'Apex',
      images: JSON.stringify([unsplash('1523275335684-37898b6baf30')]),
      variants: {
        createMany: {
          data: [
            { name: 'Polar White / 42mm', sku: 'AP-WUT-WH-42', priceDelta: 0.0, stock: 30 },
            { name: 'Polar White / 46mm', sku: 'AP-WUT-WH-46', priceDelta: 30.0, stock: 30 },
          ],
        },
      },
    },
  });

  // --- CLOTHING & APPAREL (5 Products) ---

  await prisma.product.create({
    data: {
      name: 'Essential Crewneck T-Shirt',
      slug: 'essential-crewneck-t-shirt',
      description:
        'A wardrobe staple cut from soft, combed ringspun cotton with a clean crew neckline and a relaxed-yet-true fit. Pre-shrunk and garment-washed so it holds its shape wash after wash.',
      price: 29.99,
      stock: 150,
      categoryId: clothing.id,
      brand: 'AuraWear',
      images: JSON.stringify([unsplash('1521572163474-6864f9cf17ab')]),
      variants: {
        createMany: {
          data: [
            { name: 'White / S', sku: 'AW-CT-WHT-S', priceDelta: 0.0, stock: 50 },
            { name: 'White / M', sku: 'AW-CT-WHT-M', priceDelta: 0.0, stock: 50 },
            { name: 'White / L', sku: 'AW-CT-WHT-L', priceDelta: 0.0, stock: 50 },
          ],
        },
      },
    },
  });

  const jeans = await prisma.product.create({
    data: {
      name: 'Classic Straight-Fit Jeans',
      slug: 'classic-straight-fit-jeans',
      description:
        'Straight-leg jeans in deep indigo denim with a touch of stretch for everyday comfort. Finished with classic five-pocket styling, contrast topstitching, and a button fly.',
      price: 89.0,
      stock: 80,
      categoryId: clothing.id,
      brand: 'DenimCo',
      images: JSON.stringify([unsplash('1542272604-787c3835535d')]),
      variants: {
        createMany: {
          data: [
            { name: 'Indigo / 30', sku: 'DC-SJ-IND-30', priceDelta: 0.0, stock: 40 },
            { name: 'Indigo / 32', sku: 'DC-SJ-IND-32', priceDelta: 0.0, stock: 40 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Kids Chambray Button-Down Shirt',
      slug: 'kids-chambray-button-down-shirt',
      description:
        'A soft chambray button-down with an easy fit for active kids. Breathable cotton weave, rounded hem, and durable buttons that stand up to playground adventures.',
      price: 34.0,
      stock: 60,
      categoryId: clothing.id,
      brand: 'Little Threads',
      images: JSON.stringify([unsplash('1596755094514-f87e34085b2c')]),
      variants: {
        createMany: {
          data: [
            { name: 'Chambray / 4-5Y', sku: 'LT-CS-CH-45', priceDelta: 0.0, stock: 30 },
            { name: 'Chambray / 6-7Y', sku: 'LT-CS-CH-67', priceDelta: 0.0, stock: 30 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Bifold Leather Wallet',
      slug: 'bifold-leather-wallet',
      description:
        'Full-grain leather bifold that softens beautifully with use. Six card slots, two hidden pockets, and a divided cash compartment — slim enough for a front pocket.',
      price: 49.0,
      stock: 90,
      categoryId: clothing.id,
      brand: 'HeritageCo',
      images: JSON.stringify([unsplash('1627123424574-724758594e93')]),
      variants: {
        createMany: {
          data: [
            { name: 'Cognac Brown', sku: 'HC-BW-COG', priceDelta: 0.0, stock: 50 },
            { name: 'Classic Black', sku: 'HC-BW-BLK', priceDelta: 0.0, stock: 40 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Minimalist Leather-Strap Watch',
      slug: 'minimalist-leather-strap-watch',
      description:
        'A quietly elegant timepiece with a slim rose-gold case, domed dial, and genuine leather strap. Japanese quartz movement and 5 ATM water resistance for everyday wear.',
      price: 129.0,
      stock: 45,
      categoryId: clothing.id,
      brand: 'Meridian',
      images: JSON.stringify([unsplash('1524592094714-0f0654e20314')]),
      variants: {
        createMany: {
          data: [
            { name: 'Rose Gold / Tan Strap', sku: 'MR-LW-RG-TAN', priceDelta: 0.0, stock: 25 },
            { name: 'Silver / Brown Strap', sku: 'MR-LW-SL-BRN', priceDelta: 0.0, stock: 20 },
          ],
        },
      },
    },
  });

  // --- HOME & KITCHEN (5 Products) ---

  await prisma.product.create({
    data: {
      name: 'Smart Navigation Robot Vacuum Mop',
      slug: 'smart-navigation-robot-vacuum-mop',
      description:
        'Fully automated smart home vacuum cleaner utilizing LiDAR mapping to bypass obstacles. Sweeps, vacuums, and damp-mops floors, returning automatically to its self-empty base station.',
      price: 499.0,
      compareAtPrice: 599.0,
      stock: 20,
      categoryId: home.id,
      brand: 'RoboClean',
      images: JSON.stringify([unsplash('1558317374-067fb5f30001')]),
    },
  });

  await prisma.product.create({
    data: {
      name: 'Down-Alternative Bed Pillow',
      slug: 'down-alternative-bed-pillow',
      description:
        'A medium-profile pillow stuffed with silky down-alternative fibers that mimic the loft of real down — without the allergens. The cotton sateen shell is cool to the touch and machine washable.',
      price: 49.0,
      stock: 120,
      categoryId: home.id,
      brand: 'Cloudrest',
      images: JSON.stringify([unsplash('1584100936595-c0654b55a2e2')]),
      variants: {
        createMany: {
          data: [
            { name: 'Standard / Medium-Firm', sku: 'CR-AP-STD', priceDelta: 0.0, stock: 70 },
            { name: 'Queen / Medium-Firm', sku: 'CR-AP-QEN', priceDelta: 10.0, stock: 50 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Single-Origin Espresso Beans, 340g',
      slug: 'single-origin-espresso-beans-340g',
      description:
        'Roasted to order for espresso: a full-bodied single-origin lot with notes of dark chocolate, toasted almond, and a caramel finish. Order whole bean or ground for your brewer.',
      price: 24.5,
      stock: 100,
      categoryId: home.id,
      brand: 'ApexBrew',
      images: JSON.stringify([unsplash('1517668808822-9ebb02f2a0e6')]),
      variants: {
        createMany: {
          data: [
            { name: 'Whole Bean / 340g', sku: 'AB-EB-WB-340', priceDelta: 0.0, stock: 60 },
            { name: 'Ground / 340g', sku: 'AB-EB-GD-340', priceDelta: 0.0, stock: 40 },
          ],
        },
      },
    },
  });

  const espressoMaker = await prisma.product.create({
    data: {
      name: 'ApexBrew Espresso Coffee Maker',
      slug: 'apexbrew-espresso-coffee-maker',
      description:
        'Precision automated home espresso station. Delivers 15 bars of professional pressure to extract thick, rich crema, with integrated manual steam wand for micro-foam milk texturing.',
      price: 199.0,
      stock: 35,
      categoryId: home.id,
      brand: 'ApexBrew',
      images: JSON.stringify([
        'https://images.pexels.com/photos/12420819/pexels-photo-12420819.png?auto=compress&cs=tinysrgb&w=600',
      ]),
    },
  });

  await prisma.product.create({
    data: {
      name: 'Stoneware Cappuccino Cup Set',
      slug: 'stoneware-cappuccino-cup-set',
      description:
        'Hand-glazed stoneware cups with a wide mouth that gives latte art room to breathe. Comfortable handle, chip-resistant finish, and a weight that feels substantial in hand. Set of two.',
      price: 36.0,
      stock: 70,
      categoryId: home.id,
      brand: 'Hearth & Home',
      images: JSON.stringify([unsplash('1509042239860-f550ce710b93')]),
      variants: {
        createMany: {
          data: [
            { name: 'Set of 2', sku: 'HH-CC-SET2', priceDelta: 0.0, stock: 45 },
            { name: 'Set of 4', sku: 'HH-CC-SET4', priceDelta: 28.0, stock: 25 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Cast Iron Pre-seasoned Skillet',
      slug: 'cast-iron-pre-seasoned-skillet',
      description:
        'The kitchen workhorse. A 10.25-inch cast iron skillet pre-seasoned with 100% natural vegetable oil, providing an exceptionally smooth nonstick layer that retains heat evenly.',
      price: 39.99,
      stock: 90,
      categoryId: home.id,
      brand: 'HeritageCo',
      images: JSON.stringify([
        'https://images.pexels.com/photos/33429151/pexels-photo-33429151/free-photo-of-tasty-campfire-meal-in-cast-iron-skillet.jpeg?auto=compress&cs=tinysrgb&w=600',
      ]),
    },
  });

  await prisma.product.create({
    data: {
      name: 'Shogun Series 8-inch Chef Knife',
      slug: 'shogun-series-8-inch-chef-knife',
      description:
        'Masterfully forged high-carbon German steel knife. Features an ultra-sharp hand-finished edge, full-tang triple-riveted ergonomic Pakkawood handle, and a custom sheath cover.',
      price: 95.0,
      stock: 40,
      categoryId: home.id,
      brand: 'Shogun',
      images: JSON.stringify([
        'https://images.pexels.com/photos/16494792/pexels-photo-16494792/free-photo-of-sharp-kitchen-knife.jpeg?auto=compress&cs=tinysrgb&w=600',
      ]),
    },
  });

  await prisma.product.create({
    data: {
      name: 'Digital Touchscreen Air Fryer Oven',
      slug: 'digital-touchscreen-air-fryer-oven',
      description:
        'Cook delicious meals with up to 85% less oil than traditional deep frying. Features 10 convenient preset cooking menus, 5.8-quart nonstick basket, and quiet-operating fan.',
      price: 129.0,
      stock: 50,
      categoryId: home.id,
      brand: 'CookMaster',
      images: JSON.stringify([
        'https://images.pexels.com/photos/35285814/pexels-photo-35285814/free-photo-of-crispy-chicken-pieces-in-modern-air-fryer.jpeg?auto=compress&cs=tinysrgb&w=600',
      ]),
    },
  });

  // --- BEAUTY & PERSONAL CARE (5 Products) ---

  await prisma.product.create({
    data: {
      name: 'Hydrating Daily Face Moisturizer',
      slug: 'hydrating-daily-face-moisturizer',
      description:
        'A lightweight daily moisturizer with hyaluronic acid and ceramides that replenishes thirsty skin and strengthens the moisture barrier. Absorbs fast and layers well under sunscreen and makeup.',
      price: 38.0,
      stock: 60,
      categoryId: beauty.id,
      brand: 'Curology',
      images: JSON.stringify([unsplash('1556228720-195a672e8a03')]),
    },
  });

  await prisma.product.create({
    data: {
      name: 'Chanel N°5 Eau de Parfum',
      slug: 'chanel-no5-eau-de-parfum',
      description:
        'The iconic floral-aldehyde fragrance launched in 1921 — a bouquet of May rose, jasmine, and vanilla over a soft aldehydic sparkle. Timeless, unmistakable, and endlessly elegant.',
      price: 135.0,
      stock: 30,
      categoryId: beauty.id,
      brand: 'Chanel',
      images: JSON.stringify([unsplash('1541643600914-78b084683601')]),
      variants: {
        createMany: {
          data: [
            { name: '50ml', sku: 'CH-N5-50', priceDelta: 0.0, stock: 20 },
            { name: '100ml', sku: 'CH-N5-100', priceDelta: 70.0, stock: 10 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Everyday Makeup Essentials Kit',
      slug: 'everyday-makeup-essentials-kit',
      description:
        'Everything for an everyday look in one set: buildable eyeshadow palette, creamy lipstick, definition mascara, blush, and a set of soft-bristle brushes that blend like a dream.',
      price: 59.0,
      stock: 50,
      categoryId: beauty.id,
      brand: 'Bloom',
      images: JSON.stringify([unsplash('1596462502278-27bfdc403348')]),
    },
  });

  await prisma.product.create({
    data: {
      name: 'Nourishing Repair Shampoo',
      slug: 'nourishing-repair-shampoo',
      description:
        'A sulfate-free shampoo powered by cold-pressed coconut oil that cleanses gently while restoring shine and softness. Safe for color-treated hair and fine textures alike.',
      price: 28.0,
      stock: 80,
      categoryId: beauty.id,
      brand: 'CocoCoil',
      images: JSON.stringify([unsplash('1526947425960-945c6e72858f')]),
      variants: {
        createMany: {
          data: [
            { name: '355ml', sku: 'CC-RS-355', priceDelta: 0.0, stock: 50 },
            { name: '710ml', sku: 'CC-RS-710', priceDelta: 16.0, stock: 30 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Bamboo Toothbrush, 4-Pack',
      slug: 'bamboo-toothbrush-4-pack',
      description:
        'Made from fast-growing bamboo with soft, BPA-free bristles — a small switch that keeps plastic out of landfills. The four-pack keeps the whole bathroom stocked.',
      price: 12.99,
      stock: 150,
      categoryId: beauty.id,
      brand: 'EverBamboo',
      images: JSON.stringify([unsplash('1607613009820-a29f7bb81c04')]),
      variants: {
        createMany: {
          data: [
            { name: 'Soft Bristle', sku: 'EB-BT-SOFT', priceDelta: 0.0, stock: 80 },
            { name: 'Medium Bristle', sku: 'EB-BT-MED', priceDelta: 0.0, stock: 70 },
          ],
        },
      },
    },
  });

  // --- BOOKS & STATIONERY (4 Products) ---

  await prisma.product.create({
    data: {
      name: 'Milk and Honey — Rupi Kaur (Paperback)',
      slug: 'milk-and-honey-rupi-kaur',
      description:
        'Rupi Kaur’s debut collection pairs spare, luminous poems with her own illustrations. A modern classic on love, loss, trauma, and healing — read in an afternoon, remembered for years.',
      price: 14.99,
      stock: 70,
      categoryId: books.id,
      brand: 'Andrews McMeel',
      images: JSON.stringify([unsplash('1544947950-fa07a98d237f')]),
    },
  });

  await prisma.product.create({
    data: {
      name: 'Spiral-Bound Ruled Notebook, A5',
      slug: 'spiral-bound-ruled-notebook-a5',
      description:
        'Lay-flat spiral binding, thick 100gsm pages that resist ink bleed-through, and a clean ruled grid. The sturdy cover survives a backpack all semester.',
      price: 12.5,
      stock: 140,
      categoryId: books.id,
      brand: 'Papier',
      images: JSON.stringify([unsplash('1531346878377-a5be20888e57')]),
      variants: {
        createMany: {
          data: [
            { name: 'A5 / Ruled', sku: 'PP-NB-A5-RUL', priceDelta: 0.0, stock: 80 },
            { name: 'A5 / Dotted', sku: 'PP-NB-A5-DOT', priceDelta: 0.0, stock: 60 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Fine-Point Rollerball Pen',
      slug: 'fine-point-rollerball-pen',
      description:
        'A precise 0.5mm rollerball with ceramic-ball technology for an even, skip-free line. Pigmented ink dries in a flash and does not smudge — refillable, too.',
      price: 18.0,
      stock: 200,
      categoryId: books.id,
      brand: 'Inkwell',
      images: JSON.stringify([unsplash('1583485088034-697b5bc54ccd')]),
      variants: {
        createMany: {
          data: [
            { name: '0.5mm / Black', sku: 'INK-RB-05-BK', priceDelta: 0.0, stock: 110 },
            { name: '0.7mm / Blue', sku: 'INK-RB-07-BL', priceDelta: 0.0, stock: 90 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: "Writer's Lined Journal",
      slug: 'writers-lined-journal',
      description:
        'A cloth-bound journal with smooth, fountain-pen-friendly paper and a ribbon marker to hold your place. Lined pages, expanding back pocket, lies flat when open.',
      price: 22.0,
      stock: 90,
      categoryId: books.id,
      brand: 'Papier',
      images: JSON.stringify([unsplash('1517842645767-c639042777db')]),
    },
  });

  // --- SPORTS & OUTDOORS (4 Products) ---

  await prisma.product.create({
    data: {
      name: 'Non-Slip Exercise Yoga Mat',
      slug: 'non-slip-exercise-yoga-mat',
      description:
        'A dense, cushioned mat with a closed-cell surface that grips even during the sweatiest flow. 6mm of joint-friendly padding, easy-clean finish, and a carrying strap included.',
      price: 45.0,
      stock: 75,
      categoryId: sports.id,
      brand: 'ZenFlow',
      images: JSON.stringify([unsplash('1601925260368-ae2f83cf8b7f')]),
      variants: {
        createMany: {
          data: [
            { name: 'Teal / 6mm', sku: 'ZF-YM-6-TEAL', priceDelta: 0.0, stock: 40 },
            { name: 'Black / 6mm', sku: 'ZF-YM-6-BLK', priceDelta: 0.0, stock: 35 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Olympic Barbell & Weight Plate Set',
      slug: 'olympic-barbell-weight-plate-set',
      description:
        'A complete home-gym foundation: Olympic barbell with knurled grip, rubber-coated plates, and spring collars. Start at 150 pounds and build to 300 as your lifts progress.',
      price: 349.0,
      stock: 20,
      categoryId: sports.id,
      brand: 'IronCore',
      images: JSON.stringify([unsplash('1517836357463-d25dfeac3438')]),
      variants: {
        createMany: {
          data: [
            { name: '150 lb Set', sku: 'IC-OBS-150', priceDelta: 0.0, stock: 12 },
            { name: '300 lb Set', sku: 'IC-OBS-300', priceDelta: 150.0, stock: 8 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Two-Person Camping Tent',
      slug: 'two-person-camping-tent',
      description:
        'A freestanding two-person tent with a waterproof rainfly, taped floor seams, and two vestibules for gear. Sets up in minutes and packs down small enough for the trail.',
      price: 189.0,
      stock: 35,
      categoryId: sports.id,
      brand: 'Trailhead',
      images: JSON.stringify([unsplash('1504280390367-361c6d9f38f4')]),
      variants: {
        createMany: {
          data: [
            { name: 'Signal Orange', sku: 'TH-T2-ORG', priceDelta: 0.0, stock: 20 },
            { name: 'Forest Green', sku: 'TH-T2-FOR', priceDelta: 0.0, stock: 15 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Thermal Steel Vacuum Water Bottle',
      slug: 'thermal-steel-vacuum-water-bottle',
      description:
        'Double-walled copper-lined vacuum insulation made of 18/8 food-grade stainless steel. Keeps drinks ice cold for up to 24 hours or piping hot for up to 12 hours.',
      price: 32.0,
      stock: 150,
      categoryId: sports.id,
      brand: 'HydroAura',
      images: JSON.stringify([unsplash('1602143407151-7111542de6e8')]),
      variants: {
        createMany: {
          data: [
            { name: 'Forest Green / 32oz', sku: 'HA-TS-GRN-32', priceDelta: 0.0, stock: 80 },
            { name: 'Matte Black / 32oz', sku: 'HA-TS-BLK-32', priceDelta: 0.0, stock: 70 },
          ],
        },
      },
    },
  });

  // --- TOYS & GAMES (5 Products) ---

  await prisma.product.create({
    data: {
      name: 'Word Dice Party Game',
      slug: 'word-dice-party-game',
      description:
        'Roll, race, and shout out words before the timer runs down. Colorful letter dice, simple rules learned in thirty seconds, and enough chaos for the whole table.',
      price: 24.99,
      stock: 65,
      categoryId: toys.id,
      brand: 'PlayForge',
      images: JSON.stringify([unsplash('1611996575749-79a3a250f948')]),
    },
  });

  await prisma.product.create({
    data: {
      name: 'Classic Wooden Chess Set',
      slug: 'classic-wooden-chess-set',
      description:
        'A weighted wooden chess set with hand-finished pieces on a folding board. Felt-lined bases protect the squares, and the Staunton pieces feel satisfying to move.',
      price: 59.0,
      stock: 40,
      categoryId: toys.id,
      brand: 'PlayForge',
      images: JSON.stringify([unsplash('1529699211952-734e80c4d42b')]),
    },
  });

  await prisma.product.create({
    data: {
      name: 'Plush Teddy Bear, 14-inch',
      slug: 'plush-teddy-bear-14-inch',
      description:
        'An ultra-soft bear in creamy plush with embroidered eyes that stay put, stuffed firmly enough for hugs and light enough for little arms. Surface washable.',
      price: 34.99,
      stock: 85,
      categoryId: toys.id,
      brand: 'Cuddle & Co',
      images: JSON.stringify([unsplash('1559454403-b8fb88521f11')]),
    },
  });

  await prisma.product.create({
    data: {
      name: 'Building Bricks Classic Set, 500 pcs',
      slug: 'building-bricks-classic-set-500pcs',
      description:
        'Hundreds of classic building bricks in every color, compatible with all major brick systems. Sparks open-ended building for kids — and the occasional grown-up.',
      price: 49.99,
      stock: 55,
      categoryId: toys.id,
      brand: 'PlayForge',
      images: JSON.stringify([unsplash('1587654780291-39c9404d746b')]),
      variants: {
        createMany: {
          data: [
            { name: '500 Pieces', sku: 'PF-BR-500', priceDelta: 0.0, stock: 35 },
            { name: '1000 Pieces', sku: 'PF-BR-1000', priceDelta: 30.0, stock: 20 },
          ],
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      name: 'Mini Figure Collectible Pack',
      slug: 'mini-figure-collectible-pack',
      description:
        'A surprise assortment of figures with unique faces, outfits, and accessories — collect, trade, and build out your city. Each pack is a mystery until it is opened.',
      price: 19.99,
      stock: 110,
      categoryId: toys.id,
      brand: 'PlayForge',
      images: JSON.stringify([unsplash('1558060370-d644479cb6f7')]),
      variants: {
        createMany: {
          data: [
            { name: 'Mystery Figure x5', sku: 'PF-MFP-5', priceDelta: 0.0, stock: 60 },
            { name: 'Mystery Figure x10', sku: 'PF-MFP-10', priceDelta: 12.0, stock: 50 },
          ],
        },
      },
    },
  });

  console.log('Curating the homepage edit...');
  const featuredSlugs = [
    'macbook-pro-16-m3-max',
    'sony-wh-1000xm5-anc-headphones',
    'minimalist-leather-strap-watch',
    'essential-crewneck-t-shirt',
    'apexbrew-espresso-coffee-maker',
    'stoneware-cappuccino-cup-set',
    'classic-straight-fit-jeans',
    'two-person-camping-tent',
  ];

  await Promise.all(
    featuredSlugs.map((slug, featuredRank) =>
      prisma.product.updateMany({
        where: { slug },
        data: { isFeatured: true, featuredRank },
      })
    )
  );

  console.log('Seeding Reviews...');

  await prisma.review.create({
    data: {
      productId: iphone.id,
      userId: customer.id,
      rating: 5,
      comment:
        'Still fast after a year, the battery lasts me all day, and the camera nails night shots. Unlocked and activated on my carrier in minutes.',
    },
  });

  await prisma.review.create({
    data: {
      productId: jeans.id,
      userId: customer.id,
      rating: 4,
      comment:
        'Great denim — sturdy but with just enough stretch, and the indigo has not faded after a dozen washes. True to size.',
    },
  });

  await prisma.review.create({
    data: {
      productId: espressoMaker.id,
      userId: customer.id,
      rating: 5,
      comment: 'Brewing thick, rich espresso in under a minute! Highly recommended for coffee enthusiasts.',
    },
  });

  // Seed Default Site Settings ONLY if they do not exist
  console.log('Seeding Default Site Settings...');
  const settingsData = [
    { key: 'siteTitle', value: 'ghizlaneStore - Premium E-Commerce Storefront' },
    { key: 'seoDescription', value: 'A secure, modern, and beautiful online shopping experience.' },
    { key: 'logoText', value: 'ghizlaneStore' },
    { key: 'logoUrl', value: '' },
    { key: 'faviconUrl', value: '/favicon.ico' },
    { key: 'footerText', value: '© 2026 ghizlaneStore.com Inc. All rights reserved.' },
    { key: 'footerMailAddress', value: 'ismailanjar52@gmail.com' },
    { key: 'footerOfficeAddress', value: 'Brescia, Italy\nPhone: +39 371 308 1159' },
    { key: 'socialFacebook', value: 'https://facebook.com' },
    { key: 'socialTwitter', value: 'https://twitter.com' },
    { key: 'socialYoutube', value: 'https://youtube.com' },
    { key: 'socialInstagram', value: 'https://instagram.com' },
    { key: 'currencyCode', value: 'USD' },
    { key: 'logoDisplayType', value: 'both' },
    {
      key: 'heroBanners',
      value: JSON.stringify([
        {
          id: '1',
          imageUrl:
            'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80',
          title: 'Elevate Your Space with Curated Essentials',
          subtitle: 'Explore handpicked electronics, premium apparel, and modern home utilities.',
          buttonText: 'Shop the catalog',
          buttonLink: '/shop'
        },
        {
          id: '2',
          imageUrl:
            'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1600&q=80',
          title: 'Big Deals on Electronics',
          subtitle: 'Discover verified deals on smartphones, apparel, and coffee appliances.',
          buttonText: 'Explore tech',
          buttonLink: '/shop?category=electronics#catalog'
        }
      ])
    },
  ];

  for (const item of settingsData) {
    const existing = await prisma.setting.findUnique({
      where: { key: item.key }
    });
    if (!existing) {
      await prisma.setting.create({ data: item });
    } else if (existing.value.includes('AuraStore')) {
      await prisma.setting.update({
        where: { key: item.key },
        data: { value: item.value }
      });
    }
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
