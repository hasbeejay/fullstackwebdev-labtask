import { Product } from '../products/product.entity';
export declare class Review {
    id: number;
    productId: number;
    product: Product;
    author: string;
    rating: number;
    comment: string;
    verified: boolean;
    createdAt: Date;
}
