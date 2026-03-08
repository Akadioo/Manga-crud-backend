import { PartialType } from '@nestjs/mapped-types';
import { CreateMangaDto } from './create-manga.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateMangaDto extends PartialType(CreateMangaDto) {
  @ApiPropertyOptional({ description: 'nombre del manga' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El nombre no puede estar vacío' })
  name?: string;

  @ApiPropertyOptional({ description: 'nombre del autor' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El nombre no puede estar vacío' })
  author?: string;

  @ApiPropertyOptional({ description: 'tipo de genero, pueden ser varios' })
  @IsOptional()
  @IsString({ each: true })
  @IsNotEmpty({ message: 'El género no puede estar vacío' })
  genre?: string[];
}
