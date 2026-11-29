import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ParsePositiveIntPipe } from '../common/pipes/parse-positive-int.pipe';
import { AddCartItemDto } from './cart.dto';
import { CartService } from './cart.service';

@Controller('cart/:userId')
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get()
  getCart(@Param('userId', ParsePositiveIntPipe) userId: number) {
    return this.cart.getCart(userId);
  }

  @Post('items')
  addItem(@Param('userId', ParsePositiveIntPipe) userId: number, @Body() body: AddCartItemDto) {
    return this.cart.add(userId, body);
  }

  @Delete('items/:productId')
  removeItem(
    @Param('userId', ParsePositiveIntPipe) userId: number,
    @Param('productId', ParsePositiveIntPipe) productId: number,
  ) {
    return this.cart.remove(userId, productId);
  }

  @Delete()
  clear(@Param('userId', ParsePositiveIntPipe) userId: number) {
    return this.cart.clear(userId);
  }
}
