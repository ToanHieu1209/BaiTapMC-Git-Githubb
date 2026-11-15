import { Controller, Get, Query } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { Roles } from "@/common/decorators/roles.decorator";
import { StatsService } from "./stats.service";

@Controller("api/stats")
@ApiTags("stats")
@ApiBearerAuth()
@Roles("admin")
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get("overview")
  @ApiOperation({
    summary: "Tổng quan: doanh thu, đơn hàng, sản phẩm, khách hàng",
  })
  getOverview() {
    return this.statsService.getOverview();
  }

  @Get("revenue")
  @ApiOperation({ summary: "Doanh thu theo tháng (12 tháng gần nhất)" })
  getRevenueByMonth() {
    return this.statsService.getRevenueByMonth();
  }

  @Get("top-products")
  @ApiOperation({ summary: "Top sản phẩm bán chạy" })
  @ApiQuery({ name: "limit", required: false, type: Number, example: 10 })
  getTopProducts(@Query("limit") limit?: string) {
    return this.statsService.getTopProducts(limit ? parseInt(limit, 10) : 10);
  }

  @Get("orders-by-status")
  @ApiOperation({ summary: "Phân bổ đơn hàng theo trạng thái" })
  getOrdersByStatus() {
    return this.statsService.getOrdersByStatus();
  }
}
