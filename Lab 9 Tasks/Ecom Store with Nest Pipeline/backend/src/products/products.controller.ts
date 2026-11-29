import { Controller, Get, Param, Query } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { ParsePositiveIntPipe } from '../common/pipes/parse-positive-int.pipe';
import { TrimStringPipe } from '../common/pipes/trim-string.pipe';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Public()
  @Get()
  findAll(
    @Query('category', TrimStringPipe) category?: string,
    @Query('search', TrimStringPipe) search?: string,
  ) {
    return this.products.findAll(category, search);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParsePositiveIntPipe) id: number) {
    return this.products.findOne(id);
  }
}
