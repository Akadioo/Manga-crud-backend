import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  InternalServerErrorException,
  ParseUUIDPipe,
  Query,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
  ApiResponse,
  ApiOperation,
} from '@nestjs/swagger';

import { TomeService } from './tome.service';
import { CreateTomeDto } from './dto/create-tome.dto';
import { UpdateTomeDto } from './dto/update-tome.dto';
import { ReadTomeDto } from './dto/read-tome.dto';
import { AppTokenGuard } from 'src/security/app-token.guard';
import { Tome } from './entities/tome.entity';
import { PaginatedResponse } from '../utils/paginated.response.dto';

@ApiBearerAuth('app-token')
@UseGuards(AppTokenGuard)
@ApiTags('Tomes')
@Controller('tomes')
export class TomeController {
  constructor(private readonly tomeService: TomeService) {}


  @Post()
  async create(@Body() createTomeDto: CreateTomeDto): Promise<Tome> {
    try {
      return await this.tomeService.create(createTomeDto);
    } catch (error: unknown) {
      throw new InternalServerErrorException(
        error instanceof Error
          ? error.message
          : 'Error inesperado al crear el tomo',
      );
    }
  }

  @Get(':id')
  async findTomeById(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<Tome> {
    try {
      return await this.tomeService.findById(id);
    } catch (error: unknown) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        error instanceof Error
          ? error.message
          : 'Error inesperado al buscar el tomo',
      );
    }
  }

  @Get()
  async findTomesByParams(
    @Query() readTomeDto: ReadTomeDto,
  ): Promise<PaginatedResponse<Tome>> {
    try {
      return await this.tomeService.findByParams(readTomeDto);
    } catch (error: unknown) {
      throw new InternalServerErrorException(
        error instanceof Error
          ? error.message
          : 'Error inesperado al listar tomos',
      );
    }
  }

  @Patch(':id')
  async updateTomeById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateTomeDto: UpdateTomeDto,
  ): Promise<Tome> {
    try {
      return await this.tomeService.updateTomeById(id, updateTomeDto);
    } catch (error: unknown) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        error instanceof Error
          ? error.message
          : 'Error inesperado al actualizar el tomo',
      );
    }
  }

  @Delete(':id')
  async deleteTomeById(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<{ message: string }> {
    try {
      return await this.tomeService.removeTomeById(id);
    } catch (error: unknown) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        error instanceof Error
          ? error.message
          : 'Error inesperado al eliminar el tomo',
      );
    }
  }
}
