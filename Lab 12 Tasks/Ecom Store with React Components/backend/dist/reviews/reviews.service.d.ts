import { Repository } from 'typeorm';
import { ProductsService } from '../products/products.service';
import { CreateReviewDto } from './review.dto';
import { Review } from './review.entity';
export interface ReviewView {
    id: number;
    productId: number;
    productName: string;
    author: string;
    rating: number;
    comment: string;
    verified: boolean;
    createdAt: string;
}
export declare class ReviewsService {
    private readonly reviews;
    private readonly products;
    constructor(reviews: Repository<Review>, products: ProductsService);
    findAll(productId?: number): Promise<ReviewView[]>;
    create(input: CreateReviewDto): Promise<ReviewView>;
    private toView;
}
