import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { User } from '../user/entities/user.entity';
import { Manga } from '../manga/entities/manga.entity';
import { Editorial } from '../editorial/entities/editorial.entity';
import { Address } from '../addresses/entities/address.entity';
import { OrderDetail } from '../orders.details/entities/orders.detail.entity';
import { Tome } from '../tome/entities/tome.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      User,
      Manga,
      Editorial,
      Address,
      OrderDetail,
      Tome,
    ]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
