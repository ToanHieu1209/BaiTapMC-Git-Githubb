import { Injectable } from "@nestjs/common";
import { OrderStatus, PaymentStatus, Prisma } from "@/prisma/client";
import { PrismaService } from "@/database/prisma.service";

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const [totalCustomers, totalProducts, totalOrders, revenueResult] =
      await Promise.all([
        this.prisma.user.count({
          where: { role: { name: "user" }, isActive: true },
        }),
        this.prisma.product.count({ where: { isActive: true } }),
        this.prisma.order.count(),
        this.prisma.order.aggregate({
          where: { status: OrderStatus.COMPLETED },
          _sum: { totalAmount: true },
        }),
      ]);

    return {
      totalCustomers,
      totalProducts,
      totalOrders,
      totalRevenue: revenueResult._sum.totalAmount ?? 0,
    };
  }

  async getRevenueByMonth() {
    // Doanh thu 12 tháng gần nhất (chỉ tính đơn COMPLETED)
    const rows = await this.prisma.$queryRaw<
      { month: string; revenue: string; orders: bigint }[]
    >(Prisma.sql`
      SELECT
        DATE_FORMAT(created_at, '%Y-%m-01') AS month,
        SUM(total_amount)                   AS revenue,
        COUNT(*)                            AS orders
      FROM orders
      WHERE status = ${OrderStatus.COMPLETED}
        AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY month
      ORDER BY month ASC
    `);

    return rows.map((r) => ({
      month: r.month,
      revenue: r.revenue,
      orders: Number(r.orders),
    }));
  }

  async getTopProducts(limit = 10) {
    limit = Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 100) : 10;
    const rows = await this.prisma.$queryRaw<
      {
        product_id: string;
        name: string;
        total_sold: bigint;
        total_revenue: string;
      }[]
    >(Prisma.sql`
      SELECT
        oi.product_id,
        p.name,
        SUM(oi.quantity)                 AS total_sold,
        SUM(oi.quantity * oi.unit_price) AS total_revenue
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      JOIN orders o   ON o.id = oi.order_id
      WHERE o.status = ${OrderStatus.COMPLETED}
      GROUP BY oi.product_id, p.name
      ORDER BY total_sold DESC
      LIMIT ${limit}
    `);

    return rows.map((r) => ({
      productId: r.product_id,
      name: r.name,
      totalSold: Number(r.total_sold),
      totalRevenue: Number(r.total_revenue),
    }));
  }

  async getOrdersByStatus() {
    const rows = await this.prisma.order.groupBy({
      by: ["status"],
      _count: { id: true },
    });

    return rows.map((r) => ({ status: r.status, count: r._count.id }));
  }
}
