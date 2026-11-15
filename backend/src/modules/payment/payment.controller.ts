import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { Roles } from "@/common/decorators/roles.decorator";
import { AuthUser } from "@/common/types/auth-user.type";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { QueryPaymentDto } from "./dto/query-payment.dto";
import { PaymentService } from "./payment.service";

@Controller("api/payments")
@ApiTags("payments")
@ApiBearerAuth()
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  // ── Customer ───────────────────────────────────────────────────────────────

  @Post()
  @ApiOperation({ summary: "Thanh toán đơn hàng (COD / VNPAY / MOMO giả lập)" })
  pay(@CurrentUser() { id }: AuthUser, @Body() dto: CreatePaymentDto) {
    return this.paymentService.pay(id, dto);
  }

  @Get("order/:orderId")
  @ApiOperation({ summary: "Xem thông tin thanh toán của đơn hàng" })
  getByOrderId(
    @CurrentUser() { id }: AuthUser,
    @Param("orderId") orderId: string,
  ) {
    return this.paymentService.getByOrderId(id, orderId);
  }

  // ── Admin ──────────────────────────────────────────────────────────────────

  @Get()
  @Roles("admin")
  @ApiOperation({ summary: "[Admin] Danh sách giao dịch thanh toán" })
  findAll(@Query() query: QueryPaymentDto) {
    return this.paymentService.findAll(query);
  }

  @Get(":id")
  @Roles("admin")
  @ApiOperation({ summary: "[Admin] Chi tiết giao dịch" })
  findById(@Param("id") id: string) {
    return this.paymentService.findById(id);
  }
}
