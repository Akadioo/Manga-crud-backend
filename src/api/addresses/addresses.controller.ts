import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AppTokenGuard } from 'src/security/app-token.guard';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { ReadAddressDto } from './dto/read-address.dto';
import { Address } from './entities/address.entity';
import { PaginatedResponse } from '../utils/paginated.response.dto';
import { AddressService } from './addresses.service';

@ApiBearerAuth('app-token')
@UseGuards(AppTokenGuard)
@ApiTags('Addresses')
@Controller('addresses')
export class AddressController {
  constructor(private readonly addressService: AddressService) {}


  @Post()
  async create(@Body() dto: CreateAddressDto): Promise<Address> {
    try {
      return await this.addressService.create(dto);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }

  @Get()
  async findByParams(
    @Query() readAddressDto: ReadAddressDto,
  ): Promise<PaginatedResponse<Address>> {
    try {
      return await this.addressService.findByParams(readAddressDto);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }

  @Get(':id')
  async findById(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<Address> {
    try {
      return await this.addressService.findById(id);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new NotFoundException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }

  @Patch(':id')
  async updateById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateAddressDto,
  ): Promise<Address> {
    try {
      const updated = await this.addressService.updateById(id, dto);
      if (!updated) throw new NotFoundException('Dirección no encontrada');
      return updated;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }

  @Delete(':id')
  async delete(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<{ message: string }> {
    try {
      return await this.addressService.remove(id);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }
}
