import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";
import { PaymePaymentCategory } from "./payme.payment.category.entity";

@Index("PK_PaymePaymentCategoryFee", ["paymePaymentCategoryFeeId"], {
  unique: true,
})
@Entity("PaymePaymentCategoryFee", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PaymePaymentCategoryFee {
  @Column("int", { primary: true, name: "PaymePaymentCategoryFeeID" })
  paymePaymentCategoryFeeId: number;

  @Column("decimal", {
    name: "FeeAmount",
    nullable: true,
    precision: 16,
    scale: 4,
  })
  feeAmount: number | null;

  @Column("decimal", { name: "Floor", nullable: true, precision: 16, scale: 4 })
  floor: number | null;

  @Column("decimal", {
    name: "Ceiling",
    nullable: true,
    precision: 16,
    scale: 4,
  })
  ceiling: number | null;

  @ManyToOne(
    () => PaymePaymentCategory,
    (paymePaymentCategory) => paymePaymentCategory.paymePaymentCategoryFees
  )
  @JoinColumn([
    {
      name: "PaymePaymentCategoryID",
      referencedColumnName: "paymePaymentCategoryId",
    },
  ])
  paymePaymentCategory: PaymePaymentCategory;
}
