import { Module } from '@nestjs/common';
import { MangaService } from './manga.service';
import { MangaController } from './manga.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Manga } from './entities/manga.entity';
import { EditorialModule } from '../editorial/editorial.module';
import { Editorial } from '../editorial/entities/editorial.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Manga, Editorial]), EditorialModule],
  controllers: [MangaController],
  providers: [MangaService],
  exports: [MangaService],
})
export class MangaModule {}
