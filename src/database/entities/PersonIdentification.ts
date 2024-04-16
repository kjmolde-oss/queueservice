import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonIdentification_pkey", ["id"], { unique: true })
@Entity("PersonIdentification", { schema: "public" })
export class PersonIdentification {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("bigint", { name: "IdentificationId", nullable: true })
  identificationId: string | null;

  @Column("character varying", {
    name: "IdentificationNumber",
    nullable: true,
    length: 50,
  })
  identificationNumber: string | null;

  @Column("boolean", { name: "IsApproved", nullable: true })
  isApproved: boolean | null;

  @Column("boolean", { name: "IsRevoked" })
  isRevoked: boolean;
}
