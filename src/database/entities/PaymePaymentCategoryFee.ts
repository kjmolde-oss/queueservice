import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PaymePaymentCategoryFee_pkey", ["id"], { unique: true })
@Entity("PaymePaymentCategoryFee", { schema: "public" })
export class PaymePaymentCategoryFee {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PaymePaymentCateryID", nullable: true })
  paymePaymentCateryId: string | null;

  @Column("integer", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;

  @Column("integer", { name: "Floor", nullable: true })
  floor: number | null;

  @Column("integer", { name: "Ceiling", nullable: true })
  ceiling: number | null;
}
