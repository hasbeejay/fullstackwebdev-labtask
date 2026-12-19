export declare class OrderCustomerDto {
    name: string;
    email: string;
    address: string;
    city: string;
    zip: string;
}
export declare class OrderItemDto {
    productId: number;
    quantity: number;
}
export declare class CreateOrderDto {
    customer: OrderCustomerDto;
    paymentMethod: string;
    items?: OrderItemDto[];
}
