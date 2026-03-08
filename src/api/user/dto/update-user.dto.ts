import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiPropertyOptional({ description: 'email del usuario' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El correo no puede estar vacío' })
  email?: string;

  @ApiPropertyOptional({ description: 'telefono del usuario' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El teléfono no puede estar vacío' })
  phone?: string;

  @ApiPropertyOptional({ description: 'Contraseña del usuario ' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'La contraseña no puede estar vacía' })
  passwordHash?: string;

  @ApiPropertyOptional({
    description: 'Token de verificación (puede ser null para limpiar)',
  })
  @IsOptional()
  @IsUUID('4')
  verificationToken?: string;

  @ApiPropertyOptional({ description: '¿Usuario verificado?' })
  @IsOptional()
  @IsBoolean()
  verified?: boolean;

  @ApiPropertyOptional({ description: 'Token de sesión/app del usuario' })
  @IsOptional()
  @IsString()
  userAuthToken?: string;
}
