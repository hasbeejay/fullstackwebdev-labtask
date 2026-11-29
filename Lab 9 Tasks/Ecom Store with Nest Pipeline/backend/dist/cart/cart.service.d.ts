import { CartItem } from './cart.model';
import { ProductsService } from '../products/products.service';
export declare class CartService {
    private readonly products;
    private readonly carts;
    constructor(products: ProductsService);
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
    add(userId: number, item: CartItem): {
        userId: number;
        items: {
            product: import("../products/product.model").Product;
            lineTotal: number;
            productId: number;
            quantity: number;
        }[];
        total: number;
    };
    remove(userId: number, productId: number): {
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
