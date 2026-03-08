import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';

import { Order } from '../orders/entities/order.entity';
import { Tome } from '../tome/entities/tome.entity';
import { handleError } from '../user/utils/user.utils';
import { OrderDetail } from './entities/orders.detail.entity';
import { CreateOrderDetailDto } from './dto/create-orders.detail.dto';
import { UpdateOrderDetailDto } from './dto/update-orders.detail.dto';

@Injectable()
export class OrdersDetailsService {
  private readonly logger = new Logger(OrdersDetailsService.name);

  constructor(
    @InjectRepository(OrderDetail)
    private readonly detailsRepository: Repository<OrderDetail>,

    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,

    @InjectRepository(Tome)
    private readonly tomeRepository: Repository<Tome>,
  ) {}


  async create(dto: CreateOrderDetailDto & { orderId: string }) {
    try {
      const { orderId, tomeId, quantity, unitPrice } = dto;

      const order = await this.ordersRepository.findOne({
        where: { id: orderId },
      });
      if (!order) throw new NotFoundException('Orden no encontrada');

      const tome = await this.tomeRepository.findOne({
        where: { id: tomeId },
      });
      if (!tome) throw new NotFoundException('Tomo no encontrado');

      const subtotal = quantity * unitPrice;

      const detail = this.detailsRepository.create({
        id: randomUUID(),
        order,
        tome,
        quantity,
        unitPrice,
        subtotal,
      });

      const saved = await this.detailsRepository.save(detail);
      this.logger.log(`Detalle creado para orden ${orderId}`);

      return saved;
    } catch (e) {
      handleError(e, this.logger, 'Error al crear detalle');
    }
  }

  async findAll(): Promise<OrderDetail[]> {
    try {
      return await this.detailsRepository.find({
        relations: ['order', 'tome'],
      });
    } catch (e) {
      handleError(e, this.logger, 'Error al listar detalles');
    }
  }


  async findOne(id: string): Promise<OrderDetail> {
    try {
      const detail = await this.detailsRepository.findOne({
        where: { id },
        relations: ['order', 'tome'],
      });

      if (!detail) throw new NotFoundException('Detalle no encontrado');
      return detail;
    } catch (e) {
      handleError(e, this.logger, 'Error al obtener detalle');
    }
  }

  async update(
    id: string,
    dto: UpdateOrderDetailDto,
  ): Promise<OrderDetail | null> {
    try {
      const detail = await this.detailsRepository.findOne({ where: { id } });
      if (!detail) throw new NotFoundException('Detalle no encontrado');

      Object.assign(detail, dto);

      if (dto.quantity || dto.unitPrice) {
        detail.subtotal =
          (dto.quantity ?? detail.quantity) *
          (dto.unitPrice ?? detail.unitPrice);
      }

      const updated = await this.detailsRepository.save(detail);
      this.logger.log(`Detalle ${id} actualizado correctamente`);
      return updated;
    } catch (e) {
      handleError(e, this.logger, 'Error al actualizar detalle');
    }
  }

  async remove(id: string): Promise<{ message: string }> {
    try {
      const detail = await this.findOne(id);
      await this.detailsRepository.remove(detail);

      return { message: `Detalle ${id} eliminado correctamente` };
    } catch (e) {
      handleError(e, this.logger, 'Error al eliminar detalle');
    }
  }
}
