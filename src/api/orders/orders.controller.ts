import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  InternalServerErrorException,
  Query,
  UseGuards,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { AppTokenGuard } from 'src/security/app-token.guard';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { ReadOrderDto } from './dto/read-order.dto';
import { Order } from './entities/order.entity';
import { PaginatedResponse } from '../utils/paginated.response.dto';
import type { ConsultingOptionsDto } from '../utils/consulting-options.dto';

@ApiBearerAuth('app-token')
@UseGuards(AppTokenGuard)
@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Post()
  @ApiOperation({
    summary: 'Crea una nueva orden',
    description:
      'Crea una orden asociada a un usuario, dirección y opcionalmente sus detalles (productos comprados).',
  })
  async create(@Body() createOrderDto: CreateOrderDto): Promise<Order> {
    try {
      if (!createOrderDto.userId)
        throw new BadRequestException('El campo userId es obligatorio');
      if (!createOrderDto.type)
        throw new BadRequestException('El campo type es obligatorio');

      return await this.ordersService.create(createOrderDto);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado al crear orden');
    }
  }

  @Get()
  @Get()
  @ApiOperation({
    summary: 'Obtiene todas las órdenes filtradas',
    description:
      'Permite listar órdenes con filtros por usuario, estado, tipo o método de pago.',
  })
  async findByParams(
    @Query() readOrderDto: ReadOrderDto,
  ): Promise<PaginatedResponse<Order>> {
    try {
      return await this.ordersService.findByParams(readOrderDto);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException(
        'Error inesperado al obtener órdenes',
      );
    }
  }

  @Get(':id')
  @Get(':id')
  @ApiOperation({
    summary: 'Obtiene una orden por su ID',
    description:
      'Devuelve una orden con la información del usuario, dirección y detalles de compra.',
  })
  async findOne(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query() options?: ConsultingOptionsDto,
  ): Promise<Order> {
    try {
      return await this.ordersService.findOne(id, options);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException(
        'Error inesperado al obtener la orden',
      );
    }
  }

  @Patch(':id')
  @Patch(':id')
  @ApiOperation({
    summary: 'Actualiza una orden existente',
    description:
      'Permite actualizar el estado, pago u otros campos de una orden.',
  })
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateOrderDto,
  ): Promise<Order> {
    try {
      const updatedOrder = await this.ordersService.update(id, dto);
      if (!updatedOrder) {
        throw new NotFoundException('Orden no encontrada');
      }
      return updatedOrder;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException(
        'Error inesperado al actualizar orden',
      );
    }
  }

  @Delete(':id')
  @Delete(':id')
  @ApiOperation({
    summary: 'Elimina una orden',
    description:
      'Elimina una orden por su ID junto con todos los detalles asociados.',
  })
  async remove(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<{ message: string }> {
    try {
      return await this.ordersService.remove(id);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException(
        'Error inesperado al eliminar orden',
      );
    }
  }

  @Patch(':id/apply-stock')
  async applyStock(@Param('id') id: string) {
    return await this.ordersService.applyStockFromOrder(id);
  }
}
