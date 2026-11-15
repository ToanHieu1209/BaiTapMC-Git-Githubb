import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { OrderStatus } from "@/prisma/client";
import { getOffsetPagination } from "@/common/utils/pagination.util";
import { PrismaService } from "@/database/prisma.service";
import { CartService } from "../cart/cart.service";
import { CreateOrderDto } from "./dto/create-order.dto";
import { QueryOrderDto } from "./dto/query-order.dto";
import { UpdateOrderStatusDto } from "./dto/update-order-status.dto";

const ORDER_STATUS_FLOW: Record<OrderStatus, OrderStatus | null> = {
  [OrderStatus.PENDING]: OrderStatus.APPROVED,
  [OrderStatus.APPROVED]: OrderStatus.SHIPPING,
  [OrderStatus.SHIPPING]: OrderStatus.COMPLETED,
  [OrderStatus.COMPLETED]: null,
  [OrderStatus.CANCELLED]: null,
};

const orderItemSelect = {
  id: true,
  quantity: true,
  unitPrice: true,
  product: {
    select: {
      id: true,
      name: true,
      slug: true,
      images: {
        where: { isPrimary: true },
        select: { url: true },
        take: 1,
      },
    },
  },
};

const orderSelect = {
  id: true,
  status: true,
  totalAmount: true,
  shippingAddress: true,
  note: true,
  createdAt: true,
  updatedAt: true,
  user: { select: { id: true, name: true, email: true } },
  items: { select: orderItemSelect },
  payment: {
    select: {
      id: true,
      method: true,
      status: true,
      transactionCode: true,
      createdAt: true,
    },
  },
};

@Injectable()
export class OrderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cartService: CartService,
  ) {}

  // ── Customer ──────────────────────────────────────────────────────────────

  async create(userId: string, dto: CreateOrderDto) {
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!cart || cart.items.length === 0)
      throw new BadRequestException("Giỏ hàng trống");

    // Validate stock cho từng sản phẩm
    for (const item of cart.items) {
      if (!item.product.isActive)
        throw new BadRequestException(
          `Sản phẩm "${item.product.name}" không còn kinh doanh`,
        );
      if (item.product.stock < item.quantity)
        throw new BadRequestException(
          `Sản phẩm "${item.product.name}" chỉ còn ${item.product.stock} trong kho`,
        );
    }

    const totalAmount = cart.items.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity,
      0,
    );

    // Tạo đơn hàng + giảm stock + xóa giỏ hàng trong 1 transaction
    const order = await this.prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId,
          shippingAddress: dto.shippingAddress,
          note: dto.note,
          totalAmount,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.product.price,
            })),
          },
        },
        select: orderSelect,
      });

      // Giảm stock
      await Promise.all(
        cart.items.map((item) =>
          tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          }),
        ),
      );

      // Xóa giỏ hàng
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      return newOrder;
    });

    return order;
  }

  async getMyOrders(
    userId: string,
    { page = 1, limit = 10, status }: QueryOrderDto,
  ) {
    const { take, skip } = getOffsetPagination(page, limit);
    const where = { userId, ...(status && { status }) };

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        select: orderSelect,
        skip,
        take,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.order.count({ where }),
    ]);

    return { orders, total, page, limit };
  }

  async getMyOrderById(userId: string, id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      select: orderSelect,
    });

    if (!order || order.user.id !== userId)
      throw new NotFoundException("Đơn hàng không tồn tại");

    return order;
  }

  async cancelMyOrder(userId: string, id: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });

    if (!order || order.userId !== userId)
      throw new NotFoundException("Đơn hàng không tồn tại");
    if (order.status !== OrderStatus.PENDING)
      throw new BadRequestException(
        "Chỉ có thể hủy đơn hàng đang ở trạng thái chờ duyệt",
      );

    // Hoàn stock
    const items = await this.prisma.orderItem.findMany({
      where: { orderId: id },
    });
    await this.prisma.$transaction([
      this.prisma.order.update({
        where: { id },
        data: { status: OrderStatus.CANCELLED },
      }),
      ...items.map((item) =>
        this.prisma.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        }),
      ),
    ]);

    return { message: "Đã hủy đơn hàng" };
  }

  // ── Admin ──────────────────────────────────────────────────────────────────

  async findAll({ page = 1, limit = 10, status }: QueryOrderDto) {
    const { take, skip } = getOffsetPagination(page, limit);
    const where = status ? { status } : {};

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        select: orderSelect,
        skip,
        take,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.order.count({ where }),
    ]);

    return { orders, total, page, limit };
  }

  async findById(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      select: orderSelect,
    });
    if (!order) throw new NotFoundException("Đơn hàng không tồn tại");
    return order;
  }

  async updateStatus(id: string, { status }: UpdateOrderStatusDto) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException("Đơn hàng không tồn tại");

    const nextAllowed = ORDER_STATUS_FLOW[order.status];
    if (status === OrderStatus.CANCELLED) {
      if (order.status === OrderStatus.COMPLETED)
        throw new BadRequestException("Không thể hủy đơn hàng đã hoàn thành");
    } else if (nextAllowed !== status) {
      throw new BadRequestException(
        `Không thể chuyển trạng thái từ ${order.status} sang ${status}`,
      );
    }

    return this.prisma.order.update({
      where: { id },
      data: { status },
      select: orderSelect,
    });
  }
}
