import { Module } from '@nestjs/common';
import { TomeService } from './tome.service';
import { TomeController } from './tome.controller';
import { Manga } from '../manga/entities/manga.entity';
import { Tome } from './entities/tome.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryModule } from '../inventory/inventory.module';

@Module({
  imports: [TypeOrmModule.forFeature([Tome, Manga]), InventoryModule],
  controllers: [TomeController],
  providers: [TomeService],
  exports: [TomeService],
})
export class TomeModule {}
