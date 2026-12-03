import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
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

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviews: Repository<Review>,
    private readonly products: ProductsService,
  ) {}

  async findAll(productId?: number): Promise<ReviewView[]> {
    const reviews = await this.reviews.find({
      where: productId ? { productId } : {},
      relations: { product: true },
      order: { createdAt: 'DESC', id: 'DESC' },
    });

    return reviews.map((review) => this.toView(review));
  }

  async create(input: CreateReviewDto): Promise<ReviewView> {
    const product = await this.products.findOne(input.productId);

    const review = this.reviews.create({
      productId: product.id,
      product,
      author: input.author.trim(),
      rating: input.rating,
      comment: input.comment.trim(),
      verified: true,
    });

    const saved = await this.reviews.save(review);
    return this.toView({ ...saved, product });
  }

  private toView(review: Review): ReviewView {
    return {
      id: review.id,
      productId: review.productId,
      productName: review.product?.name ?? '',
      author: review.author,
      rating: review.rating,
      comment: review.comment,
      verified: review.verified,
      createdAt: review.createdAt.toISOString(),
    };
  }
}
