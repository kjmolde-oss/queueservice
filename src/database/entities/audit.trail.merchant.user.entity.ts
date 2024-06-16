import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_AuditTrail_MerchantUser", ["id"], { unique: true })
@Entity("AuditTrail_MerchantUser", { schema: "dbo" })
export class AuditTrailMerchantUser {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "MerchantCode", nullable: true, length: 150 })
  merchantCode: string | null;

  @Column("text", { name: "OldRecordDetails", nullable: true })
  oldRecordDetails: string | null;

  @Column("text", { name: "NewRecordDetails", nullable: true })
  newRecordDetails: string | null;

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

  @Column("datetime", { name: "DateTimeApproved", nullable: true })
  dateTimeApproved: Date | null;

  @Column("datetime", { name: "DateTimeDisapproved", nullable: true })
  dateTimeDisapproved: Date | null;

  @Column("varchar", { name: "ProcedureName", nullable: true, length: 50 })
  procedureName: string | null;
}
