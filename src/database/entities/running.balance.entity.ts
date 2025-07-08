import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from "typeorm";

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
}
