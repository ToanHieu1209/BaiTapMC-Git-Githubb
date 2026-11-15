import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { AuthUser } from "@/common/types/auth-user.type";
import { CartService } from "./cart.service";
import { AddCartItemDto } from "./dto/add-cart-item.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";

@Controller("api/cart")
@ApiTags("cart")
@ApiBearerAuth()
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@CurrentUser() { id }: AuthUser) {
    return this.cartService.getCart(id);
  }

  @Post("items")
  addItem(@CurrentUser() { id }: AuthUser, @Body() dto: AddCartItemDto) {
    return this.cartService.addItem(id, dto);
  }

  @Patch("items/:id")
  updateItem(
    @CurrentUser() { id }: AuthUser,
    @Param("id") itemId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(id, itemId, dto);
  }

  @Delete("items/:id")
  removeItem(@CurrentUser() { id }: AuthUser, @Param("id") itemId: string) {
    return this.cartService.removeItem(id, itemId);
  }
}
