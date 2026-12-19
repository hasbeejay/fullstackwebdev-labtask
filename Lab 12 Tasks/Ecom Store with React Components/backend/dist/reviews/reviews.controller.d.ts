import { CreateReviewDto } from './review.dto';
import { ReviewsService } from './reviews.service';
export declare class ReviewsController {
    private readonly reviews;
    constructor(reviews: ReviewsService);
    findAll(productId?: string): Promise<import("./reviews.service").ReviewView[]>;
    create(body: CreateReviewDto): Promise<import("./reviews.service").ReviewView>;
}
