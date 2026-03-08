import { PartialType } from '@nestjs/mapped-types';
import { ApiPropertyOptional } from '@nestjs/swagger';

import { IsOptional, IsString, IsNotEmpty, IsArray } from 'class-validator';
import { CreateMangaDto } from './create-manga.dto';

export class ReadMangaDto extends PartialType(CreateMangaDto) {
  @ApiPropertyOptional({ description: 'Nombre del manga' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El Nombre no puede estar vacío' })
  name?: string;

  @ApiPropertyOptional({ description: 'Nombre del autor' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El Nombre no puede estar vacío' })
  author?: string;

  @ApiPropertyOptional({
    example: ['fantasía', 'acción', 'comedia'],
    description: 'Lista de géneros',
    isArray: true,
  })
  @IsArray()
  @IsNotEmpty()
  @IsString({ each: true })
  genre: string[];

  @ApiPropertyOptional({ description: 'ISSN' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El ISSN no puede estar vacío' })
  issn?: string;

  @ApiPropertyOptional({
    description:
      'Límite de resultados por página, si es 0 trae todos los resultados',
  })
  @IsOptional()
  limit?: number;

  @ApiPropertyOptional({
    description: 'Desplazamiento de resultados, si limit es 0, no se aplica',
  })
  @IsOptional()
  offset?: number;

  @ApiPropertyOptional({ description: 'Campos a seleccionar' })
  @IsOptional()
  selectFields?: string;

  @ApiPropertyOptional({ description: 'IDs de usuarios separados por comas' })
  @IsOptional()
  idsSeparatedByComma?: string;
}
