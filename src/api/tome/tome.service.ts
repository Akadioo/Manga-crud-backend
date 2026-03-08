import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { Tome } from './entities/tome.entity';
import { CreateTomeDto } from './dto/create-tome.dto';
import { UpdateTomeDto } from './dto/update-tome.dto';
import { ReadTomeDto } from './dto/read-tome.dto';
import { PaginatedResponse } from '../utils/paginated.response.dto';
import { Inventory } from '../inventory/entities/inventory.entity';

@Injectable()
export class TomeService {
  private readonly logger = new Logger(TomeService.name);

  constructor(
    @InjectRepository(Tome)
    private readonly tomeRepository: Repository<Tome>,
    @InjectRepository(Inventory)
    private readonly inventoryRepository: Repository<Inventory>,
  ) {}

  async create(createTomeDto: CreateTomeDto): Promise<Tome> {
    const {
      volumen,
      isbn,
      type,
      ean,
      price,
      stock,
      image_tomo_url,
      book_series_id,
    } = createTomeDto;

    try {
      this.logger.log(`Creando Tome (Volumen ${volumen}, ISBN ${isbn})`);

      const newTome = this.tomeRepository.create({
        id: randomUUID(),
        volumen,
        isbn,
        type,
        ean,
        price,
        stock,
        image_tomo_url,
        manga: { id: book_series_id },
      });

      const savedTome = await this.tomeRepository.save(newTome);

      const newInventory = this.inventoryRepository.create({
        id: randomUUID(),
        tome: savedTome,
        quantityOnHand: stock,
      });

      await this.inventoryRepository.save(newInventory);

      this.logger.log(
        `Inventario creado automáticamente para Tome ${savedTome.id} con stock ${stock ?? 0}`,
      );

      const tome = await this.tomeRepository.findOne({
        where: { id: savedTome.id },
        relations: ['manga', 'inventory'],
      });

      if (!tome)
        throw new NotFoundException(
          'Error interno: Tome no encontrado tras crearlo.',
        );

      return tome;
    } catch (error: any) {
      this.logger.error('Error al crear tomo:', error);
      throw new Error(`Error al crear el tomo: ${error.message}`);
    }
  }

  async findByParams(
    readTomeDto: ReadTomeDto,
  ): Promise<PaginatedResponse<Tome>> {
    const {
      limit = 10,
      offset = 0,
      volumen,
      isbn,
      type,
      ean,
      price,
      stock,
      book_series_id,
      idsSeparatedByComma,
      selectFields,
    } = readTomeDto;

    try {
      const query = this.tomeRepository
        .createQueryBuilder('tome')
        .leftJoin('tome.manga', 'manga')
        .leftJoin('manga.editorial', 'editorial')
        .leftJoin('tome.inventory', 'inventory')
        .addSelect([
          'manga.id',
          'manga.name',
          'manga.author',
          'manga.genre',
          'editorial.id',
          'editorial.name',
          'inventory.quantityOnHand',
        ]);

      if (volumen) query.andWhere('tome.volumen = :volumen', { volumen });
      if (isbn) query.andWhere('tome.isbn ILIKE :isbn', { isbn: `%${isbn}%` });
      if (type) query.andWhere('tome.type ILIKE :type', { type: `%${type}%` });
      if (ean) query.andWhere('tome.ean ILIKE :ean', { ean: `%${ean}%` });
      if (price) query.andWhere('tome.price = :price', { price });
      if (stock) query.andWhere('tome.stock = :stock', { stock });
      if (book_series_id)
        query.andWhere('tome.book_series_id = :book_series_id', {
          book_series_id,
        });

      if (idsSeparatedByComma) {
        const ids = idsSeparatedByComma.split(',').map((id) => id.trim());
        query.andWhere('tome.id IN (:...ids)', { ids });
      }

      if (selectFields) {
        const fields = selectFields.split(',').map((f) => f.trim());
        query.select(fields.map((f) => `tome.${f}`));
      }

      if (limit > 0) query.limit(limit);
      if (offset > 0) query.offset(offset);

      const [tomes, total] = await query.getManyAndCount();

      return {
        data: tomes.map((tome) => ({
          ...tome,
          quantityOnHand: tome.inventory?.quantityOnHand,
        })),
        total,
        limit,
        offset,
        nextPage:
          total > offset + limit && total !== tomes.length
            ? offset + limit
            : null,
      };
    } catch (error) {
      this.logger.error('Error al obtener tomos:', error);
      throw new Error('Error al obtener los tomos');
    }
  }

  async findById(id: string): Promise<Tome> {
    const tome = await this.tomeRepository.findOne({
      where: { id },
      relations: ['manga'],
    });

    if (!tome) {
      throw new NotFoundException(`Tome con ID ${id} no encontrado`);
    }

    return tome;
  }

  async updateTomeById(
    id: string,
    updateTomeDto: UpdateTomeDto,
  ): Promise<Tome> {
    try {
      this.logger.log(`✏️ Actualizando Tome ID: ${id}`);

      const existing = await this.tomeRepository.findOne({
        where: { id },
        relations: ['inventory'],
      });
      if (!existing)
        throw new NotFoundException(`Tome con ID ${id} no encontrado`);

      await this.tomeRepository.update(id, updateTomeDto);

      if (updateTomeDto.stock !== undefined) {
        const inventory = await this.inventoryRepository.findOne({
          where: { tome: { id } },
        });
        if (inventory) {
          inventory.quantityOnHand = updateTomeDto.stock;
          await this.inventoryRepository.save(inventory);
          this.logger.log(
            `Inventario sincronizado -> ${updateTomeDto.stock} unidades (tome ${id})`,
          );
        }
      }

      const updated = await this.tomeRepository.findOne({
        where: { id },
        relations: ['manga', 'inventory'],
      });

      if (!updated)
        throw new NotFoundException(
          `Error interno: Tome con ID ${id} no encontrado tras actualizar.`,
        );

      return updated;
    } catch (error) {
      this.logger.error('Error al actualizar tomo:', error);
      throw new Error('Error al actualizar el tomo');
    }
  }

  async removeTomeById(id: string): Promise<{ message: string }> {
    try {
      this.logger.log(`Eliminando Tome ID: ${id}`);

      const tome = await this.tomeRepository.findOne({ where: { id } });
      if (!tome) throw new NotFoundException(`Tome con ID ${id} no encontrado`);

      await this.tomeRepository.remove(tome);

      return { message: `Tome con ID ${id} eliminado exitosamente` };
    } catch (error) {
      this.logger.error('Error al eliminar tomo:', error);
      throw new Error('Error al eliminar el tomo');
    }
  }
}
