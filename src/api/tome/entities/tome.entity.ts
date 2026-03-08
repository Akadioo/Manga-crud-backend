import { Inventory } from 'src/api/inventory/entities/inventory.entity';
import { Manga } from 'src/api/manga/entities/manga.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryColumn,
} from 'typeorm';

@Entity({ name: 'tome' })
export class Tome {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ type: 'int', nullable: false })
  volumen: number;

  @Column({ type: 'varchar', nullable: false, unique: true })
  isbn: string;

  @Column({ type: 'varchar', nullable: false })
  type: string;

  @Column({ type: 'varchar', nullable: true, unique: true })
  ean: string;

  @Column({ type: 'float', nullable: false })
  price: number;

  @Column({ type: 'int', nullable: false, default: 0 })
  stock: number;

  @Column({ type: 'varchar', nullable: true })
  image_tomo_url: string;

  @ManyToOne(() => Manga, (manga) => manga.tomes, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'book_series_id' })
  manga: Manga;

  @OneToOne(() => Inventory, (inventory) => inventory.tome, {
    cascade: true,
  })
  inventory: Inventory;
}
