import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("InstitutionAcronym_pkey", ["id"], { unique: true })
@Entity("InstitutionAcronym", { schema: "public" })
export class InstitutionAcronym {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "BankAcronym",
    nullable: true,
    length: 100,
  })
  bankAcronym: string | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;
}
