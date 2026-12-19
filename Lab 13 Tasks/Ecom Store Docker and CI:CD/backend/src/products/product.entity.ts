import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { numericTransformer } from '../common/transformers/numeric.transformer';
import { Review } from '../reviews/review.entity';

@Entity({ name: 'products' })
@Index('IDX_products_category', ['category'])
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 120 })
  name!: string;

  @Column({ length: 40 })
  category!: string;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    transformer: numericTransformer,
  })
  price!: number;

  @Column({
    type: 'numeric',
    precision: 2,
    scale: 1,
    default: 0,
    transformer: numericTransformer,
  })
  rating!: number;

  @Column({ name: 'reviews_count', type: 'int', default: 0 })
  reviewsCount!: number;

  @Column({ length: 16 })
  emoji!: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  badge!: string | null;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'int', default: 0 })
  stock!: number;

  @OneToMany(() => Review, (review) => review.product)
  reviews!: Review[];
}
