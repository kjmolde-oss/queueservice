import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymentCategory } from "./payment.category.entity";

@Index("PK_PaymentMethodCategoryFee", ["paymentMethodCategoryFeeId"], {
  unique: true,
})
@Entity("PaymentMethodCategoryFee", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PaymentMethodCategoryFee {
  @PrimaryGeneratedColumn({ type: "int", name: "PaymentMethodCategoryFeeID" })
  paymentMethodCategoryFeeId: number;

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
    () => PaymentCategory,
    (paymentCategory) => paymentCategory.paymentMethodCategoryFees
  )
  @JoinColumn([
    { name: "PaymentCategoryID", referencedColumnName: "paymentCategoryId" },
  ])
  paymentCategory: PaymentCategory;
}
