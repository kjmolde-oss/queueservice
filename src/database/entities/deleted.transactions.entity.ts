import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from "typeorm";

@Index("PK_DeletedTransactions", ["id"], { unique: true })
@Entity("DeletedTransactions", { schema: "dbo" })
export class DeletedTransactions {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "HeaderID", nullable: true })
  headerId: number | null;

  @Column("varchar", {
    name: "BatchReferenceNumber",
    nullable: true,
    length: 150,
  })
  batchReferenceNumber: string | null;

  @Column("date", { name: "TransactionDate", nullable: true })
  transactionDate: Date | null;

  @Column("bigint", { name: "CreatedByUserID" })
  createdByUserId: number | null; 

  @Column("bigint", { name: "ModifiedByUserID"})
  modifiedByUserId: number | null;

  @Column("text", { name: "Remarks", nullable: true })
  remarks: string | null;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: number | null;

  @Column("bigint", { name: "TenderID", nullable: true })
  tenderId: number | null;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @Column("varchar", {
    name: "TransactionReferenceNumber",
    nullable: true,
    length: 150,
  })
  transactionReferenceNumber: string | null;

  @Column("varchar", {
    name: "IntegratorReferenceNumber",
    nullable: true,
    length: 150,
  })
  integratorReferenceNumber: string | null;

  @Column("varchar", {
    name: "AggregatorReferenceNumber",
    nullable: true,
    length: 150,
  })
  aggregatorReferenceNumber: string | null;

  @Column("int", { name: "TransactionAmount", nullable: true })
  transactionAmount: number | null;

  @Column("int", { name: "TransactionFee", nullable: true })
  transactionFee: number | null;

  @Column("text", { name: "OtherDetails", nullable: true })
  otherDetails: string | null;

  @Column("text", { name: "RequestPayloadToAggregator", nullable: true })
  requestPayloadToAggregator: string | null;

  @Column("text", { name: "ResponsePayloadFromAggregator", nullable: true })
  responsePayloadFromAggregator: string | null;
  
  @Column("varchar", {
    name: "MessageToRecipient",
    nullable: true,
    length: 150,
  })
  messageToRecipient: string | null;

  @Column("smallint", { name: "Status", nullable: true })
  status: number | null;

  @Column("varchar", { name: "TransactionRemarks", nullable: true, length: 255 })
  transactionRemarks: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("datetime", { name: "DateTimeStatusUpdated", nullable: true })
  dateTimeStatusUpdated: Date | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  @Column("bigint", { name: "CreditToWalletID", nullable: true })
  creditToWalletId: number | null;

  @Column("bigint", { name: "DebitFromWalletID", nullable: true })
  debitFromWalletId: number | null;

}
