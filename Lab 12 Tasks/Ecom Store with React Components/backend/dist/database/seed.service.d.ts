import { OnApplicationBootstrap } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../auth/user.entity';
import { Order } from '../orders/order.entity';
import { Product } from '../products/product.entity';
import { Review } from '../reviews/review.entity';
export declare class SeedService implements OnApplicationBootstrap {
    private readonly products;
    private readonly reviews;
    private readonly users;
    private readonly orders;
    private readonly logger;
    constructor(products: Repository<Product>, reviews: Repository<Review>, users: Repository<User>, orders: Repository<Order>);
    onApplicationBootstrap(): Promise<void>;
    private seedProducts;
    private seedDemoUser;
    private seedReviews;
    private seedDemoOrder;
}
