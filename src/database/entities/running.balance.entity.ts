import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionDetails } from "./transaction.details.entity";

@Index("PK_RunningBalance", ["id"], { unique: true })
@Entity("RunningBalance", { schema: "dbo" })
export class RunningBalance {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "TransactionID", nullable: true })
  transactionId: number | null;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: number | null;

  @Column("bigint", { name: "Beginning", nullable: true})
  beginning: number | null;

  @Column("bigint", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("bigint", { name: "Ending", nullable: true })
  ending: number | null;

  @ManyToOne(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.transactionDetailBillsPayments
  )
  @JoinColumn([{ name: "TransactionID", referencedColumnName: "id" }])
  transactionDetails: TransactionDetails;
}
