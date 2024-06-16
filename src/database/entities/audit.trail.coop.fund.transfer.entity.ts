import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_AuditTrail_CoopFundTransfer", ["id"], { unique: true })
@Entity("AuditTrail_CoopFundTransfer", { schema: "dbo" })
export class AuditTrailCoopFundTransfer {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "BatchReferenceID", nullable: true })
  batchReferenceId: number | null;

  @Column("int", { name: "DigiCoopBatchReferenceID", nullable: true })
  digiCoopBatchReferenceId: number | null;

  @Column("varchar", { name: "CoopUserCode", nullable: true, length: 128 })
  coopUserCode: string | null;

  @Column("text", { name: "RecordDetails", nullable: true })
  recordDetails: string | null;

  @Column("int", { name: "Sequence", nullable: true })
  sequence: number | null;

  @Column("int", { name: "RecordStatus", nullable: true })
  recordStatus: number | null;

  @Column("int", { name: "RecordStatusTpay", nullable: true })
  recordStatusTpay: number | null;

  @Column("char", { name: "Flag", nullable: true, length: 1 })
  flag: string | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 128 })
  remarks: string | null;

  @Column("varchar", { name: "CreatedBy", nullable: true, length: 128 })
  createdBy: string | null;

  @Column("varchar", { name: "ApprovedBy", nullable: true, length: 128 })
  approvedBy: string | null;

  @Column("varchar", { name: "DisapprovedBy", nullable: true, length: 128 })
  disapprovedBy: string | null;

  @Column("datetime", { name: "DateTimeRecorded", nullable: true })
  dateTimeRecorded: Date | null;

  @Column("datetime", { name: "DateTimeApproved", nullable: true })
  dateTimeApproved: Date | null;

  @Column("datetime", { name: "DateTimeDisapproved", nullable: true })
  dateTimeDisapproved: Date | null;

  @Column("varchar", { name: "ProcedureName", nullable: true, length: 50 })
  procedureName: string | null;

  @Column("varchar", { name: "DigiCoopRemarks", nullable: true, length: 255 })
  digiCoopRemarks: string | null;
}
