import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonTransactionType_pkey", ["id"], { unique: true })
@Entity("PersonTransactionType", { schema: "public" })
export class PersonTransactionType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;
}
