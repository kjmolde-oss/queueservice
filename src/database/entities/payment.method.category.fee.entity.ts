import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymentCategory } from "./payment.category.entity";

@Index("PK_PaymentMethodCategoryFee", ["id"], { unique: true })
@Entity("PaymentMethodCategoryFee", { schema: "dbo" })
export class PaymentMethodCategoryFee {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;

  @Column("int", { name: "Floor", nullable: true })
  floor: number | null;

  @Column("int", { name: "Ceiling", nullable: true })
  ceiling: number | null;

  @ManyToOne(
    () => PaymentCategory,
    (paymentCategory) => paymentCategory.paymentMethodCategoryFees
  )
  @JoinColumn([{ name: "PaymentCategoryID", referencedColumnName: "id" }])
  paymentCategory: PaymentCategory;

  @Column("bigint", { name: "PaymentCategoryID", nullable: true })
  paymentCategoryId: number | null;
}
