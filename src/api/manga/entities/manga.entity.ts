import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { Editorial } from 'src/api/editorial/entities/editorial.entity';
import { Tome } from 'src/api/tome/entities/tome.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';

@Entity({ name: 'book_serie' })
export class Manga {
  @ApiProperty()
  @PrimaryColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Nombre del manga' })
  @Column({ type: 'varchar', unique: true })
  name: string;

  @ApiProperty({ description: 'nombre del autor' })
  @Column({ type: 'varchar', unique: false })
  author: string;

  @ApiProperty({ description: 'tipo de genero, pueden ser varios' })
  @Column('text', { array: true })
  genre: string[];

  @ApiProperty({ description: 'image_url' })
  @Column({ type: 'varchar', unique: false })
  @IsOptional()
  image_url?: string;

  @ApiProperty({ description: 'issn' })
  @Column({ type: 'varchar', unique: false })
  @IsOptional()
  issn?: string;

  @ManyToOne(() => Editorial, (editorial) => editorial.mangas, {
    cascade: false,
    onDelete: 'SET NULL',
    nullable: false,
  })
  @JoinColumn({ name: 'editorial_id' })
  editorial: Editorial;

  @OneToMany(() => Tome, (tome) => tome.manga)
  tomes: Tome[];
}
