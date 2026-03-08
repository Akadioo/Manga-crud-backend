import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, UpdateResult } from 'typeorm';
import { Address } from './entities/address.entity';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { ReadAddressDto } from './dto/read-address.dto';
import { PaginatedResponse } from '../utils/paginated.response.dto';
import { handleError } from '../user/utils/user.utils';
import { randomUUID } from 'crypto';

@Injectable()
export class AddressService {
  private readonly logger = new Logger(AddressService.name);

  constructor(
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
  ) {}


  async create(createAddressDto: CreateAddressDto): Promise<Address> {
    try {
      const {
        country = 'Chile',
        region,
        province,
        district,
        street,
        number,
        aditional_information,
        userId,
      } = createAddressDto;

      this.logger.log(
        `Verificando dirección existente para usuario: ${userId}`,
      );

      const existingAddress = await this.addressRepository.findOne({
        where: {
          user: { id: userId },
          country,
          region,
          province,
          district,
          street,
          number,
          aditional_information,
        },
        relations: ['user'],
      });

      if (existingAddress) {
        this.logger.log(
          `Dirección existente encontrada (ID: ${existingAddress.id}), reutilizándola.`,
        );
        return existingAddress;
      }

      const newAddress = this.addressRepository.create({
        id: randomUUID(),
        country,
        region,
        province,
        district,
        street,
        number,
        aditional_information,
        user: { id: userId },
      });

      this.logger.log(`Creando nueva dirección para usuario: ${userId}`);
      const saved = await this.addressRepository.save(newAddress);

      return saved;
    } catch (e) {
      handleError(e, this.logger, 'Error al crear la dirección');
    }
  }

  async findByParams(
    params: Partial<ReadAddressDto> & { limit?: number; offset?: number },
  ): Promise<PaginatedResponse<Address>> {
    try {
      const {
        limit = 10,
        offset = 0,
        country,
        region,
        province,
        district,
        street,
        number,
        userId,
      } = params;

      const query = this.addressRepository
        .createQueryBuilder('address')
        .leftJoin('address.user', 'user')
        .leftJoin('address.orders', 'orders')
        .select([
          'address',
          'user.id',
          'user.name',
          'user.surname',
          'user.email',
          'user.phone',
          'orders.id',
          'orders.orderDate',
          'orders.totalPrice',
          'orders.status',
        ]);

      // 🧩 filtros dinámicos
      if (country)
        query.andWhere('address.country ILIKE :country', {
          country: `%${country}%`,
        });
      if (region)
        query.andWhere('address.region ILIKE :region', {
          region: `%${region}%`,
        });
      if (province)
        query.andWhere('address.province ILIKE :province', {
          province: `%${province}%`,
        });
      if (district)
        query.andWhere('address.district ILIKE :district', {
          district: `%${district}%`,
        });
      if (street)
        query.andWhere('address.street ILIKE :street', {
          street: `%${street}%`,
        });
      if (number) query.andWhere('address.number = :number', { number });
      if (userId) query.andWhere('user.id = :userId', { userId });

      query.take(limit).skip(offset);

      const [addresses, total] = await query.getManyAndCount();

      return {
        data: addresses,
        total,
        limit,
        offset,
        nextPage:
          total > offset + limit && total !== addresses.length
            ? offset + limit
            : null,
      };
    } catch (e) {
      handleError(e, this.logger, 'Error al obtener direcciones');
    }
  }


  async findById(id: string): Promise<Address> {
    try {
      const address = await this.addressRepository
        .createQueryBuilder('address')
        .leftJoin('address.user', 'user')
        .leftJoin('address.orders', 'orders')
        .select([
          'address',
          'user.id',
          'user.name',
          'user.surname',
          'user.email',
          'user.phone',
          'orders.id',
          'orders.orderDate',
          'orders.totalPrice',
          'orders.status',
        ])
        .where('address.id = :id', { id })
        .getOne();

      if (!address) throw new NotFoundException('Dirección no encontrada');
      return address;
    } catch (e) {
      handleError(e, this.logger, 'Dirección no encontrada');
    }
  }

  async updateById(id: string, dto: UpdateAddressDto): Promise<Address | null> {
    try {
      this.logger.log(`Actualizando dirección con ID: ${id}`);
      const result: UpdateResult = await this.addressRepository.update(id, dto);

      if (result.affected && result.affected > 0) {
        return await this.findById(id);
      }
      return null;
    } catch (e) {
      handleError(
        e,
        this.logger,
        'Dirección no encontrada',
        'Error al actualizar dirección',
      );
    }
  }

  async remove(id: string): Promise<{ message: string }> {
    try {
      const address = await this.findById(id);
      await this.addressRepository.remove(address);
      return { message: `Dirección eliminada correctamente` };
    } catch (e) {
      handleError(
        e,
        this.logger,
        'Dirección no encontrada',
        'Error al eliminar dirección',
      );
    }
  }
}
