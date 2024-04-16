import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantMDR_pkey", ["id"], { unique: true })
@Entity("MerchantMDR", { schema: "public" })
export class MerchantMdr {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: string | null;

  @Column("integer", { name: "MDRShouldered", nullable: true })
  mdrShouldered: number | null;

  @Column("integer", { name: "MDRType", nullable: true })
  mdrType: number | null;
}
