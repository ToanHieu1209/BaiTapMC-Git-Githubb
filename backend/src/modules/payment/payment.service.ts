import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PaymentMethod, PaymentStatus } from "@/prisma/client";
import { getOffsetPagination } from "@/common/utils/pagination.util";
import { PrismaService } from "@/database/prisma.service";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { QueryPaymentDto } from "./dto/query-payment.dto";

function generateTransactionCode(): string {
  return `TXN${Date.now()}${Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0")}`;
}

function simulatePaymentResult(method: PaymentMethod): PaymentStatus {
  if (method === PaymentMethod.COD) return PaymentStatus.SUCCESS;
  // VNPAY / MOMO: giả lập 90% thành công
  return Math.random() < 0.9 ? PaymentStatus.SUCCESS : PaymentStatus.FAILED;
}

const paymentSelect = {
  id: true,
  method: true,
  status: true,
  transactionCode: true,
  createdAt: true,
  updatedAt: true,
  order: {
    select: {
      id: true,
      status: true,
      totalAmount: true,
      shippingAddress: true,
      user: { select: { id: true, name: true, email: true } },
    },
  },
};

@Injectable()
export class PaymentService {
  constructor(private readonly prisma: PrismaService) {}

  async pay(userId: string, { orderId, method }: CreatePaymentDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true },
    });

    if (!order || order.userId !== userId)
      throw new NotFoundException("Đơn hàng không tồn tại");

    if (order.status === "CANCELLED")
      throw new BadRequestException("Đơn hàng đã bị hủy");

    if (order.payment && order.payment.status === PaymentStatus.SUCCESS)
      throw new BadRequestException("Đơn hàng đã được thanh toán");

    const paymentStatus = simulatePaymentResult(method);
    const transactionCode = generateTransactionCode();

    // Nếu đã có payment thất bại trước → cập nhật lại
    if (order.payment) {
      const updated = await this.prisma.payment.update({
        where: { id: order.payment.id },
        data: { method, status: paymentStatus, transactionCode },
        select: paymentSelect,
      });
      return {
        ...updated,
        message:
          paymentStatus === PaymentStatus.SUCCESS
            ? "Thanh toán thành công"
            : "Thanh toán thất bại. Vui lòng thử lại",
      };
    }

    const payment = await this.prisma.payment.create({
      data: { orderId, method, status: paymentStatus, transactionCode },
      select: paymentSelect,
    });

    return {
      ...payment,
      message:
        paymentStatus === PaymentStatus.SUCCESS
          ? "Thanh toán thành công"
          : "Thanh toán thất bại. Vui lòng thử lại",
    };
  }

  async getByOrderId(userId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });
    if (!order || order.userId !== userId)
      throw new NotFoundException("Đơn hàng không tồn tại");

    const payment = await this.prisma.payment.findUnique({
      where: { orderId },
      select: paymentSelect,
    });
    if (!payment) throw new NotFoundException("Chưa có thông tin thanh toán");
    return payment;
  }

  // ── Admin ──────────────────────────────────────────────────────────────────

  async findAll({ page = 1, limit = 10, status }: QueryPaymentDto) {
    const { take, skip } = getOffsetPagination(page, limit);
    const where = status ? { status } : {};

    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        select: paymentSelect,
        skip,
        take,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.payment.count({ where }),
    ]);

    return { payments, total, page, limit };
  }

  async findById(id: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      select: paymentSelect,
    });
    if (!payment) throw new NotFoundException("Giao dịch không tồn tại");
    return payment;
  }
}
