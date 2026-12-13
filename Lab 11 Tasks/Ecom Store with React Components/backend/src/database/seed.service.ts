import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../auth/user.entity';
import { Order } from '../orders/order.entity';
import { Product } from '../products/product.entity';
import { Review } from '../reviews/review.entity';
import {
  DEMO_ORDER,
  DEMO_USER,
  PRODUCT_SEED,
  REVIEW_SEED,
} from './seed.data';

/**
 * Fills the PostgreSQL database with the same catalogue and review samples the
 * old in-memory services used. It only inserts when a table is empty, so
 * restarting the API does not create duplicates.
 */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    @InjectRepository(Review)
    private readonly reviews: Repository<Review>,
    @InjectRepository(User)
    private readonly users: Repository<User>,
    @InjectRepository(Order)
    private readonly orders: Repository<Order>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seedProducts();
    const demoUser = await this.seedDemoUser();
    await this.seedReviews();
    await this.seedDemoOrder(demoUser);
  }

  private async seedProducts(): Promise<void> {
    if ((await this.products.count()) > 0) {
      this.logger.log('Products already present, skipping product seed');
      return;
    }

    await this.products.save(this.products.create(PRODUCT_SEED));
    this.logger.log(`Seeded ${PRODUCT_SEED.length} products`);
  }

  private async seedDemoUser(): Promise<User | null> {
    const existing = await this.users.findOneBy({ email: DEMO_USER.email });
    if (existing) return existing;

    const user = await this.users.save(this.users.create(DEMO_USER));
    this.logger.log(`Seeded demo user ${DEMO_USER.email} / ${DEMO_USER.password}`);
    return user;
  }

  private async seedReviews(): Promise<void> {
    if ((await this.reviews.count()) > 0) {
      this.logger.log('Reviews already present, skipping review seed');
      return;
    }

    const products = await this.products.find();
    const byName = new Map(products.map((product) => [product.name, product]));

    const rows = REVIEW_SEED.flatMap((seed) => {
      const product = byName.get(seed.productName);
      if (!product) {
        this.logger.warn(`Cannot seed review because product "${seed.productName}" is missing`);
        return [];
      }

      return [
        this.reviews.create({
          productId: product.id,
          product,
          author: seed.author,
          rating: seed.rating,
          comment: seed.comment,
          verified: seed.verified,
          createdAt: new Date(seed.createdAt),
        }),
      ];
    });

    await this.reviews.save(rows);
    this.logger.log(`Seeded ${rows.length} reviews`);
  }

  private async seedDemoOrder(demoUser: User | null): Promise<void> {
    if (!demoUser) return;
    if ((await this.orders.count()) > 0) {
      this.logger.log('Orders already present, skipping demo order seed');
      return;
    }

    const products = await this.products.find();
    const byName = new Map(products.map((product) => [product.name, product]));

    const items = DEMO_ORDER.items.flatMap((seed) => {
      const product = byName.get(seed.productName);
      if (!product) return [];
      return [{ productId: product.id, quantity: seed.quantity, unitPrice: product.price }];
    });

    if (!items.length) return;

    const subtotal = items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );
    const tax = Math.round(subtotal * 0.08 * 100) / 100;

    await this.orders.save(
      this.orders.create({
        userId: demoUser.id,
        customerName: DEMO_ORDER.customer.name,
        customerEmail: DEMO_ORDER.customer.email,
        customerAddress: DEMO_ORDER.customer.address,
        customerCity: DEMO_ORDER.customer.city,
        customerZip: DEMO_ORDER.customer.zip,
        paymentMethod: DEMO_ORDER.paymentMethod,
        items,
        subtotal,
        tax,
        total: subtotal + tax,
        status: 'placed',
      }),
    );

    this.logger.log(`Seeded demo order for ${demoUser.email}`);
  }
}
