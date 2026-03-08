import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, UpdateResult } from 'typeorm';
import { randomUUID } from 'crypto';
import { CreateEditorialDto } from './dto/create-editorial.dto';
import { UpdateEditorialDto } from './dto/update-editorial.dto';
import { ReadEditorialDto } from './dto/read-editorial.dto';
import { Editorial } from './entities/editorial.entity';
import { handleError } from '../user/utils/user.utils';
import { PaginatedResponse } from '../utils/paginated.response.dto';
import { ConsultingOptionsDto } from '../utils/consulting-options.dto';

@Injectable()
export class EditorialService {
  private readonly logger = new Logger(EditorialService.name);

  constructor(
    @InjectRepository(Editorial)
    private editorialRepository: Repository<Editorial>,
  ) {}

  async create(createEditorialDto: CreateEditorialDto): Promise<Editorial> {
    const { name, website, country, phone, contact_email } = createEditorialDto;
    try {
      this.logger.log(`Creando editorial con nombre: ${name}`);
      const newEditorial = this.editorialRepository.create({
        id: randomUUID(),
        name,
        website,
        country,
        phone,
        contact_email,
      });

      return await this.editorialRepository.save(newEditorial);
    } catch (e: any) {
      if (e.code === '23505') {
        this.logger.error(
          `Editorial con nombre o website ya existe: ${name} / ${website}`,
        );
        throw new Error('Editorial con este nombre o website ya existe.');
      }
      handleError(e, this.logger, 'Error al crear la editorial');
    }
  }

  async findByParams(
    readEditorialDto: ReadEditorialDto,
  ): Promise<PaginatedResponse<Editorial>> {
    const {
      limit = 10,
      offset = 0,
      name,
      idsSeparatedByComma,
      selectFields,
    } = readEditorialDto;

    try {
      const q = this.editorialRepository.createQueryBuilder('editorial');

      if (name) {
        q.andWhere('editorial.name ILIKE :name', { name: `%${name}%` });
      }

      if (idsSeparatedByComma) {
        const ids = idsSeparatedByComma.split(',').map((id) => id.trim());
        q.andWhere('editorial.id IN (:...ids)', { ids });
      }

      if (offset) q.offset(Number(offset));
      if (limit) q.limit(Number(limit));

      if (limit === 0) {
        q.limit(undefined);
        q.offset(undefined);
      }

      if (selectFields) {
        const fields = selectFields.split(',').map((f) => f.trim());
        q.select(fields.map((f) => `editorial.${f}`));
      }

      const [data, total] = await q.getManyAndCount();

      return {
        data,
        total,
        limit: Number(limit),
        offset: Number(offset),
        nextPage:
          total > Number(offset) + Number(limit) && total !== data.length
            ? Number(offset) + Number(limit)
            : null,
      };
    } catch (e) {
      handleError(
        e,
        this.logger,
        'No se encontraron editoriales',
        'Error al leer las editoriales',
      );
    }
  }

  async findEditorialById(
    id: string,
    options?: ConsultingOptionsDto,
  ): Promise<Editorial> {
    try {
      this.logger.log(`Buscando editorial con ID: ${id}`);

      const q = this.editorialRepository
        .createQueryBuilder('editorial')
        .where('editorial.id = :id', { id });

      if (options?.selectFields) {
        const fields = options.selectFields.split(',').map((f) => f.trim());
        q.select(fields.map((f) => `editorial.${f}`));
      }

      const editorial = await q.getOne();

      if (!editorial) throw new NotFoundException('Editorial no encontrada');

      return editorial;
    } catch (e) {
      handleError(e, this.logger, 'Editorial no encontrada');
    }
  }

  async updateEditorialById(
    id: string,
    dto: UpdateEditorialDto,
  ): Promise<Editorial | null> {
    try {
      this.logger.log(`Actualizando editorial con ID: ${id}`);
      const result: UpdateResult = await this.editorialRepository.update(
        id,
        dto,
      );

      if (result.affected && result.affected > 0) {
        const updated = await this.editorialRepository.findOne({
          where: { id },
        });
        return updated;
      } else {
        return null;
      }
    } catch (e) {
      if ((e as any).code === '23505') {
        this.logger.error(
          `Conflicto al actualizar editorial ID=${id}: campo único duplicado`,
        );
        throw new Error(
          'Conflicto: campo único duplicado al actualizar editorial',
        );
      }
      handleError(
        e,
        this.logger,
        'Editorial no encontrada',
        'Error actualizando editorial',
      );
    }
  }

  async removeEditorial(id: string): Promise<{ message: string }> {
    try {
      this.logger.log(`Eliminando editorial con ID: ${id}`);
      const editorial = await this.findEditorialById(id);
      await this.editorialRepository.remove(editorial);
      return { message: `Editorial ${editorial.name} eliminada correctamente` };
    } catch (e) {
      handleError(
        e,
        this.logger,
        'Editorial no encontrada',
        'Error al eliminar editorial',
      );
    }
  }
}
