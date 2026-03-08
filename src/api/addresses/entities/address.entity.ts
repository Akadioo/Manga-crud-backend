import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  JoinColumn,
  PrimaryColumn,
} from 'typeorm';
import { Order } from 'src/api/orders/entities/order.entity';
import { User } from 'src/api/user/entities/user.entity';

@Entity({ name: 'addresses' })
export class Address {
  @ApiProperty()
  @PrimaryColumn('uuid')
  id: string;

  @ApiProperty({ description: 'País' })
  @Column({
    name: 'country',
    type: 'varchar',
    nullable: false,
    default: 'Chile',
  })
  country: string;

  @ApiProperty({ description: 'Región' })
  @Column({ name: 'region', type: 'varchar', nullable: false })
  region: string;

  @ApiProperty({ description: 'Provincia' })
  @Column({ name: 'province', type: 'varchar', nullable: false })
  province: string;

  @ApiProperty({ description: 'Comuna o distrito' })
  @Column({ name: 'district', type: 'varchar', nullable: false })
  district: string;

  @ApiProperty({ description: 'Calle' })
  @Column({ name: 'street', type: 'varchar', nullable: false })
  street: string;

  @ApiProperty({ description: 'Número de casa o departamento' })
  @Column({ name: 'number', type: 'varchar', length: 10, nullable: false })
  number: string;

  @ApiProperty({
    description: 'Información adicional (bloque, referencia, etc.)',
  })
  @Column({
    name: 'aditional_information',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  aditional_information?: string;

  @ManyToOne(() => User, (user) => user.addresses, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => Order, (order) => order.address, {
    cascade: ['remove'],
    onDelete: 'CASCADE',
  })
  orders: Order[];
}
