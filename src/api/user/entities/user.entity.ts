import { ApiProperty } from '@nestjs/swagger';
import { Address } from 'src/api/addresses/entities/address.entity';
import { Order } from 'src/api/orders/entities/order.entity';

import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';

@Entity({ name: 'user' })
export class User {
  @ApiProperty()
  @PrimaryColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Nombre del usuario' })
  @Column({ type: 'varchar' })
  name: string;

  @ApiProperty({ description: 'Apellido del usuario' })
  @Column({ type: 'varchar' })
  surname: string;

  @ApiProperty({ description: 'Número de teléfono del usuario' })
  @Column({ type: 'varchar', unique: true })
  phone: string;

  @ApiProperty({ description: 'Correo electrónico del usuario' })
  @Column({ type: 'varchar', unique: true })
  email: string;

  @ApiProperty({ description: 'Contraseña del usuario' })
  @Column({ type: 'varchar' })
  passwordHash: string;

  @ApiProperty({ description: 'Indica si el correo fue verificado' })
  @Column({ type: 'boolean', default: false })
  verified: boolean;

  @ApiProperty({ description: 'Rol del usuario' })
  @Column({ type: 'varchar', default: 'USER' })
  type: string;

  @ApiProperty({ description: 'Token de verificación' })
  @Column({ name: 'verification_token', type: 'text', nullable: true })
  verificationToken?: string;

  @ApiProperty({ description: 'Token de autenticación' })
  @Column({
    name: 'user_auth_token',
    type: 'varchar',
    nullable: true,
    unique: true,
  })
  userAuthToken?: string;

  @OneToMany(() => Address, (address) => address.user, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  addresses: Address[];

  @OneToMany(() => Order, (order) => order.user, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  orders: Order[];
}
