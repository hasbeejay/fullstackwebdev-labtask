import { CartService } from '../cart/cart.service';
import { ProductsService } from '../products/products.service';
import { CreateOrderDto } from './order.dto';
import { Order } from './order.model';
export declare class OrdersService {
    private readonly cart;
    private readonly products;
    private readonly orders;
    constructor(cart: CartService, products: ProductsService);
    create(userId: number, input: CreateOrderDto): Order;
    findAll(userId: number): Order[];
    findOne(userId: number, id: number): Order;
}
