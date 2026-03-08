import { ApiProperty } from '@nestjs/swagger';
import { Entity, Column, PrimaryColumn, OneToOne, JoinColumn } from 'typeorm';
import { Tome } from 'src/api/tome/entities/tome.entity';

@Entity({ name: 'inventory' })
export class Inventory {
  @ApiProperty()
  @PrimaryColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Stock físico disponible del tomo' })
  @Column({ name: 'quantity_on_hand', type: 'int', default: 0 })
  quantityOnHand: number;

  @OneToOne(() => Tome, (tome) => tome.inventory, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tome_id' })
  tome: Tome;
}
