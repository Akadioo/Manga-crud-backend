import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  InternalServerErrorException,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AppTokenGuard } from 'src/security/app-token.guard';
import { MangaService } from './manga.service';
import { CreateMangaDto } from './dto/create-manga.dto';
import { UpdateMangaDto } from './dto/update-manga.dto';
import { ReadMangaDto } from './dto/read-manga.dto';
import { Manga } from './entities/manga.entity';
import { PaginatedResponse } from '../utils/paginated.response.dto';
import type { ConsultingOptionsDto } from '../utils/consulting-options.dto';

@ApiBearerAuth('app-token')
@UseGuards(AppTokenGuard)
@ApiTags('Mangas')
@Controller('mangas')
export class MangaController {
  constructor(private readonly mangaService: MangaService) {}

  @Post()
  async create(@Body() createMangaDto: CreateMangaDto): Promise<Manga> {
    try {
      return await this.mangaService.create(createMangaDto);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException(
        'Error inesperado al crear el manga',
      );
    }
  }

  @Get(':id')
  @ApiQuery({ name: 'selectFields', required: false })
  async findMangaById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query() options?: ConsultingOptionsDto,
  ): Promise<Manga> {
    try {
      return await this.mangaService.findMangaById(id, options);
    } catch (error: unknown) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException(
        'Error inesperado al buscar el manga',
      );
    }
  }

  @Get()
  async findByParams(
    @Query() readMangaDto: ReadMangaDto,
  ): Promise<PaginatedResponse<Manga>> {
    try {
      return await this.mangaService.findByParams(readMangaDto);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException(
        'Error inesperado al leer los mangas',
      );
    }
  }

  @Patch(':id')
  async updateMangaById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateMangaDto,
  ): Promise<Manga> {
    try {
      const updatedManga = await this.mangaService.updateMangaById(id, dto);
      if (!updatedManga) {
        throw new NotFoundException('Manga no encontrado');
      }
      return updatedManga;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException(
        'Error inesperado al actualizar el manga',
      );
    }
  }

  @Delete(':id')
  async deleteMangaById(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<{ message: string }> {
    try {
      return await this.mangaService.removeManga(id);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException(
        'Error inesperado al eliminar el manga',
      );
    }
  }
}
