import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_AuditTrail_PersonVerification", ["id"], { unique: true })
@Entity("AuditTrail_PersonVerification", { schema: "dbo" })
export class AuditTrailPersonVerification {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "PersonCode", nullable: true, length: 150 })
  personCode: string | null;

  @Column("text", { name: "RecordDetails", nullable: true })
  recordDetails: string | null;

  @Column("int", { name: "Sequence", nullable: true })
  sequence: number | null;

  @Column("int", { name: "RecordStatus", nullable: true })
  recordStatus: number | null;

  @Column("char", { name: "Flag", nullable: true, length: 1 })
  flag: string | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;

  @Column("varchar", { name: "CreatedBy", nullable: true, length: 128 })
  createdBy: string | null;

  @Column("varchar", { name: "ApprovedBy", nullable: true, length: 128 })
  approvedBy: string | null;

  @Column("varchar", { name: "DisapprovedBy", nullable: true, length: 128 })
  disapprovedBy: string | null;

  @Column("varchar", { name: "OnHoldBy", nullable: true, length: 128 })
  onHoldBy: string | null;

  @Column("datetime", { name: "DateTimeRecorded", nullable: true })
  dateTimeRecorded: Date | null;

  @Column("datetime", { name: "DateTimeApproved", nullable: true })
  dateTimeApproved: Date | null;

  @Column("datetime", { name: "DateTimeDisapproved", nullable: true })
  dateTimeDisapproved: Date | null;

  @Column("datetime", { name: "DateTimeOnHold", nullable: true })
  dateTimeOnHold: Date | null;

  @Column("varchar", { name: "ProcedureName", nullable: true, length: 50 })
  procedureName: string | null;

  @Column("decimal", {
    name: "NameComparisonScore",
    nullable: true,
    precision: 6,
    scale: 2,
  })
  nameComparisonScore: number | null;

  @Column("decimal", {
    name: "FaceComparisonScore",
    nullable: true,
    precision: 6,
    scale: 2,
  })
  faceComparisonScore: number | null;

  @Column("decimal", {
    name: "LivelinessScore",
    nullable: true,
    precision: 6,
    scale: 2,
  })
  livelinessScore: number | null;
}
