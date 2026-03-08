import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { Order } from './entities/order.entity';
import { OrderDetail } from '../orders.details/entities/orders.detail.entity';
import { Tome } from '../tome/entities/tome.entity';
import { User } from '../user/entities/user.entity';
import { Address } from '../addresses/entities/address.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { ReadOrderDto } from './dto/read-order.dto';
import { handleError } from '../user/utils/user.utils';
import { PaginatedResponse } from '../utils/paginated.response.dto';
import { ConsultingOptionsDto } from '../utils/consulting-options.dto';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,

    @InjectRepository(OrderDetail)
    private readonly detailsRepository: Repository<OrderDetail>,

    @InjectRepository(Tome)
    private readonly tomeRepository: Repository<Tome>,

    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(Address)
    private readonly addressesRepository: Repository<Address>,

    private readonly dataSource: DataSource,
  ) {}


  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    return await this.dataSource.transaction(async (manager) => {
      const {
        userId,
        addressId,
        totalPrice,
        type,
        paymentGateway,
        paymentStatus,
        details = [],
      } = createOrderDto;

      this.logger.log(`Creando orden para usuario: ${userId}`);

      const user = await manager.findOne(User, { where: { id: userId } });
      if (!user) throw new NotFoundException('Usuario no encontrado');

      let address: Address | null = null;
      if (addressId) {
        address = await manager.findOne(Address, {
          where: { id: addressId },
          relations: ['user'],
        });

        if (!address) throw new NotFoundException('Dirección no encontrada');
        if (address.user.id !== userId) {
          throw new BadRequestException(
            'La dirección seleccionada no pertenece a este usuario.',
          );
        }
      }

      const order = manager.create(Order, {
        id: randomUUID(),
        user,
        ...(address ? { address } : {}),
        totalPrice,
        type,
        paymentGateway: paymentGateway || 'MercadoPago',
        paymentStatus: paymentStatus || 'Pending',
        orderDate: new Date(),
        purchaseDate: new Date(),
        status: 'PENDING',
      });

      const savedOrder = await manager.save(order);
      this.logger.log(`Orden creada con ID: ${savedOrder.id}`);

      const detailsToSave: OrderDetail[] = [];

      for (const item of details) {
        const tome = await manager.findOne(Tome, {
          where: { id: item.tomeId },
        });
        if (!tome)
          throw new NotFoundException(`Tomo ${item.tomeId} no encontrado`);

        if (tome.stock < item.quantity) {
          throw new BadRequestException(
            `Stock insuficiente para tomo ${tome.id}. Disponible: ${tome.stock}, solicitado: ${item.quantity}`,
          );
        }

        const subtotal = item.quantity * item.unitPrice;
        const detail = manager.create(OrderDetail, {
          id: randomUUID(),
          order: savedOrder,
          tome,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal,
        });

        detailsToSave.push(detail);
      }

      await manager.save(detailsToSave);
      this.logger.log(
        `${detailsToSave.length} detalles creados para la orden ${savedOrder.id}`,
      );

      const safeOrder = await manager
        .createQueryBuilder(Order, 'order')
        .leftJoin('order.user', 'user')
        .leftJoin('order.address', 'address')
        .leftJoinAndSelect('order.details', 'details')
        .leftJoinAndSelect('details.tome', 'tome')
        .select([
          'order',
          'user.id',
          'address.id',
          'address.street',
          'address.number',
          'address.district',
          'address.province',
          'address.region',
          'details.id',
          'details.quantity',
          'details.unitPrice',
          'details.subtotal',
          'tome.id',
          'tome.volumen',
          'tome.price',
          'tome.image_tomo_url',
        ])
        .where('order.id = :id', { id: savedOrder.id })
        .getOne();

      if (!safeOrder) {
        throw new NotFoundException('Orden creada pero no pudo ser recuperada');
      }

      return safeOrder;
    });
  }


  async findByParams(
    readOrderDto: ReadOrderDto,
  ): Promise<PaginatedResponse<Order>> {
    const {
      limit = 10,
      offset = 0,
      status,
      paymentStatus,
      type,
      userId,
    } = readOrderDto;

    try {
      const query = this.ordersRepository
        .createQueryBuilder('order')
        .leftJoin('order.user', 'user')
        .leftJoin('order.address', 'address')
        .select([
          'order',
          'user.id',
          'user.name',
          'user.surname',
          'user.email',
          'user.phone',
          'address.id',
          'address.street',
          'address.number',
          'address.district',
          'address.province',
          'address.region',
        ]);

      if (status) query.andWhere('order.status = :status', { status });
      if (paymentStatus)
        query.andWhere('order.paymentStatus = :paymentStatus', {
          paymentStatus,
        });
      if (type) query.andWhere('order.type = :type', { type });
      if (userId) query.andWhere('user.id = :userId', { userId });

      query.take(limit).skip(offset);

      const [orders, total] = await query.getManyAndCount();

      return {
        data: orders,
        total,
        limit,
        offset,
        nextPage:
          total > offset + limit && total !== orders.length
            ? offset + limit
            : null,
      };
    } catch (e) {
      handleError(e, this.logger, 'Error al consultar las órdenes');
    }
  }


  async findOne(id: string, options?: ConsultingOptionsDto): Promise<Order> {
    try {
      this.logger.log(`Buscando orden con ID: ${id}`);

      const query = this.ordersRepository
        .createQueryBuilder('order')
        .leftJoin('order.user', 'user')
        .leftJoin('order.address', 'address')
        .leftJoinAndSelect('order.details', 'details')
        .leftJoinAndSelect('details.tome', 'tome')
        .select([
          'order',
          'user.id',
          'user.name',
          'user.surname',
          'user.email',
          'user.phone',
          'address.id',
          'address.street',
          'address.district',
          'address.province',
          'details',
          'tome.id',
          'tome.volumen',
          'tome.price',
          'tome.image_tomo_url',
        ])
        .where('order.id = :id', { id });

      if (options?.selectFields) {
        const fields = options.selectFields.split(',').map((f) => f.trim());
        query.select(fields.map((f) => `order.${f}`));
      }

      const order = await query.getOne();
      if (!order) throw new NotFoundException('Orden no encontrada');

      return order;
    } catch (e) {
      handleError(e, this.logger, 'Orden no encontrada', 'Orden no encontrada');
    }
  }

  async update(id: string, dto: UpdateOrderDto): Promise<Order | null> {
    try {
      this.logger.log(`Actualizando orden con ID: ${id}`);

      const order = await this.ordersRepository.findOne({ where: { id } });
      if (!order) throw new NotFoundException('Orden no encontrada');

      Object.assign(order, dto);
      const updated = await this.ordersRepository.save(order);

      this.logger.log(`Orden ${id} actualizada correctamente`);
      return updated;
    } catch (e) {
      handleError(
        e,
        this.logger,
        'Orden no encontrada',
        'Error actualizando la orden',
      );
    }
  }

  async remove(id: string): Promise<{ message: string }> {
    try {
      this.logger.log(`Eliminando orden con ID: ${id}`);

      const order = await this.findOne(id);
      await this.ordersRepository.remove(order);

      return { message: `Orden ${order.id} eliminada correctamente` };
    } catch (e) {
      handleError(
        e,
        this.logger,
        'Orden no encontrada',
        'Error al eliminar orden',
      );
    }
  }
  async applyStockFromOrder(orderId: string) {
    return await this.dataSource.transaction(async (manager) => {
      const order = await manager.findOne(Order, {
        where: { id: orderId },
        relations: ['details', 'details.tome', 'details.tome.inventory'],
      });

      if (!order) {
        throw new NotFoundException(`Orden ${orderId} no encontrada`);
      }

      if (
        order.paymentStatus !== 'Paid' &&
        order.paymentStatus !== 'Paid-Approved'
      ) {
        throw new BadRequestException(
          `La orden ${orderId} no está pagada. Estado actual: ${order.paymentStatus}`,
        );
      }

      for (const detail of order.details) {
        const tome = detail.tome;

        if (!tome) continue;

        if (tome.stock < detail.quantity) {
          throw new BadRequestException(
            `Stock insuficiente para tomo ${tome.id}. Disponible: ${tome.stock}, requerido: ${detail.quantity}`,
          );
        }

        tome.stock -= detail.quantity;
        await manager.save(tome);

        if (tome.inventory) {
          tome.inventory.quantityOnHand = tome.stock;
          await manager.save(tome.inventory);
        }
      }

      return { message: `Stock aplicado correctamente a la orden ${orderId}` };
    });
  }
}
