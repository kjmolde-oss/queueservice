import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_AuditTrail_TransferLinkedAccount", ["id"], { unique: true })
@Entity("AuditTrail_TransferLinkedAccount", { schema: "dbo" })
export class AuditTrailTransferLinkedAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "PersonCode", nullable: true, length: 150 })
  personCode: string | null;

  @Column("bigint", { name: "LinkedAccountID", nullable: true })
  linkedAccountId: string | null;

  @Column("text", { name: "RecordDetails", nullable: true })
  recordDetails: string | null;

  @Column("int", { name: "RecordStatus", nullable: true })
  recordStatus: number | null;

  @Column("char", { name: "Flag", nullable: true, length: 1 })
  flag: string | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 128 })
  remarks: string | null;

  @Column("varchar", { name: "CreatedBy", nullable: true, length: 128 })
  createdBy: string | null;

  @Column("varchar", { name: "UpdatedBy", nullable: true, length: 128 })
  updatedBy: string | null;

  @Column("datetime", { name: "DateTimeRecorded", nullable: true })
  dateTimeRecorded: Date | null;

  @Column("datetime", { name: "DateTimeUpdated", nullable: true })
  dateTimeUpdated: Date | null;

  @Column("varchar", { name: "ProcedureName", nullable: true, length: 50 })
  procedureName: string | null;
}
