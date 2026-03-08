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
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppTokenGuard } from 'src/security/app-token.guard';
import { InventoryService } from './inventory.service';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { Inventory } from './entities/inventory.entity';
import { ReadInventoryDto } from './dto/read-inventory.dto';

@ApiBearerAuth('app-token')
@UseGuards(AppTokenGuard)
@ApiTags('Inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}


  @Post()
  @ApiOperation({ summary: 'Crear inventario para un tomo específico' })
  async create(@Body() dto: CreateInventoryDto): Promise<Inventory> {
    try {
      return await this.inventoryService.create(dto);
    } catch (error) {
      throw new InternalServerErrorException(
        error.message || 'Error creando inventario',
      );
    }
  }
  @Get()
  @ApiOperation({ summary: 'Listar inventarios con filtros y paginación' })
  async findByParams(@Query() query: ReadInventoryDto) {
    return this.inventoryService.findByParams(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener inventario por su ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.findOne(id);
  }

  @Get('tome/:tomeId')
  @ApiOperation({ summary: 'Obtener inventario asociado a un tomo específico' })
  async findByTomeId(@Param('tomeId', ParseUUIDPipe) tomeId: string) {
    return this.inventoryService.findByTomeId(tomeId);
  }

  @Patch('tome/:tomeId')
  @ApiOperation({ summary: 'Ajustar stock manualmente (modo SET)' })
  async updateStock(
    @Param('tomeId', ParseUUIDPipe) tomeId: string,
    @Body() dto: UpdateInventoryDto,
  ) {
    return this.inventoryService.updateStock(tomeId, dto);
  }

  @Patch('tome/:tomeId/decrease/:quantity')
  @ApiOperation({ summary: 'Disminuir stock de un tomo (venta o salida)' })
  async decreaseStock(
    @Param('tomeId', ParseUUIDPipe) tomeId: string,
    @Param('quantity') quantity: number,
  ) {
    await this.inventoryService.decreaseStock(tomeId, Number(quantity));
    return {
      message: `Stock disminuido en ${quantity} unidades (tomo ${tomeId})`,
    };
  }

  @Patch('tome/:tomeId/increase/:quantity')
  @ApiOperation({
    summary: 'Aumentar stock de un tomo (reposiciones o anulaciones)',
  })
  async increaseStock(
    @Param('tomeId', ParseUUIDPipe) tomeId: string,
    @Param('quantity') quantity: number,
  ) {
    await this.inventoryService.increaseStock(tomeId, Number(quantity));
    return {
      message: `Stock incrementado en ${quantity} unidades (tomo ${tomeId})`,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar inventario por su ID' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.remove(id);
  }

  @Delete('tome/:tomeId')
  @ApiOperation({
    summary: 'Eliminar inventario asociado a un tomo específico',
  })
  async removeByTomeId(@Param('tomeId', ParseUUIDPipe) tomeId: string) {
    await this.inventoryService.removeByTomeId(tomeId);
    return { message: `Inventario del tomo ${tomeId} eliminado correctamente` };
  }
}
