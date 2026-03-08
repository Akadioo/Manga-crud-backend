import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsArray,
} from 'class-validator';

export class CreateMangaDto {
  @ApiProperty({
    type: 'string',
    description: 'Nombre del manga',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    type: 'string',
    description: 'Nombre del autor',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  author: string;

  @ApiProperty({
    example: ['fantasía', 'acción', 'comedia'],
    description: 'Lista de géneros',
    isArray: true,
  })
  @IsArray()
  @IsNotEmpty()
  @IsString({ each: true })
  genre: string[];

  @ApiProperty({
    type: 'string',
    description: 'imagen del manga',
    required: true,
  })
  @IsOptional()
  image_url?: string;

  @ApiProperty({
    type: 'string',
    description: 'ingrese issn',
    required: true,
  })
  @IsString()
  @IsOptional()
  issn?: string;

  @ApiProperty({
    description: 'ID de la editorial asociada',
    example: 'd8fcb6ee-3799-4d5a-badb-0a5c84b34109',
  })
  @IsNotEmpty()
  @IsUUID()
  editorialId: string;
}
