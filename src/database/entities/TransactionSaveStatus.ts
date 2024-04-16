import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionSaveStatus_pkey", ["id"], { unique: true })
@Entity("TransactionSaveStatus", { schema: "public" })
export class TransactionSaveStatus {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "TransactionSaveID", nullable: true })
  transactionSaveId: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;
}
