import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { CreateReviewDto } from './review.dto';
import { ReviewsService } from './reviews.service';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Public()
  @Get()
  findAll(@Query('productId') productId?: string) {
    const parsed = productId ? Number(productId) : undefined;
    return this.reviews.findAll(Number.isInteger(parsed) && (parsed ?? 0) > 0 ? parsed : undefined);
  }

  @Post()
  create(@Body() body: CreateReviewDto) {
    return this.reviews.create(body);
  }
}
