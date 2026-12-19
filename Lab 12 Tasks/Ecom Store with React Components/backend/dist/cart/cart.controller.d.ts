import { AddCartItemDto } from './cart.dto';
import { CartService } from './cart.service';
export declare class CartController {
    private readonly cart;
    constructor(cart: CartService);
    getCart(userId: number): Promise<import("./cart.service").CartView>;
    addItem(userId: number, body: AddCartItemDto): Promise<import("./cart.service").CartView>;
    removeItem(userId: number, productId: number): Promise<import("./cart.service").CartView>;
    clear(userId: number): Promise<import("./cart.service").CartView>;
}
