import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymePaymentCategory } from "./payme.payment.category.entity";

@Index("PK_PaymePaymentCategoryFee", ["id"], { unique: true })
@Entity("PaymePaymentCategoryFee", { schema: "dbo" })
export class PaymePaymentCategoryFee {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;

  @Column("int", { name: "Floor", nullable: true })
  floor: number | null;

  @Column("int", { name: "Ceiling", nullable: true })
  ceiling: number | null;

  @ManyToOne(
    () => PaymePaymentCategory,
    (paymePaymentCategory) => paymePaymentCategory.paymePaymentCategoryFees
  )
  @JoinColumn([{ name: "PaymePaymentCategoryID", referencedColumnName: "id" }])
  paymePaymentCategory: PaymePaymentCategory;

  @Column("bigint", { name: "PaymePaymentCategoryID", nullable: true })
  paymePaymentCategoryId: number | null;
}
