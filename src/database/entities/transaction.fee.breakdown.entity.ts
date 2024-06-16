import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionDetails } from "./transaction.details.entity";

@Index("PK_TransactionFeeBreakdown", ["id"], { unique: true })
@Entity("TransactionFeeBreakdown", { schema: "dbo" })
export class TransactionFeeBreakdown {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "FeeName", nullable: true, length: 150 })
  feeName: string | null;

  @Column("int", { name: "FeeValue", nullable: true })
  feeValue: number | null;

  @Column("bigint", { name: "TransactionID", nullable: true })
  transactionId: number | null;

  @ManyToOne(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.ledgers
  )
  @JoinColumn([{ name: "TransactionID", referencedColumnName: "id" }])
  transaction: TransactionDetails;

  @Column("varchar", { name: "Account", nullable: true, length: 150 })
  account: string | null;
}
