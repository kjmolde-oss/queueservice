import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionDetails } from "./transaction.details.entity";

@Index("PK_TransactionDetailBillsPayment", ["id"], { unique: true })
@Entity("TransactionDetailBillsPayment", { schema: "dbo" })
export class TransactionDetailBillsPayment {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Attribute", nullable: true, length: 255 })
  attribute: string | null;

  @Column("text", { name: "Value", nullable: true })
  value: string | null;

  @ManyToOne(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.transactionDetailBillsPayments
  )
  @JoinColumn([{ name: "TransactionDetailsID", referencedColumnName: "id" }])
  transactionDetails: TransactionDetails;

  @Column("bigint", { name: "TransactionDetailsID", nullable: true })
  transactionDetailsId: number | null;
}
