import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ProductDiscountRate_pkey", ["id"], { unique: true })
@Entity("ProductDiscountRate", { schema: "public" })
export class ProductDiscountRate {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "ProductID", nullable: true })
  productId: string | null;

  @Column("integer", { name: "DiscountType", nullable: true })
  discountType: number | null;

  @Column("numeric", {
    name: "DiscRate",
    nullable: true,
    precision: 16,
    scale: 2,
  })
  discRate: string | null;

  @Column("boolean", { name: "isActive", nullable: true })
  isActive: boolean | null;
}
