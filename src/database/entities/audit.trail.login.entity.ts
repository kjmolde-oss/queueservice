import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_AuditTrail_Login", ["id"], { unique: true })
@Entity("AuditTrail_Login", { schema: "dbo" })
export class AuditTrailLogin {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "UserName", nullable: true, length: 150 })
  userName: string | null;

  @Column("text", { name: "RecordDetails", nullable: true })
  recordDetails: string | null;

  @Column("datetime", { name: "DateTimeLoggedIn", nullable: true })
  dateTimeLoggedIn: Date | null;

  @Column("int", { name: "LoginResult", nullable: true })
  loginResult: number | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;
}
