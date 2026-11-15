import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { Roles } from "@/common/decorators/roles.decorator";
import { AuthUser } from "@/common/types/auth-user.type";
import { CreateOrderDto } from "./dto/create-order.dto";
import { QueryOrderDto } from "./dto/query-order.dto";
import { UpdateOrderStatusDto } from "./dto/update-order-status.dto";
import { OrderService } from "./order.service";

@Controller("api/orders")
@ApiTags("orders")
@ApiBearerAuth()
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  // ── Customer ───────────────────────────────────────────────────────────────

  @Post()
  @ApiOperation({ summary: "Tạo đơn hàng từ giỏ hàng" })
  create(@CurrentUser() { id }: AuthUser, @Body() dto: CreateOrderDto) {
    return this.orderService.create(id, dto);
  }

  @Get("my")
  @ApiOperation({ summary: "Lịch sử đơn hàng của tôi" })
  getMyOrders(@CurrentUser() { id }: AuthUser, @Query() query: QueryOrderDto) {
    return this.orderService.getMyOrders(id, query);
  }

  @Get("my/:id")
  @ApiOperation({ summary: "Chi tiết đơn hàng của tôi" })
  getMyOrderById(
    @CurrentUser() { id }: AuthUser,
    @Param("id") orderId: string,
  ) {
    return this.orderService.getMyOrderById(id, orderId);
  }

  @Patch("my/:id/cancel")
  @ApiOperation({ summary: "Hủy đơn hàng (chỉ khi PENDING)" })
  cancelMyOrder(@CurrentUser() { id }: AuthUser, @Param("id") orderId: string) {
    return this.orderService.cancelMyOrder(id, orderId);
  }

  // ── Admin ──────────────────────────────────────────────────────────────────

  @Get()
  @Roles("admin")
  @ApiOperation({ summary: "[Admin] Danh sách tất cả đơn hàng" })
  findAll(@Query() query: QueryOrderDto) {
    return this.orderService.findAll(query);
  }

  @Get(":id")
  @Roles("admin")
  @ApiOperation({ summary: "[Admin] Chi tiết đơn hàng" })
  findById(@Param("id") id: string) {
    return this.orderService.findById(id);
  }

  @Patch(":id/status")
  @Roles("admin")
  @ApiOperation({ summary: "[Admin] Cập nhật trạng thái đơn hàng" })
  updateStatus(@Param("id") id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.orderService.updateStatus(id, dto);
  }
}
