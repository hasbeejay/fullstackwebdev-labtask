import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../products/product.entity';
import { ProductsService } from '../products/products.service';
import { CartItem } from './cart-item.entity';
import { AddCartItemDto } from './cart.dto';

export interface CartView {
  userId: number;
  items: Array<{
    productId: number;
    quantity: number;
    product: Product;
    lineTotal: number;
  }>;
  total: number;
}

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartItems: Repository<CartItem>,
    private readonly products: ProductsService,
  ) {}

  async getCart(userId: number): Promise<CartView> {
    const items = await this.cartItems.find({
      where: { userId },
      relations: { product: true },
      order: { id: 'ASC' },
    });

    const views = items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      product: item.product,
      lineTotal: item.product.price * item.quantity,
    }));

    return {
      userId,
      items: views,
      total: views.reduce((sum, item) => sum + item.lineTotal, 0),
    };
  }

  async add(userId: number, input: AddCartItemDto): Promise<CartView> {
    const product = await this.products.findOne(input.productId);
    const existing = await this.cartItems.findOneBy({
      userId,
      productId: input.productId,
    });

    const quantity = (existing?.quantity ?? 0) + input.quantity;
    if (quantity > product.stock) {
      throw new BadRequestException('Requested quantity is unavailable');
    }

    if (existing) {
      existing.quantity = quantity;
      await this.cartItems.save(existing);
    } else {
      await this.cartItems.save(
        this.cartItems.create({
          userId,
          productId: product.id,
          quantity: input.quantity,
        }),
      );
    }

    return this.getCart(userId);
  }

  async remove(userId: number, productId: number): Promise<CartView> {
    await this.cartItems.delete({ userId, productId });
    return this.getCart(userId);
  }

  async clear(userId: number): Promise<CartView> {
    await this.cartItems.delete({ userId });
    return this.getCart(userId);
  }
}
