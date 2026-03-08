import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PaginatedResponse } from '../utils/paginated.response.dto';
import { ConsultingOptionsDto } from '../utils/consulting-options.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Manga } from './entities/manga.entity';
import { Repository, UpdateResult } from 'typeorm';
import { CreateMangaDto } from './dto/create-manga.dto';
import { randomUUID } from 'crypto';
import { handleError } from '../user/utils/user.utils';
import { ReadMangaDto } from './dto/read-manga.dto';
import { UpdateMangaDto } from './dto/update-manga.dto';

@Injectable()
export class MangaService {
  private readonly logger = new Logger(MangaService.name);

  constructor(
    @InjectRepository(Manga)
    private mangaRepository: Repository<Manga>,
  ) {}

  async create(createMangaDto: CreateMangaDto): Promise<Manga> {
    const { name, author, genre, image_url, issn, editorialId } =
      createMangaDto;
    try {
      this.logger.log(`Creating Manga: ${name}`);
      const newManga = this.mangaRepository.create({
        id: randomUUID(),
        name,
        author,
        genre,
        image_url,
        issn,
        editorial: { id: editorialId },
      });

      return await this.mangaRepository.save(newManga);
    } catch (e: any) {
      console.error('Error al crear manga:', e);
      handleError(e, this.logger, 'Error al crear el manga');
    }
  }

  async findByParams(
    readMangaDto: ReadMangaDto,
  ): Promise<PaginatedResponse<Manga>> {
    const {
      limit = 10,
      offset = 0,
      name,
      author,
      genre,
      issn,
      idsSeparatedByComma,
      selectFields,
    } = readMangaDto;

    try {

      const mangaQuery = this.mangaRepository
        .createQueryBuilder('manga')
        .leftJoinAndSelect('manga.editorial', 'editorial');

      if (name) {
        mangaQuery.andWhere('manga.name ILIKE :name', { name: `%${name}%` });
      }

      if (author) {
        mangaQuery.andWhere('manga.author ILIKE :author', {
          author: `%${author}%`,
        });
      }

      if (genre) {
        mangaQuery.andWhere('manga.genre = :genre', { genre });
      }

      if (issn) {
        mangaQuery.andWhere('manga.issn = :issn', { issn });
      }

      if (idsSeparatedByComma) {
        const ids = idsSeparatedByComma.split(',').map((id) => id.trim());
        mangaQuery.andWhere('manga.id IN (:...ids)', { ids });
      }

      if (offset) mangaQuery.offset(offset);
      if (limit) mangaQuery.limit(limit);
      if (limit === 0) {
        mangaQuery.limit(undefined);
        mangaQuery.offset(undefined);
      }

      if (selectFields) {
        const fields = selectFields.split(',').map((field) => field.trim());
        mangaQuery.select([
          ...fields.map((field) => `manga.${field}`),
          'editorial.id',
          'editorial.name',
        ]);
      }

      const [manga, total] = await mangaQuery.getManyAndCount();

      return {
        data: manga,
        total,
        limit,
        offset,
        nextPage:
          total > offset + limit && total !== manga.length
            ? offset + limit
            : null,
      };
    } catch (e) {
      handleError(e, this.logger, 'Error al leer los mangas');
    }
  }

  async findMangaById(
    id: string,
    options?: ConsultingOptionsDto,
  ): Promise<Manga> {
    this.logger.log(`Buscando manga con ID: ${id}`);

    const manga = this.mangaRepository
      .createQueryBuilder('manga')
      .where('manga.id = :id', { id });

    if (options?.selectFields) {
      const fields = options.selectFields
        .split(',')
        .map((field) => field.trim());
      manga.select(fields.map((field) => `manga.${field}`));
    }

    const mangaResponse = await manga.getOne();

    if (!mangaResponse) throw new NotFoundException('Manga no encontrado');

    return mangaResponse;
  }
  catch(e) {
    handleError(e, this.logger, 'Manga no encontrado');
  }

  async updateMangaById(
    id: string,
    dto: UpdateMangaDto,
  ): Promise<Manga | null> {
    try {
      this.logger.log(`Actualizando manga con ID: ${id}`);

      const existing = await this.mangaRepository.findOne({ where: { id } });
      if (!existing) {
        throw new NotFoundException(`Manga con ID ${id} no encontrado`);
      }

      const updated = this.mangaRepository.merge(existing, {
        ...dto,
        ...(dto.editorialId ? { editorial: { id: dto.editorialId } } : {}),
      });

      const saved = await this.mangaRepository.save(updated);
      this.logger.log(` Manga actualizado correctamente: ${saved.id}`);
      return saved;
    } catch (e) {
      this.logger.error(`Error actualizando manga: ${e.message}`);
      handleError(
        e,
        this.logger,
        'manga no encontrado',
        'Error actualizando manga',
      );
    }
  }

  async removeManga(id: string): Promise<{ message: string }> {
    try {
      this.logger.log(`Eliminando manga con ID: ${id}`);

      const manga = await this.mangaRepository.findOne({
        where: { id },
        relations: [],
      });

      if (!manga) {
        throw new NotFoundException('Manga no encontrado');
      }

      await this.mangaRepository.delete(id);
      return { message: `Manga ${manga.name} eliminado correctamente` };
    } catch (e) {
      this.logger.error(`Error eliminando manga: ${e.message}`);
      handleError(
        e,
        this.logger,
        'manga no encontrado',
        'Error al eliminar manga',
      );
    }
  }
}
