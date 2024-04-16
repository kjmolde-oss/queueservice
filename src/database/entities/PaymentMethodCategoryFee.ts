import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PaymentMethodCategoryFee_pkey", ["id"], { unique: true })
@Entity("PaymentMethodCategoryFee", { schema: "public" })
export class PaymentMethodCategoryFee {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PaymentCategoryID", nullable: true })
  paymentCategoryId: string | null;

  @Column("integer", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;

  @Column("integer", { name: "Floor", nullable: true })
  floor: number | null;

  @Column("integer", { name: "Ceiling", nullable: true })
  ceiling: number | null;
}
