import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionDetails } from "./transaction.details.entity";
import { Wallet } from "./wallet.entity";
import { TransactionType } from "./transaction.type.entity";

@Index("PK_Ledger", ["id"], { unique: true })
@Entity("Ledger", { schema: "dbo" })
export class Ledger {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("varchar", { name: "CreditDebit", length: 2, nullable: true })
  creditDebit: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @ManyToOne(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.ledgers
  )
  @JoinColumn([{ name: "TransactionID", referencedColumnName: "id" }])
  transaction: TransactionDetails;

  @Column("bigint", { name: "TransactionID", nullable: true })
  transactionId: number | null;

  @ManyToOne(() => Wallet, (wallet) => wallet.ledgers)
  @JoinColumn([{ name: "WalletID", referencedColumnName: "id" }])
  wallet: Wallet;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: number | null;
}
