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
    items: Array<{
        productId: number;
        quantity: number;
        unitPrice: number;
    }>;
    subtotal: number;
    tax: number;
    total: number;
    status: string;
    createdAt: string;
}
export declare class OrdersService {
    private readonly orders;
    private readonly cart;
    private readonly products;
    constructor(orders: Repository<Order>, cart: CartService, products: ProductsService);
    create(userId: number, input: CreateOrderDto): Promise<OrderView>;
    findAll(userId: number): Promise<OrderView[]>;
    findOne(userId: number, id: number): Promise<OrderView>;
    private toView;
}
