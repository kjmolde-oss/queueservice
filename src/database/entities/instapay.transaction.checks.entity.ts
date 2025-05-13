import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from "typeorm";

@Index("PK_InstapayTransactionChecks", ["id"], { unique: true })
@Entity("InstapayTransactionChecks", { schema: "dbo" })
export class InstapayTransactionChecks {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "TotalTransactionAmount", nullable: true })
  totalTransactionAmount: number | null;

  @Column("bigint", { name: "TotalTransactionFee", nullable: true })
  totalTransactionFee: number | null;

  @Column("bigint", { name: "TotalDeletedTransactionAmount", nullable: true })
  totalDeletedTransactionAmount: number | null;

  @Column("bigint", { name: "TotalDeletedTransactionFee", nullable: true })
  totalDeletedTransactionFee: number | null;

  @Column("bigint", { name: "TotalCreditAmount", nullable: true })
  totalCreditAmount: number | null;

  @Column("bigint", { name: "TotalDebitAmount", nullable: true })
  totalDebitAmount: number | null;

  @Column("bigint", { name: "TotalLedgerAmount", nullable: true })
  totalLedgerAmount: number | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("date", { name: "RunDate", nullable: true })
  runDate: Date | null;
  
}
