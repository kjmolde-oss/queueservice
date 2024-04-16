import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("InstitutionAccountType_pkey", ["id"], { unique: true })
@Entity("InstitutionAccountType", { schema: "public" })
export class InstitutionAccountType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("bigint", { name: "AccountCateryID", nullable: true })
  accountCateryId: string | null;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;
}
