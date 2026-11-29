import { AddCartItemDto } from './cart.dto';
import { CartService } from './cart.service';
export declare class CartController {
    private readonly cart;
    constructor(cart: CartService);
    getCart(userId: number): {
        userId: number;
        items: {
            product: import("../products/product.model").Product;
            lineTotal: number;
            productId: number;
            quantity: number;
        }[];
        total: number;
    };
    addItem(userId: number, body: AddCartItemDto): {
        userId: number;
        items: {
            product: import("../products/product.model").Product;
            lineTotal: number;
            productId: number;
            quantity: number;
        }[];
        total: number;
    };
    removeItem(userId: number, productId: number): {
        userId: number;
        items: {
            product: import("../products/product.model").Product;
            lineTotal: number;
            productId: number;
            quantity: number;
        }[];
        total: number;
    };
    clear(userId: number): {
        userId: number;
        items: {
            product: import("../products/product.model").Product;
            lineTotal: number;
            productId: number;
            quantity: number;
        }[];
        total: number;
    };
}
