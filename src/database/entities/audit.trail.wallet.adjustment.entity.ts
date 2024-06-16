import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_AuditTrail_WalletAdjustment", ["id"], { unique: true })
@Entity("AuditTrail_WalletAdjustment", { schema: "dbo" })
export class AuditTrailWalletAdjustment {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", {
    name: "WalletAdjustmentCode",
    nullable: true,
    length: 128,
  })
  walletAdjustmentCode: string | null;

  @Column("varchar", {
    name: "SenderAccountNumber",
    nullable: true,
    length: 128,
  })
  senderAccountNumber: string | null;

  @Column("varchar", {
    name: "ReceiverAccountNumber",
    nullable: true,
    length: 128,
  })
  receiverAccountNumber: string | null;

  @Column("text", { name: "RecordDetails", nullable: true })
  recordDetails: string | null;

  @Column("int", { name: "Sequence", nullable: true })
  sequence: number | null;

  @Column("int", { name: "RecordStatus", nullable: true })
  recordStatus: number | null;

  @Column("char", { name: "Flag", nullable: true, length: 1 })
  flag: string | null;

  @Column("varchar", { name: "CreatedBy", nullable: true, length: 128 })
  createdBy: string | null;

  @Column("varchar", { name: "ApprovedBy", nullable: true, length: 128 })
  approvedBy: string | null;

  @Column("varchar", { name: "DisapprovedBy", nullable: true, length: 128 })
  disapprovedBy: string | null;

  @Column("datetime", { name: "DateTimeRecorded", nullable: true })
  dateTimeRecorded: Date | null;

  @Column("date", { name: "DateRecorded", nullable: true })
  dateRecorded: Date | null;

  @Column("datetime", { name: "DateTimeApproved", nullable: true })
  dateTimeApproved: Date | null;

  @Column("datetime", { name: "DateTimeDisapproved", nullable: true })
  dateTimeDisapproved: Date | null;

  @Column("int", { name: "FinalApproval", nullable: true })
  finalApproval: number | null;

  @Column("varchar", { name: "FinalApprovedBy", nullable: true, length: 128 })
  finalApprovedBy: string | null;

  @Column("varchar", {
    name: "FinalDisapprovedBy",
    nullable: true,
    length: 128,
  })
  finalDisapprovedBy: string | null;

  @Column("datetime", { name: "FinalDateTimeApproved", nullable: true })
  finalDateTimeApproved: Date | null;

  @Column("datetime", { name: "FinalDateTimeDisapproved", nullable: true })
  finalDateTimeDisapproved: Date | null;

  @Column("text", { name: "UploadedImageID", nullable: true })
  uploadedImageId: string | null;

  @Column("varchar", { name: "ProcedureName", nullable: true, length: 50 })
  procedureName: string | null;

  @Column("varchar", { name: "ReferenceNumber", nullable: true, length: 255 })
  referenceNumber: string | null;

  @Column("varchar", {
    name: "BatchReferenceNumber",
    nullable: true,
    length: 255,
  })
  batchReferenceNumber: string | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;
}
