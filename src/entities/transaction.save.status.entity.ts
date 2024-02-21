import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("TransactionSaveStatus", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TransactionSaveStatus {
  @PrimaryGeneratedColumn({ type: "int", name: "TransactionSaveStatusID" })
  transactionSaveStatusId: number;

  @Column("int", { name: "TransactionSaveID", nullable: true })
  transactionSaveId: number | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;
}
