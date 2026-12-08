import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import "dotenv/config";
import { PrismaClient } from "@/prisma/client";
import { hashPassword } from "@/common/utils/hash.util";

const getDicebearAvatar = (seed: string) =>
  `https://api.dicebear.com/9.x/identicon/svg?seed=${encodeURIComponent(seed)}&background=%23ffffff`;

async function main(prisma: PrismaClient, environment: string) {
  switch (environment) {
    case "development": {
      const adminPassword =
        process.env["SEED_ADMIN_PASSWORD"] || "Thisisapassword123";
      const customerPassword =
        process.env["SEED_CUSTOMER_PASSWORD"] || "Thisisapassword123";

      if (
        process.env["NODE_ENV"] === "production" &&
        (!process.env["SEED_ADMIN_PASSWORD"] ||
          !process.env["SEED_CUSTOMER_PASSWORD"])
      ) {
        console.warn(
          "Seed is using the public demo passwords. Set SEED_ADMIN_PASSWORD and SEED_CUSTOMER_PASSWORD on this host.",
        );
      }

      // ── Roles ────────────────────────────────────────────────────────────
      const adminRole = await prisma.role.upsert({
        where: { name: "admin" },
        update: {},
        create: { name: "admin", description: "Quản trị viên" },
      });
      const userRole = await prisma.role.upsert({
        where: { name: "user" },
        update: {},
        create: { name: "user", description: "Khách hàng" },
      });

      // ── Users ─────────────────────────────────────────────────────────────
      const adminEmail = "admin@gmail.com";
      await prisma.user.upsert({
        where: { email: adminEmail },
        update: {},
        create: {
          email: adminEmail,
          password: hashPassword(adminPassword),
          name: "Admin",
          roleId: adminRole.id,
          avatar: getDicebearAvatar(adminEmail),
        },
      });

      const customerEmail = "customer@gmail.com";
      await prisma.user.upsert({
        where: { email: customerEmail },
        update: {},
        create: {
          email: customerEmail,
          password: hashPassword(customerPassword),
          name: "Nguyễn Văn A",
          roleId: userRole.id,
          avatar: getDicebearAvatar(customerEmail),
          phone: "0901234567",
          address: "123 Nguyễn Huệ, Quận 1, TP.HCM",
        },
      });

      // ── Brands ────────────────────────────────────────────────────────────
      const brandData = [
        { name: "Dell", description: "Thương hiệu máy tính Dell của Mỹ" },
        {
          name: "HP",
          description: "Hewlett-Packard – thương hiệu máy tính toàn cầu",
        },
        {
          name: "Lenovo",
          description: "Thương hiệu máy tính hàng đầu Trung Quốc",
        },
        { name: "Asus", description: "Thương hiệu công nghệ đến từ Đài Loan" },
        {
          name: "Acer",
          description: "Thương hiệu laptop phổ biến từ Đài Loan",
        },
        { name: "Apple", description: "Thương hiệu công nghệ cao cấp của Mỹ" },
        {
          name: "Logitech",
          description: "Thương hiệu phụ kiện máy tính hàng đầu thế giới",
        },
        { name: "Razer", description: "Thương hiệu gaming gear cao cấp" },
        {
          name: "SteelSeries",
          description: "Thương hiệu phụ kiện gaming chuyên nghiệp",
        },
        {
          name: "Kingston",
          description: "Thương hiệu thiết bị lưu trữ và bộ nhớ",
        },
      ];

      const brands: Record<string, string> = {};
      for (const b of brandData) {
        const brand = await prisma.brand.upsert({
          where: { name: b.name },
          update: {},
          create: b,
        });
        brands[b.name] = brand.id;
      }

      // ── Categories ────────────────────────────────────────────────────────
      const laptopParent = await prisma.category.upsert({
        where: { name: "Laptop" },
        update: {},
        create: { name: "Laptop", description: "Máy tính xách tay" },
      });
      const accessoryParent = await prisma.category.upsert({
        where: { name: "Phụ kiện" },
        update: {},
        create: { name: "Phụ kiện", description: "Phụ kiện máy tính" },
      });

      const categoryData = [
        {
          name: "Laptop Gaming",
          description: "Laptop dành cho game thủ",
          parentId: laptopParent.id,
        },
        {
          name: "Laptop Văn phòng",
          description: "Laptop dành cho công việc văn phòng",
          parentId: laptopParent.id,
        },
        {
          name: "Laptop Đồ họa",
          description: "Laptop dành cho thiết kế đồ họa",
          parentId: laptopParent.id,
        },
        {
          name: "Chuột",
          description: "Chuột máy tính",
          parentId: accessoryParent.id,
        },
        {
          name: "Bàn phím",
          description: "Bàn phím máy tính",
          parentId: accessoryParent.id,
        },
        {
          name: "Tai nghe",
          description: "Tai nghe máy tính",
          parentId: accessoryParent.id,
        },
        {
          name: "Màn hình",
          description: "Màn hình máy tính",
          parentId: accessoryParent.id,
        },
        {
          name: "Túi laptop",
          description: "Túi đựng laptop",
          parentId: accessoryParent.id,
        },
      ];

      const categories: Record<string, string> = {};
      for (const c of categoryData) {
        const cat = await prisma.category.upsert({
          where: { name: c.name },
          update: {},
          create: c,
        });
        categories[c.name] = cat.id;
      }

      // ── Products ──────────────────────────────────────────────────────────
      const productData = [
        // Laptop Gaming
        {
          name: "ASUS ROG Strix G16 2024",
          slug: "asus-rog-strix-g16-2024",
          description:
            'Laptop gaming mạnh mẽ với Intel Core i9-14900HX, RTX 4070, RAM 16GB DDR5, SSD 1TB, màn hình 16" 240Hz QHD+',
          price: 45990000,
          stock: 15,
          brandId: brands["Asus"],
          categoryId: categories["Laptop Gaming"],
          images: [
            {
              url: "https://2tmobile.com/wp-content/uploads/2024/08/asus-rog-strix-g16-2024-g614-2tmobile.jpg",
              isPrimary: true,
            },
          ],
        },
        {
          name: "Lenovo LOQ 15IAX9I",
          slug: "lenovo-loq-15iax9i",
          description:
            'Laptop gaming tầm trung với Intel Core i5-12450HX, RTX 3050, RAM 16GB, SSD 512GB, màn hình 15.6" 144Hz FHD',
          price: 22990000,
          stock: 20,
          brandId: brands["Lenovo"],
          categoryId: categories["Laptop Gaming"],
          images: [
            {
              url: "https://bizweb.dktcdn.net/100/386/618/products/15iax9-1-a5ebc977-c846-433d-a82a-9ef8afa75b76-f88eacb0-3ff1-47ab-9f52-13ec3769f4b2.jpg?v=1736306419073",
              isPrimary: true,
            },
          ],
        },
        {
          name: "Acer Nitro V 15 ANV15-51",
          slug: "acer-nitro-v-15-anv15-51",
          description:
            'Laptop gaming entry-level với Intel Core i5-13420H, RTX 4050, RAM 8GB, SSD 512GB, màn hình 15.6" 144Hz FHD',
          price: 19990000,
          stock: 25,
          brandId: brands["Acer"],
          categoryId: categories["Laptop Gaming"],
          images: [
            {
              url: "https://giaiphapvanphong.vn/Image/Picture/Acer/Laptop/ANV15-51-534U.jpg",
              isPrimary: true,
            },
          ],
        },
        // Laptop Văn phòng
        {
          name: "Dell Inspiron 15 3520",
          slug: "dell-inspiron-15-3520",
          description:
            'Laptop văn phòng bền bỉ với Intel Core i5-1235U, RAM 8GB, SSD 512GB, màn hình 15.6" FHD, pin 12 giờ',
          price: 14990000,
          stock: 30,
          brandId: brands["Dell"],
          categoryId: categories["Laptop Văn phòng"],
          images: [
            {
              url: "https://product.hstatic.net/200000680839/product/47570_laptop_dell_inspiron_15_3520_71027003__1__324da822605c4727bcc773cfbdf55301.jpg",
              isPrimary: true,
            },
          ],
        },
        {
          name: "HP Pavilion 15-eg3091TU",
          slug: "hp-pavilion-15-eg3091tu",
          description:
            'Laptop văn phòng mỏng nhẹ với Intel Core i5-1335U, RAM 16GB, SSD 512GB, màn hình 15.6" FHD IPS',
          price: 16490000,
          stock: 22,
          brandId: brands["HP"],
          categoryId: categories["Laptop Văn phòng"],
          images: [
            {
              url: "https://anphat.com.vn/media/product/45799_laptop_hp_pavilion_15_eg3091tu_8c5l2pa_anphatpc_34.jpg",
              isPrimary: true,
            },
          ],
        },
        {
          name: "Apple MacBook Air M2 2023",
          slug: "apple-macbook-air-m2-2023",
          description:
            'Laptop cao cấp với chip Apple M2, RAM 8GB, SSD 256GB, màn hình Liquid Retina 13.6", pin 18 giờ',
          price: 27990000,
          stock: 10,
          brandId: brands["Apple"],
          categoryId: categories["Laptop Văn phòng"],
          images: [
            {
              url: "https://maconline.vn/uploads/macbook/air-m2-15inch/mba15-midnight-gallery1-202306.jpeg",
              isPrimary: true,
            },
          ],
        },
        // Laptop Đồ họa
        {
          name: "ASUS ProArt Studiobook 16 OLED",
          slug: "asus-proart-studiobook-16-oled",
          description:
            'Laptop đồ họa chuyên nghiệp với Intel Core i9-13980HX, RTX 4070, RAM 32GB, SSD 1TB, màn hình 16" OLED 4K',
          price: 65990000,
          stock: 5,
          brandId: brands["Asus"],
          categoryId: categories["Laptop Đồ họa"],
          images: [
            {
              url: "https://hungphatlaptop.com/wp-content/uploads/2023/08/Asus-ProArt-Studiobook-16-OLED-H7604JV-DS96-2023-H1.jpeg",
              isPrimary: true,
            },
          ],
        },
        // Chuột
        {
          name: "Logitech MX Master 3S",
          slug: "logitech-mx-master-3s",
          description:
            "Chuột không dây cao cấp với cảm biến 8000 DPI, kết nối Bluetooth/USB, pin sạc lên đến 70 ngày",
          price: 2290000,
          stock: 50,
          brandId: brands["Logitech"],
          categoryId: categories["Chuột"],
          images: [
            {
              url: "https://insider.kelbyone.com/wp-content/uploads/2023/04/logi-mouse-1280x720.jpg",
              isPrimary: true,
            },
          ],
        },
        {
          name: "Razer DeathAdder V3",
          slug: "razer-deathadder-v3",
          description:
            "Chuột gaming có dây với cảm biến Focus Pro 30K DPI, thiết kế ergonomic, trọng lượng 59g siêu nhẹ",
          price: 1690000,
          stock: 40,
          brandId: brands["Razer"],
          categoryId: categories["Chuột"],
          images: [
            {
              url: "https://bizweb.dktcdn.net/thumb/grande/100/443/218/products/1-5ad7f658f1bb4023af52cf3302eb37fa-1-1.jpg?v=1747458502317",
              isPrimary: true,
            },
          ],
        },
        {
          name: "Logitech G304 Lightspeed",
          slug: "logitech-g304-lightspeed",
          description:
            "Chuột gaming không dây giá rẻ với cảm biến HERO 12K DPI, pin AA dùng lên đến 250 giờ",
          price: 790000,
          stock: 80,
          brandId: brands["Logitech"],
          categoryId: categories["Chuột"],
          images: [
            {
              url: "https://product.hstatic.net/200000722513/product/gvn_log_g304_3df28cd60a48412b8fb1d2ff762dc6a9_1f12340f2e6b4b8892163de0a06676f2.png",
              isPrimary: true,
            },
          ],
        },
        // Bàn phím
        {
          name: "Razer BlackWidow V4 Pro",
          slug: "razer-blackwidow-v4-pro",
          description:
            "Bàn phím cơ gaming không dây với switch Razer Yellow, đèn RGB Chroma, pin sạc lên đến 200 giờ",
          price: 4490000,
          stock: 20,
          brandId: brands["Razer"],
          categoryId: categories["Bàn phím"],
          images: [
            {
              url: "https://cdnv2.tgdd.vn/mwg-static/tgdd/Products/Images/4547/357642/ban-phim-co-co-day-gaming-razer-blackwidow-v4-pro-green-switch-den-1-638959726232946383-750x500.jpg",
              isPrimary: true,
            },
          ],
        },
        {
          name: "Logitech MX Keys S",
          slug: "logitech-mx-keys-s",
          description:
            "Bàn phím không dây văn phòng cao cấp với phím bấm thấp, kết nối đa thiết bị Bluetooth, sạc USB-C",
          price: 2490000,
          stock: 30,
          brandId: brands["Logitech"],
          categoryId: categories["Bàn phím"],
          images: [
            {
              url: "https://inkdtex.com/Image/Picture/Logitech/MX-Keys-S-DTex-2.jpg",
              isPrimary: true,
            },
          ],
        },
        // Tai nghe
        {
          name: "Razer BlackShark V2 Pro 2023",
          slug: "razer-blackshark-v2-pro-2023",
          description:
            "Tai nghe gaming không dây với driver TriForce Titanium 50mm, mic HyperClear Super Cardioid, pin 70 giờ",
          price: 3490000,
          stock: 25,
          brandId: brands["Razer"],
          categoryId: categories["Tai nghe"],
          images: [
            {
              url: "https://product.hstatic.net/200000637319/product/71u8xpmccxl._ac_sl1500___1__c0f2108126be464790dfaada7b92fdbd_master.jpg",
              isPrimary: true,
            },
          ],
        },
        {
          name: "SteelSeries Arctis Nova 7",
          slug: "steelseries-arctis-nova-7",
          description:
            "Tai nghe gaming không dây với âm thanh 360° Spatial Audio, mic ClearCast Gen 2, pin 38 giờ",
          price: 2990000,
          stock: 20,
          brandId: brands["SteelSeries"],
          categoryId: categories["Tai nghe"],
          images: [
            {
              url: "https://owlgaming.vn/wp-content/uploads/2024/06/Tai-nghe-SteelSeries-Arctis-Nova-7-Wireless-1.jpg",
              isPrimary: true,
            },
          ],
        },
      ];

      for (const p of productData) {
        const { images, ...productFields } = p;
        const existing = await prisma.product.findUnique({
          where: { slug: productFields.slug },
        });
        if (!existing) {
          await prisma.product.create({
            data: {
              ...productFields,
              price: productFields.price,
              images: {
                create: images,
              },
            },
          });
        }
      }

      break;
    }
    case "test":
      break;
    default:
      break;
  }
}

export async function seed(prisma: PrismaClient) {
  await main(prisma, "development");
}

if (require.main === module) {
  const prisma = new PrismaClient({
    adapter: new PrismaMariaDb(process.env["DATABASE_URL"]!),
  });

  seed(prisma)
    .then(async () => {
      await prisma.$disconnect();
    })
    .catch(async (e) => {
      console.error(e);
      await prisma.$disconnect();
      process.exit(1);
    });
}
