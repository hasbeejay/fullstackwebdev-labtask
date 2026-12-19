import { OrderItem } from './order-item.entity';
export declare class Order {
    id: number;
    userId: number;
    customerName: string;
    customerEmail: string;
    customerAddress: string;
    customerCity: string;
    customerZip: string;
    paymentMethod: string;
    subtotal: number;
    tax: number;
    total: number;
    status: string;
    createdAt: Date;
    items: OrderItem[];
}
