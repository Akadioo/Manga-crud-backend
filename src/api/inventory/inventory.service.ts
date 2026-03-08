import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { Inventory } from './entities/inventory.entity';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { Tome } from 'src/api/tome/entities/tome.entity';
import { ReadInventoryDto } from './dto/read-inventory.dto';
import { PaginatedResponse } from '../utils/paginated.response.dto';

@Injectable()
export class InventoryService {
  private readonly logger = new Logger(InventoryService.name);

  constructor(
    @InjectRepository(Inventory)
    private readonly inventoryRepository: Repository<Inventory>,

    @InjectRepository(Tome)
    private readonly tomeRepository: Repository<Tome>,
  ) {}

  async create(dto: CreateInventoryDto): Promise<Inventory> {
    const { tomeId, quantityOnHand } = dto;
    this.logger.log(`Creando inventario para tomo: ${tomeId}`);

    const tome = await this.tomeRepository.findOne({ where: { id: tomeId } });
    if (!tome) throw new NotFoundException('Tomo no encontrado');

    const existing = await this.inventoryRepository.findOne({
      where: { tome: { id: tomeId } },
    });
    if (existing)
      throw new ConflictException('Este tomo ya tiene un inventario asignado');

    const inventory = this.inventoryRepository.create({
      id: randomUUID(),
      quantityOnHand,
      tome,
    });

    const saved = await this.inventoryRepository.save(inventory);
    this.logger.log(`Inventario creado para tomo ${tomeId}`);
    return saved;
  }

  async findOne(id: string): Promise<Inventory> {
    const inventory = await this.inventoryRepository.findOne({
      where: { id },
      relations: ['tome'],
    });
    if (!inventory) throw new NotFoundException('Inventario no encontrado');
    return inventory;
  }

  async findByTomeId(tomeId: string): Promise<Inventory> {
    const inventory = await this.inventoryRepository.findOne({
      where: { tome: { id: tomeId } },
      relations: ['tome'],
    });
    if (!inventory)
      throw new NotFoundException(
        `Inventario no encontrado para el tomo ${tomeId}`,
      );
    return inventory;
  }

  async updateStock(
    tomeId: string,
    dto: UpdateInventoryDto,
  ): Promise<Inventory> {
    const inventory = await this.findByTomeId(tomeId);
    if (dto.quantityOnHand !== undefined) {
      inventory.quantityOnHand = dto.quantityOnHand;
      await this.inventoryRepository.save(inventory);
      this.logger.log(
        `Stock ajustado manualmente a ${inventory.quantityOnHand} para tomo ${tomeId}`,
      );
    }
    return inventory;
  }

  async decreaseStock(tomeId: string, quantity: number): Promise<void> {
    if (quantity <= 0) return;

    const inventory = await this.inventoryRepository.findOne({
      where: { tome: { id: tomeId } },
      relations: ['tome'],
    });
    if (!inventory)
      throw new NotFoundException(
        `No existe inventario para el tomo ${tomeId}`,
      );

    if (inventory.quantityOnHand < quantity)
      throw new ConflictException('Stock insuficiente');

    await this.inventoryRepository.decrement(
      { tome: { id: tomeId } },
      'quantityOnHand',
      quantity,
    );

    const updated = await this.findByTomeId(tomeId);
    this.logger.log(
      `Stock disminuido (-${quantity}) -> Nuevo stock: ${updated.quantityOnHand} (tomo ${tomeId})`,
    );
  }

  async increaseStock(tomeId: string, quantity: number): Promise<void> {
    if (quantity <= 0) return;

    let inventory = await this.inventoryRepository.findOne({
      where: { tome: { id: tomeId } },
      relations: ['tome'],
    });

    if (!inventory) {
      const tome = await this.tomeRepository.findOne({ where: { id: tomeId } });
      if (!tome) throw new NotFoundException('Tomo no encontrado');

      this.logger.warn(
        `Inventario inexistente para tomo ${tomeId}, creando nuevo registro...`,
      );

      inventory = this.inventoryRepository.create({
        id: randomUUID(),
        tome,
        quantityOnHand: 0,
      });
      await this.inventoryRepository.save(inventory);
    }

    await this.inventoryRepository.increment(
      { tome: { id: tomeId } },
      'quantityOnHand',
      quantity,
    );

    const updated = await this.findByTomeId(tomeId);
    this.logger.log(
      `Stock incrementado (+${quantity}) -> Nuevo stock: ${updated.quantityOnHand} (tomo ${tomeId})`,
    );
  }

  async remove(id: string): Promise<{ message: string }> {
    const inv = await this.inventoryRepository.findOne({ where: { id } });
    if (!inv) throw new NotFoundException('Inventario no encontrado');

    await this.inventoryRepository.remove(inv);
    this.logger.warn(`Inventario eliminado (ID: ${id})`);
    return { message: 'Inventario eliminado correctamente' };
  }

  async removeByTomeId(tomeId: string): Promise<void> {
    const inventory = await this.findByTomeId(tomeId);
    await this.inventoryRepository.remove(inventory);
    this.logger.warn(`Inventario eliminado al borrar tomo: ${tomeId}`);
  }

  async findByParams(
    params: Partial<ReadInventoryDto> & { limit?: number; offset?: number },
  ): Promise<PaginatedResponse<Inventory>> {
    try {
      const {
        limit = 10,
        offset = 0,
        id,
        tomeId,
        quantityOnHand,
        mangaName,
      } = params;

      const query = this.inventoryRepository
        .createQueryBuilder('inventory')
        .leftJoin('inventory.tome', 'tome')
        .leftJoin('tome.manga', 'manga')
        .select([
          'inventory',
          'tome.id',
          'tome.volumen',
          'tome.isbn',
          'tome.price',
          'manga.id',
          'manga.name',
        ]);

      if (id) query.andWhere('inventory.id = :id', { id });
      if (tomeId) query.andWhere('tome.id = :tomeId', { tomeId });
      if (quantityOnHand !== undefined)
        query.andWhere('inventory.quantityOnHand = :quantityOnHand', {
          quantityOnHand,
        });
      if (mangaName)
        query.andWhere('manga.name ILIKE :mangaName', {
          mangaName: `%${mangaName}%`,
        });

      query.take(limit).skip(offset);

      const [inventories, total] = await query.getManyAndCount();

      return {
        data: inventories,
        total,
        limit,
        offset,
        nextPage:
          total > offset + limit && total !== inventories.length
            ? offset + limit
            : null,
      };
    } catch (e) {
      this.logger.error(`Error al consultar inventarios: ${e.message}`);
      throw e;
    }
  }
}
