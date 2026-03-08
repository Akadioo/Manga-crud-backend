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
  Logger,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AppTokenGuard } from 'src/security/app-token.guard';
import { PaginatedResponse } from '../utils/paginated.response.dto';
import { CreateEditorialDto } from './dto/create-editorial.dto';
import { ReadEditorialDto } from './dto/read-editorial.dto';
import { UpdateEditorialDto } from './dto/update-editorial.dto';
import { Editorial } from './entities/editorial.entity';
import { EditorialService } from './editorial.service';
import type { ConsultingOptionsDto } from '../utils/consulting-options.dto';

@ApiBearerAuth('app-token')
@UseGuards(AppTokenGuard)
@ApiTags('Editorial')
@Controller('editorials')
export class EditorialController {
  private readonly logger = new Logger(EditorialController.name);

  constructor(private readonly editorialService: EditorialService) {}

  @Post()
  async create(
    @Body() createEditorialDto: CreateEditorialDto,
  ): Promise<Editorial> {
    try {
      this.logger.log('POST /editorials');
      return await this.editorialService.create(createEditorialDto);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }

  @Get()
  async findByParams(
    @Query() readEditorialDto: ReadEditorialDto,
  ): Promise<PaginatedResponse<Editorial>> {
    try {
      this.logger.log('GET /editorials');
      return await this.editorialService.findByParams(readEditorialDto);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }

  @Get(':id')
  @ApiQuery({ name: 'selectFields', required: false })
  async findById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query() options?: ConsultingOptionsDto,
  ): Promise<Editorial> {
    try {
      this.logger.log(`GET /editorials/${id}`);
      return await this.editorialService.findEditorialById(id, options);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }

  @Patch(':id')
  async updateById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateEditorialDto,
  ): Promise<Editorial> {
    try {
      this.logger.log(`PATCH /editorials/${id}`);
      const updated = await this.editorialService.updateEditorialById(id, dto);
      if (!updated) {
        throw new NotFoundException('Editorial no encontrada');
      }
      return updated;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }

  @Delete(':id')
  async deleteById(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<{ message: string }> {
    try {
      this.logger.log(`DELETE /editorials/${id}`);
      return await this.editorialService.removeEditorial(id);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }
}
