import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantTransactionPermission_pkey", ["id"], { unique: true })
@Entity("MerchantTransactionPermission", { schema: "public" })
export class MerchantTransactionPermission {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: string | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;
}
