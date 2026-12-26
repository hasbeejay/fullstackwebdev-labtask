import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartService } from '../cart/cart.service';
import { ProductsService } from '../products/products.service';
import { CreateOrderDto } from './order.dto';
import { Order } from './order.entity';

export interface OrderView {
  id: number;
  userId: number;
  customer: {
    name: string;
    email: string;
    address: string;
    city: string;
    zip: string;
  };
  paymentMethod: string;
  items: Array<{ productId: number; quantity: number; unitPrice: number }>;
  subtotal: number;
  tax: number;
  total: number;
  status: string;
  createdAt: string;
}

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orders: Repository<Order>,
    private readonly cart: CartService,
    private readonly products: ProductsService,
  ) {}

  async create(userId: number, input: CreateOrderDto): Promise<OrderView> {
    if (process.env.PUBLIC_DEMO === 'true') {
      input.customer = { name: 'Demo Buyer', email: 'demo@marketplace.test',
        address: 'Test Street', city: 'Islamabad', zip: '44000' };
      input.paymentMethod = 'cash-on-delivery';
    }
    const cartItems = input.items?.length
      ? input.items
      : (await this.cart.getCart(userId)).items;

    if (!cartItems.length) {
      throw new BadRequestException('Cannot place an order with an empty cart');
    }

    const items: Array<{
      productId: number;
      quantity: number;
      unitPrice: number;
    }> = [];

    for (const { productId, quantity } of cartItems) {
      const product = await this.products.findOne(productId);
      if (quantity > product.stock) {
        throw new BadRequestException(`${product.name} has insufficient stock`);
      }
      items.push({ productId, quantity, unitPrice: product.price });
    }

    const subtotal = items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );
    const tax = Math.round(subtotal * 0.08 * 100) / 100;

    const order = this.orders.create({
      userId,
      customerName: input.customer.name.trim(),
      customerEmail: input.customer.email.trim(),
      customerAddress: input.customer.address.trim(),
      customerCity: input.customer.city.trim(),
      customerZip: input.customer.zip.trim(),
      paymentMethod: input.paymentMethod,
      items,
      subtotal,
      tax,
      total: subtotal + tax,
      status: 'placed',
    });

    const saved = await this.orders.save(order);
    await this.cart.clear(userId);

    return this.toView(saved);
  }

  async findAll(userId: number): Promise<OrderView[]> {
    const orders = await this.orders.find({
      where: { userId },
      relations: { items: true },
      order: { createdAt: 'DESC', id: 'DESC' },
    });

    return orders.map((order) => this.toView(order));
  }

  async findOne(userId: number, id: number): Promise<OrderView> {
    const order = await this.orders.findOne({
      where: { id, userId },
      relations: { items: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    return this.toView(order);
  }

  private toView(order: Order): OrderView {
    return {
      id: order.id,
      userId: order.userId,
      customer: {
        name: order.customerName,
        email: order.customerEmail,
        address: order.customerAddress,
        city: order.customerCity,
        zip: order.customerZip,
      },
      paymentMethod: order.paymentMethod,
      items: (order.items ?? []).map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      subtotal: order.subtotal,
      tax: order.tax,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
    };
  }
}
