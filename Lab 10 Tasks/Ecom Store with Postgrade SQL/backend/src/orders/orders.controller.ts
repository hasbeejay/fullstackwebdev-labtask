import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ParsePositiveIntPipe } from '../common/pipes/parse-positive-int.pipe';
import { CreateOrderDto } from './order.dto';
import { OrdersService } from './orders.service';

@Controller('users/:userId/orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  create(@Param('userId', ParsePositiveIntPipe) userId: number, @Body() body: CreateOrderDto) {
    return this.orders.create(userId, body);
  }

  @Get()
  findAll(@Param('userId', ParsePositiveIntPipe) userId: number) {
    return this.orders.findAll(userId);
  }

  @Get(':id')
  findOne(
    @Param('userId', ParsePositiveIntPipe) userId: number,
    @Param('id', ParsePositiveIntPipe) id: number,
  ) {
    return this.orders.findOne(userId, id);
  }
}
