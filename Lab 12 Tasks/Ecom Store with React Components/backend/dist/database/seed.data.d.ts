import type { DeepPartial } from 'typeorm';
import type { Product } from '../products/product.entity';
export declare const PRODUCT_SEED: DeepPartial<Product>[];
export interface ReviewSeed {
    productName: string;
    author: string;
    rating: number;
    comment: string;
    verified: boolean;
    createdAt: string;
}
export declare const REVIEW_SEED: ReviewSeed[];
export declare const DEMO_USER: {
    name: string;
    email: string;
    password: string;
};
export declare const DEMO_ORDER: {
    customer: {
        name: string;
        email: string;
        address: string;
        city: string;
        zip: string;
    };
    paymentMethod: string;
    items: {
        productName: string;
        quantity: number;
    }[];
};
