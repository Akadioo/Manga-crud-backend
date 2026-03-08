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
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AppTokenGuard } from 'src/security/app-token.guard';
import { PaginatedResponse } from '../utils/paginated.response.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { ReadUserDto } from './dto/read-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { UserService } from './user.service';
import type { ConsultingOptionsDto } from '../utils/consulting-options.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { randomUUID } from 'crypto';

@ApiBearerAuth('app-token')
@UseGuards(AppTokenGuard)
@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(private readonly usersService: UserService) {}

  @Get('fields')
  async getUserByAuthToken(
    @Query('userAuthToken') userAuthToken: string,
    @Query('fields') fields?: string,
  ): Promise<Partial<User>> {
    if (!userAuthToken) {
      throw new InternalServerErrorException(
        'Falta el parámetro userAuthToken',
      );
    }

    try {
      const fieldList = fields
        ? fields.split(',').map((f) => f.trim())
        : ['id', 'email', 'name', 'surname', 'type'];

      const user = await this.usersService.findByAuthToken(
        userAuthToken,
        fieldList,
      );

      if (!user) {
        throw new NotFoundException('Usuario no encontrado');
      }

      return user;
    } catch (e) {
      throw new InternalServerErrorException('Error al obtener usuario');
    }
  }

  @Post()
  async create(@Body() createUserDto: CreateUserDto): Promise<User> {
    try {
      return await this.usersService.create(createUserDto);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }

  @Get()
  async findByParams(
    @Query() readProfilesDto: ReadUserDto,
  ): Promise<PaginatedResponse<User>> {
    try {
      return await this.usersService.findByParams(readProfilesDto);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }

  @Get(':id')
  @ApiQuery({ name: 'selectFields', required: false })
  async findUserById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query() options?: ConsultingOptionsDto,
  ): Promise<User> {
    try {
      return await this.usersService.findUserById(id, options);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }

  @Patch(':id')
  async updateUserById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateUserDto,
  ): Promise<User> {
    try {
      const updatedUser = await this.usersService.updateUserById(id, dto);
      if (!updatedUser) {
        throw new NotFoundException('User not found');
      }
      return updatedUser;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }

  @Delete(':id')
  async deleteUserById(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<{ message: string }> {
    try {
      return await this.usersService.removeUser(id);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException('Error inesperado');
    }
  }

  @Post('login')
  async login(@Body() dto: LoginUserDto) {
    return this.usersService.login(dto);
  }
  @Post('recovery')
  async recovery(@Body('email') email: string) {
    return this.usersService.recovery(email);
  }
}
