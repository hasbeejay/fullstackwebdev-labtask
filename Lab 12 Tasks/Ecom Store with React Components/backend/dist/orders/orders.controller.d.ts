import { CreateOrderDto } from './order.dto';
import { OrdersService } from './orders.service';
export declare class OrdersController {
    private readonly orders;
    constructor(orders: OrdersService);
    create(userId: number, body: CreateOrderDto): Promise<import("./orders.service").OrderView>;
    findAll(userId: number): Promise<import("./orders.service").OrderView[]>;
    findOne(userId: number, id: number): Promise<import("./orders.service").OrderView>;
}
