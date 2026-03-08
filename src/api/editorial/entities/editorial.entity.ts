import { ApiProperty } from '@nestjs/swagger';
import { Manga } from 'src/api/manga/entities/manga.entity';
import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';

@Entity({ name: 'editorial' })
export class Editorial {
  @ApiProperty({ description: 'ID único de la editorial' })
  @PrimaryColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Nombre de la editorial' })
  @Column({ type: 'varchar', unique: true })
  name: string;

  @ApiProperty({ description: 'Website de la editorial', required: false })
  @Column({ type: 'varchar', unique: true, nullable: true })
  website?: string;

  @ApiProperty({ description: 'País de origen', required: false })
  @Column({ type: 'varchar', nullable: true })
  country?: string;

  @ApiProperty({ description: 'Teléfono de contacto', required: false })
  @Column({ type: 'varchar', nullable: true })
  phone?: string;

  @ApiProperty({ description: 'Email de contacto', required: false })
  @Column({ type: 'varchar', nullable: true })
  contact_email?: string;

  @OneToMany(() => Manga, (manga) => manga.editorial)
  mangas: Manga[];
}
