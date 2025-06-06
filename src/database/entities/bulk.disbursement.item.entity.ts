import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BulkDisbursement } from "./bulk.disbursement.entity";
import { TransactionDetails } from "./transaction.details.entity";

@Index("PK_BulkDisbursementItems", ["id"], { unique: true })
@Entity("BulkDisbursementItems", { schema: "dbo" })
export class BulkDisbursementItems {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "BulkDisbursementID", nullable: true })
  bulkDisbursementId: number | null;

  @Column("varchar", { name: "ReceivingBankIdentifierCode", nullable: true, length: 50 })
  receivingBankIdentifierCode: string | null;

  @Column("varchar", { name: "RecipientAccountNumber", nullable: true, length: 150 })
  recipientAccountNumber: string | null;

  @Column("varchar", { name: "RecipientAccountName", nullable: true, length: 150 })
  recipientAccountName: string | null;

  @Column("varchar", { name: "SenderAccountNumber", nullable: true, length: 150 })
  senderAccountNumber: string | null;

  @Column("varchar", { name: "Currency", nullable: true, length: 5 })
  currency: string | null;

  @Column("bigint", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("varchar", { name: "Purpose", nullable: true, length: 255 })
  purpose: string | null;

  @Column("bigint", { name: "TransactionFee", nullable: true })
  transactionFee: number | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;

  @Column("varchar", { name: "TransactionReferenceNumber", nullable: true, length: 150 })
  transactionReferenceNumber: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("datetime", { name: "DateTimeCredited", nullable: true })
  dateTimeCredited: Date | null;

  @OneToOne(() => TransactionDetails, (transaction) => transaction.bulkDisbursementItem)
  @JoinColumn([{ name: "TransactionReferenceNumber", referencedColumnName: "transactionReferenceNumber" }])
  transactionDetails: TransactionDetails;

  @ManyToOne(() => BulkDisbursement, (bulkDisbursement) => bulkDisbursement.bulkDisbursementItems)
  @JoinColumn([{ name: "BulkDisbursementID", referencedColumnName: "id" }])
  bulkDisbursement: BulkDisbursement;
}
