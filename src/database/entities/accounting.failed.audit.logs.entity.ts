import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from "typeorm";

@Index("PK_AccountingFailedAuditLogs", ["id"], { unique: true })
@Entity("AccountingFailedAuditLogs", { schema: "dbo" })
export class AccountingFailedAuditLogs {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: number | null;

  @Column("bigint", { name: "TransactionID", nullable: true })
  transactionId: number | null;

  @Column("int", { name: "TotalAmount", nullable: true })
  totalAmount: number | null;

  @Column("int", { name: "LedgerTotal", nullable: true })
  ledgerTotal: number | null;

  @Column("varchar", {
    name: "FailPass",
    nullable: true,
    length: 4,
  })
  failPass: string | null;

  @Column("varchar", {
    name: "Notes",
    nullable: true,
    length: 255,
  })
  notes: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;
}
