import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_AuditTrail_TransactionFee", ["id"], { unique: true })
@Entity("AuditTrail_TransactionFee", { schema: "dbo" })
export class AuditTrailTransactionFee {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "TransactionCode", nullable: true, length: 50 })
  transactionCode: string | null;

  @Column("varchar", { name: "InstitutionCode", nullable: true, length: 50 })
  institutionCode: string | null;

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

  @Column("datetime", { name: "DateTimeApproved", nullable: true })
  dateTimeApproved: Date | null;

  @Column("datetime", { name: "DateTimeDisapproved", nullable: true })
  dateTimeDisapproved: Date | null;

  @Column("varchar", { name: "ProcedureName", nullable: true, length: 50 })
  procedureName: string | null;
}
