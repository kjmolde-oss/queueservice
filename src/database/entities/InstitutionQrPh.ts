import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("InstitutionQRPh_pkey", ["id"], { unique: true })
@Entity("InstitutionQRPh", { schema: "public" })
export class InstitutionQrPh {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("boolean", { name: "IsQRPhAvailable", nullable: true })
  isQrPhAvailable: boolean | null;

  @Column("boolean", { name: "IsQRPhEnable", nullable: true })
  isQrPhEnable: boolean | null;
}
