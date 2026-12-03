import { Injectable } from '@nestjs/common';
import { ProductsService } from '../products/products.service';
import { CreateReviewDto } from './review.dto';
import { Review } from './review.model';

@Injectable()
export class ReviewsService {
  private readonly reviews: Review[] = [
    {
      id: 1,
      productId: 1,
      productName: 'Aurora Wireless Headphones',
      author: 'Amina R.',
      rating: 5,
      comment: 'Battery lasts the whole week and the fit is comfortable for long study sessions.',
      verified: true,
      createdAt: '2026-10-14T10:00:00.000Z',
    },
    {
      id: 2,
      productId: 3,
      productName: 'Trailblazer Backpack',
      author: 'Daniyal K.',
      rating: 5,
      comment: 'Carried it through a four-day trek. Zips, straps and stitching all held up.',
      verified: true,
      createdAt: '2026-10-18T14:30:00.000Z',
    },
    {
      id: 3,
      productId: 4,
      productName: 'Ceramic Pour-Over Set',
      author: 'Sara M.',
      rating: 4,
      comment: 'Beautiful glaze and my morning coffee tastes cleaner. Packaging was a bit heavy.',
      verified: true,
      createdAt: '2026-10-22T09:15:00.000Z',
    },
    {
      id: 4,
      productId: 9,
      productName: 'Keystone Mechanical Keyboard',
      author: 'Zainab T.',
      rating: 5,
      comment: 'Crisp tactile feedback without waking up the whole house. Bluetooth switches cleanly.',
      verified: true,
      createdAt: '2026-11-02T16:45:00.000Z',
    },
    {
      id: 5,
      productId: 8,
      productName: 'Lumen Desk Lamp',
      author: 'Bilal H.',
      rating: 5,
      comment: 'Warm light mode saves my eyes during late-night NestJS debugging sessions.',
      verified: true,
      createdAt: '2026-11-08T21:10:00.000Z',
    },
    {
      id: 6,
      productId: 5,
      productName: 'Chrono Smartwatch',
      author: 'Hira S.',
      rating: 5,
      comment: 'Screen is super bright outdoors and I only charge it once every nine days.',
      verified: true,
      createdAt: '2026-11-15T11:20:00.000Z',
    },
  ];

  constructor(private readonly products: ProductsService) {}

  findAll(productId?: number): Review[] {
    if (!productId) return [...this.reviews];
    return this.reviews.filter((review) => review.productId === productId);
  }

  create(input: CreateReviewDto): Review {
    const product = this.products.findOne(input.productId);
    const review: Review = {
      id: Date.now(),
      productId: product.id,
      productName: product.name,
      author: input.author.trim(),
      rating: input.rating,
      comment: input.comment.trim(),
      verified: true,
      createdAt: new Date().toISOString(),
    };
    this.reviews.unshift(review);
    return review;
  }
}
