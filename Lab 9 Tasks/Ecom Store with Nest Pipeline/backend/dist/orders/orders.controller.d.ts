import { CreateOrderDto } from './order.dto';
import { OrdersService } from './orders.service';
export declare class OrdersController {
    private readonly orders;
    constructor(orders: OrdersService);
    create(userId: number, body: CreateOrderDto): import("./order.model").Order;
    findAll(userId: number): import("./order.model").Order[];
    findOne(userId: number, id: number): import("./order.model").Order;
}
