import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Ledger_pkey", ["id"], { unique: true })
@Entity("Ledger", { schema: "public" })
export class Ledger {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "TransactionID", nullable: true })
  transactionId: string | null;

  @Column("integer", { name: "ItemNumber", nullable: true })
  itemNumber: number | null;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: string | null;

  @Column("bigint", { name: "TransactionTypeID", nullable: true })
  transactionTypeId: string | null;

  @Column("integer", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("integer", { name: "RunningBalance", nullable: true })
  runningBalance: number | null;

  @Column("integer", { name: "EntryType", nullable: true })
  entryType: number | null;
}
