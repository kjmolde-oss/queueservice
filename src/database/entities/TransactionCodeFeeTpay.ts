import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionCodeFeeTPAY_pkey", ["id"], { unique: true })
@Entity("TransactionCodeFeeTPAY", { schema: "public" })
export class TransactionCodeFeeTpay {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: string | null;

  @Column("integer", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;
}
