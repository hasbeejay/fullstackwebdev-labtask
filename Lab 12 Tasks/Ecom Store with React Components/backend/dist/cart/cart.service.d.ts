import { Repository } from 'typeorm';
import { Product } from '../products/product.entity';
import { ProductsService } from '../products/products.service';
import { CartItem } from './cart-item.entity';
import { AddCartItemDto } from './cart.dto';
export interface CartView {
    userId: number;
    items: Array<{
        productId: number;
        quantity: number;
        product: Product;
        lineTotal: number;
    }>;
    total: number;
}
export declare class CartService {
    private readonly cartItems;
    private readonly products;
    constructor(cartItems: Repository<CartItem>, products: ProductsService);
    getCart(userId: number): Promise<CartView>;
    add(userId: number, input: AddCartItemDto): Promise<CartView>;
    remove(userId: number, productId: number): Promise<CartView>;
    clear(userId: number): Promise<CartView>;
}
