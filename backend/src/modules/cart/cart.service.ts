import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "@/database/prisma.service";
import { AddCartItemDto } from "./dto/add-cart-item.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";

const cartItemSelect = {
  id: true,
  quantity: true,
  product: {
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      stock: true,
      isActive: true,
      images: {
        where: { isPrimary: true },
        select: { url: true },
        take: 1,
      },
    },
  },
};

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  private async getOrCreateCart(userId: string) {
    return this.prisma.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });
  }

  async getCart(userId: string) {
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          select: cartItemSelect,
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!cart) {
      return { items: [], totalItems: 0, totalPrice: "0" };
    }

    const totalPrice = cart.items.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity,
      0,
    );

    return {
      id: cart.id,
      items: cart.items,
      totalItems: cart.items.length,
      totalPrice: totalPrice.toString(),
    };
  }

  async addItem(userId: string, { productId, quantity }: AddCartItemDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product || !product.isActive)
      throw new NotFoundException("Sản phẩm không tồn tại");
    if (product.stock < quantity)
      throw new BadRequestException(
        `Sản phẩm chỉ còn ${product.stock} trong kho`,
      );

    const cart = await this.getOrCreateCart(userId);

    const existingItem = await this.prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });

    if (existingItem) {
      const newQty = existingItem.quantity + quantity;
      if (product.stock < newQty)
        throw new BadRequestException(
          `Sản phẩm chỉ còn ${product.stock} trong kho`,
        );

      return this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQty },
        select: cartItemSelect,
      });
    }

    return this.prisma.cartItem.create({
      data: { cartId: cart.id, productId, quantity },
      select: cartItemSelect,
    });
  }

  async updateItem(
    userId: string,
    itemId: string,
    { quantity }: UpdateCartItemDto,
  ) {
    const item = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true, product: true },
    });

    if (!item || item.cart.userId !== userId)
      throw new NotFoundException("Mục giỏ hàng không tồn tại");
    if (item.product.stock < quantity)
      throw new BadRequestException(
        `Sản phẩm chỉ còn ${item.product.stock} trong kho`,
      );

    return this.prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
      select: cartItemSelect,
    });
  }

  async removeItem(userId: string, itemId: string) {
    const item = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });

    if (!item || item.cart.userId !== userId)
      throw new NotFoundException("Mục giỏ hàng không tồn tại");

    await this.prisma.cartItem.delete({ where: { id: itemId } });
    return { message: "Đã xóa sản phẩm khỏi giỏ hàng" };
  }

  async clearCart(userId: string) {
    const cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
  }
}
