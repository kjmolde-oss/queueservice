import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionDetails } from "./transaction.details.entity";

@Index(
  "ID_Ledger_WalletID_Amount",
  ["transactionId", "runningBalance", "entryType", "walletId", "amount"],
  {}
)
@Index(
  "index_Ledger",
  [
    "walletId",
    "transactionTypeId",
    "itemNumber",
    "amount",
    "runningBalance",
    "entryType",
    "transactionId",
  ],
  {}
)
@Index(
  "IX_Ledger_TranTypeID_ItemNo_RunningBalance",
  ["transactionId", "itemNumber", "runningBalance", "transactionTypeId"],
  {}
)
@Index("PK_ledger", ["id"], { unique: true })
@Entity("Ledger", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Ledger {
  @PrimaryGeneratedColumn({ type: "bigint", name: "Id" })
  id: string;

  @Column("bigint", { name: "TransactionID", nullable: true })
  transactionId: string | null;

  @Column("int", { name: "ItemNumber", nullable: true })
  itemNumber: number | null;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: string | null;

  @Column("int", { name: "TransactionTypeID", nullable: true })
  transactionTypeId: number | null;

  @Column("money", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("money", { name: "RunningBalance", nullable: true })
  runningBalance: number | null;

  @Column("tinyint", { name: "EntryType", nullable: true })
  entryType: number | null;

  @ManyToOne(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.ledgers
  )
  @JoinColumn([
    { name: "TransactionID", referencedColumnName: "transactionId" },
  ])
  transaction: TransactionDetails;
}
