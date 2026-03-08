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
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { AppTokenGuard } from 'src/security/app-token.guard';
import { OrdersDetailsService } from './orders.details.service';
import { CreateOrderDetailDto } from './dto/create-orders.detail.dto';
import { OrderDetail } from './entities/orders.detail.entity';
import { UpdateOrderDetailDto } from './dto/update-orders.detail.dto';

@ApiBearerAuth('app-token')
@UseGuards(AppTokenGuard)
@ApiTags('Order Details')
@Controller('orders-details')
export class OrdersDetailsController {
  constructor(private readonly detailsService: OrdersDetailsService) {}

  @Post()
  @ApiOperation({
    summary: 'Crea un nuevo detalle de orden',
    description: 'Asocia un tomo a una orden existente.',
  })
  async create(
    @Body() dto: CreateOrderDetailDto & { orderId: string },
  ): Promise<OrderDetail> {
    try {
      return await this.detailsService.create(dto);
    } catch (error: unknown) {
      if (error instanceof Error)
        throw new InternalServerErrorException(error.message);
      throw new InternalServerErrorException(
        'Error inesperado al crear detalle',
      );
    }
  }

  @Get()
  @ApiOperation({
    summary: 'Lista todos los detalles de todas las órdenes',
  })
  async findAll(): Promise<OrderDetail[]> {
    try {
      return await this.detailsService.findAll();
    } catch (error: unknown) {
      if (error instanceof Error)
        throw new InternalServerErrorException(error.message);
      throw new InternalServerErrorException(
        'Error inesperado al listar detalles',
      );
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtiene un detalle específico por su ID' })
  async findOne(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<OrderDetail> {
    try {
      return await this.detailsService.findOne(id);
    } catch (error: unknown) {
      if (error instanceof Error)
        throw new InternalServerErrorException(error.message);
      throw new InternalServerErrorException(
        'Error inesperado al obtener detalle',
      );
    }
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualiza un detalle existente' })
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateOrderDetailDto,
  ): Promise<OrderDetail> {
    try {
      const updated = await this.detailsService.update(id, dto);
      if (!updated) throw new NotFoundException('Detalle no encontrado');
      return updated;
    } catch (error: unknown) {
      if (error instanceof Error)
        throw new InternalServerErrorException(error.message);
      throw new InternalServerErrorException(
        'Error inesperado al actualizar detalle',
      );
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Elimina un detalle por su ID' })
  async remove(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<{ message: string }> {
    try {
      return await this.detailsService.remove(id);
    } catch (error: unknown) {
      if (error instanceof Error)
        throw new InternalServerErrorException(error.message);
      throw new InternalServerErrorException(
        'Error inesperado al eliminar detalle',
      );
    }
  }
}
