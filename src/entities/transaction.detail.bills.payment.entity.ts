import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionDetails } from "./transaction.details.entity";

@Index("PK_transacrtion_details_bills_payment", ["id"], { unique: true })
@Entity("TransactionDetailBillsPayment", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TransactionDetailBillsPayment {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("nvarchar", { name: "Attribute", nullable: true })
  attribute: string | null;

  @Column("nvarchar", { name: "Value", nullable: true })
  value: string | null;

  @ManyToOne(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.transactionDetailBillsPayments
  )
  @JoinColumn([
    { name: "TransactionID", referencedColumnName: "transactionId" },
  ])
  transaction: TransactionDetails;
}
