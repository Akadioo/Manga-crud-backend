import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, UpdateResult } from 'typeorm';
import { User } from './entities/user.entity';
import { randomBytes, randomUUID } from 'crypto';
import { handleError } from './utils/user.utils';
import { ReadUserDto } from './dto/read-user.dto';
import { PaginatedResponse } from '../utils/paginated.response.dto';
import { ConsultingOptionsDto } from '../utils/consulting-options.dto';
import { LoginUserDto } from './dto/login-user.dto';
import * as bcrypt from 'bcrypt';
import { ResendService } from 'src/mail/mail.service';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private readonly resendService: ResendService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { name, email, phone, passwordHash, surname } = createUserDto;
    try {
      this.logger.log(`Creating user with email: ${email}`);
      const newUser = this.usersRepository.create({
        id: randomUUID(),
        name,
        surname,
        email,
        phone,
        passwordHash,
        userAuthToken: randomUUID(),
        verificationToken: randomUUID(),
      });

      return await this.usersRepository.save(newUser);
    } catch (e: any) {
      if (e.code === '23505') {
        this.logger.error(
          `User with email ${email} or phone ${phone} already exists.`,
        );
        throw new Error('User with this email or phone already exists.');
      }
      handleError(e, this.logger, 'Error al crear el usuario');
    }
  }

  async findByParams(
    readUserDto: ReadUserDto,
  ): Promise<PaginatedResponse<User>> {
    const {
      limit = 10,
      offset = 0,
      email,
      phone,
      verified,
      userAuthToken,
      verificationToken,
      type,
      idsSeparatedByComma,
      selectFields,
      name,
      surname,
    } = readUserDto;

    try {
      const usersQuery = this.usersRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.orders', 'orders')
        .leftJoinAndSelect('user.addresses', 'addresses');

      if (name)
        usersQuery.andWhere('user.name ILIKE :name', { name: `%${name}%` });
      if (surname)
        usersQuery.andWhere('user.surname ILIKE :surname', {
          surname: `%${surname}%`,
        });
      if (email) usersQuery.andWhere('user.email = :email', { email });
      if (verified !== undefined)
        usersQuery.andWhere('user.verified = :verified', { verified });
      if (phone) usersQuery.andWhere('user.phone = :phone', { phone });
      if (userAuthToken)
        usersQuery.andWhere('user.userAuthToken = :userAuthToken', {
          userAuthToken,
        });
      if (verificationToken)
        usersQuery.andWhere('user.verificationToken = :verificationToken', {
          verificationToken,
        });
      if (type) usersQuery.andWhere('user.type = :type', { type });
      if (idsSeparatedByComma) {
        const ids = idsSeparatedByComma.split(',').map((id) => id.trim());
        usersQuery.andWhere('user.id IN (:...ids)', { ids });
      }

      if (selectFields) {
        const fields = selectFields.split(',').map((f) => f.trim());
        usersQuery.select(fields.map((f) => `user.${f}`));
      }

      usersQuery.skip(offset);
      if (limit > 0) usersQuery.take(limit);

      const [users, total] = await usersQuery.getManyAndCount();

      return {
        data: users,
        total,
        limit,
        offset,
        nextPage:
          total > offset + limit && total !== users.length
            ? offset + limit
            : null,
      };
    } catch (e) {
      handleError(e, this.logger, 'Error al leer los usuarios');
    }
  }

  async findUserById(
    id: string,
    options?: ConsultingOptionsDto,
  ): Promise<User> {
    try {
      this.logger.log(`Buscando usuario con ID: ${id}`);

      const query = this.usersRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.orders', 'orders')
        .leftJoinAndSelect('orders.details', 'details')
        .leftJoinAndSelect('user.addresses', 'addresses')
        .where('user.id = :id', { id });

      if (options?.selectFields) {
        const fields = options.selectFields
          .split(',')
          .map((field) => field.trim())
          .filter((f) => f.length > 0);
        query.select(fields.map((field) => `user.${field}`));
      }

      const user = await query.getOne();

      if (!user) {
        this.logger.warn(`⚠️ Usuario con ID ${id} no encontrado`);
        throw new NotFoundException('Usuario no encontrado');
      }

      return user;
    } catch (e) {
      handleError(e, this.logger, 'Usuario no encontrado');
    }
  }

  async updateUserById(id: string, dto: UpdateUserDto): Promise<User | null> {
    try {
      this.logger.log(`Actualizando usuario con ID: ${id}`);
      const result: UpdateResult = await this.usersRepository.update(id, dto);

      if (result.affected && result.affected > 0) {
        const updatedUser = await this.usersRepository.findOne({
          where: { id },
        });
        return updatedUser;
      } else {
        return null;
      }
    } catch (e) {
      handleError(
        e,
        this.logger,
        'Usuario no encontrado',
        'Error actualizando usuario',
      );
    }
  }

  async removeUser(id: string): Promise<{ message: string }> {
    try {
      this.logger.log(`Eliminando usuario con ID: ${id}`);

      const user = await this.findUserById(id);

      await this.usersRepository.remove(user);

      return { message: `Usuario ${user.name} eliminado correctamente` };
    } catch (e) {
      handleError(
        e,
        this.logger,
        'Usuario no encontrado',
        'Error al eliminar usuario',
      );
    }
  }

  async login(dto: LoginUserDto): Promise<{ token: string; user: User }> {
    try {
      const { email, password } = dto;
      this.logger.log(`Intentando login para: ${email}`);

      const user = await this.usersRepository.findOne({ where: { email } });

      if (!user) {
        this.logger.warn(`Usuario no encontrado: ${email}`);
        throw new UnauthorizedException('Usuario no encontrado');
      }

      const validPassword = await bcrypt.compare(password, user.passwordHash);
      if (!validPassword) {
        this.logger.warn(`Contraseña incorrecta para: ${email}`);
        throw new UnauthorizedException('Contraseña incorrecta');
      }

      if (!user.userAuthToken) {
        user.userAuthToken = crypto.randomUUID();
        await this.usersRepository.save(user);
      }

      this.logger.log(`Login exitoso para: ${email}`);

      return {
        token: user.userAuthToken,
        user,
      };
    } catch (e) {
      handleError(e, this.logger, 'Error al iniciar sesión');
    }
  }
  async findByAuthToken(
    userAuthToken: string,
    fields: string[],
  ): Promise<Partial<User> | null> {
    try {
      this.logger.log(`Buscando usuario por token: ${userAuthToken}`);

      const q = this.usersRepository
        .createQueryBuilder('user')
        .where('user.userAuthToken = :userAuthToken', { userAuthToken });

      if (fields?.length) {
        q.select(fields.map((f) => `user.${f}`));
      }

      const user = await q.getOne();
      return user ? user : null;
    } catch (e) {
      this.logger.error(`Error al buscar usuario por token: ${userAuthToken}`);
      throw new InternalServerErrorException('Error al consultar usuario');
    }
  }

  async recovery(email: string) {
    const user = await this.usersRepository.findOne({ where: { email } });
    if (!user) {
      return {
        message: 'Si el correo existe, se enviará una nueva contraseña.',
      };
    }

    const tempPassword = randomBytes(4).toString('hex');
    user.passwordHash = await bcrypt.hash(tempPassword, 10);
    await this.usersRepository.save(user);

    await this.resendService.sendRecoveryEmail(email, tempPassword);

    return { message: 'Correo de recuperación enviado.' };
  }
}
