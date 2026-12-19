import { Review } from '../reviews/review.entity';
export declare class Product {
    id: number;
    name: string;
    category: string;
    price: number;
    rating: number;
    reviewsCount: number;
    emoji: string;
    badge: string | null;
    description: string;
    stock: number;
    reviews: Review[];
}
