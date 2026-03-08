import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module';
import { MangaModule } from './manga/manga.module';
import { EditorialModule } from './editorial/editorial.module';
import { TomeModule } from './tome/tome.module';
import { OrdersModule } from './orders/orders.module';
import { AddressesModule } from './addresses/addresses.module';
import { InventoryModule } from './inventory/inventory.module';
import { OrdersDetailsModule } from './orders.details/orders.details.module';

@Module({
  imports: [
    UserModule,
    MangaModule,
    EditorialModule,
    TomeModule,
    OrdersModule,
    AddressesModule,
    InventoryModule,
    OrdersDetailsModule,
  ],
  controllers: [],
  providers: [],
})
export class ApiModule {}
