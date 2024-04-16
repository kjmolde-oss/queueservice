import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("OverTheCounter_pkey", ["id"], { unique: true })
@Entity("OverTheCounter", { schema: "public" })
export class OverTheCounter {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;

  @Column("character varying", { name: "OTCLo", nullable: true, length: 255 })
  otcLo: string | null;
}
