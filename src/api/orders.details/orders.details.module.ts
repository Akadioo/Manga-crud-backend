import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersDetailsService } from './orders.details.service';
import { OrdersDetailsController } from './orders.details.controller';

import { Order } from '../orders/entities/order.entity';
import { Tome } from '../tome/entities/tome.entity';
import { OrderDetail } from './entities/orders.detail.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OrderDetail, Order, Tome])],
  controllers: [OrdersDetailsController],
  providers: [OrdersDetailsService],
  exports: [OrdersDetailsService],
})
export class OrdersDetailsModule {}
