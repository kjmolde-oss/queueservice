import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionCodeDetail_pkey", ["id"], { unique: true })
@Entity("TransactionCodeDetail", { schema: "public" })
export class TransactionCodeDetail {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: string | null;

  @Column("bigint", { name: "TransactionTypeID", nullable: true })
  transactionTypeId: string | null;
}
