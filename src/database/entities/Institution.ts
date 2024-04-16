import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Institution_pkey", ["id"], { unique: true })
@Entity("Institution", { schema: "public" })
export class Institution {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "InstitutionCode",
    nullable: true,
    length: 100,
  })
  institutionCode: string | null;

  @Column("character varying", { name: "Name", nullable: true, length: 200 })
  name: string | null;

  @Column("character varying", { name: "BIC", nullable: true, length: 11 })
  bic: string | null;

  @Column("character varying", { name: "BRSTN", nullable: true, length: 9 })
  brstn: string | null;

  @Column("bigint", { name: "InstitutionTypeId", nullable: true })
  institutionTypeId: string | null;

  @Column("boolean", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @Column("boolean", { name: "IsInstapayAvailable", nullable: true })
  isInstapayAvailable: boolean | null;

  @Column("boolean", { name: "IsSending", nullable: true })
  isSending: boolean | null;

  @Column("boolean", { name: "IsReceiving", nullable: true })
  isReceiving: boolean | null;
}
