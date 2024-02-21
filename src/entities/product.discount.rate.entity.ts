import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("IX_ProductDiscountRate_ProductID", ["productId"], {})
@Entity("ProductDiscountRate", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ProductDiscountRate {
  @PrimaryGeneratedColumn({ type: "int", name: "ProductDiscountRateID" })
  productDiscountRateId: number;

  @Column("int", { name: "ProductID", nullable: true })
  productId: number | null;

  @Column("int", { name: "DiscountType", nullable: true })
  discountType: number | null;

  @Column("decimal", {
    name: "DiscRate",
    nullable: true,
    precision: 16,
    scale: 4,
  })
  discRate: number | null;

  @Column("int", { name: "isActive", nullable: true })
  isActive: number | null;
}
