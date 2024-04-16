import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("KYCPerson_pkey", ["id"], { unique: true })
@Entity("KYCPerson", { schema: "public" })
export class KycPerson {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "PersonCode",
    nullable: true,
    length: 128,
  })
  personCode: string | null;

  @Column("character varying", {
    name: "FirstName",
    nullable: true,
    length: 150,
  })
  firstName: string | null;

  @Column("character varying", {
    name: "LastName",
    nullable: true,
    length: 150,
  })
  lastName: string | null;

  @Column("character varying", {
    name: "MiddleName",
    nullable: true,
    length: 50,
  })
  middleName: string | null;

  @Column("character varying", { name: "Suffix", nullable: true, length: 10 })
  suffix: string | null;

  @Column("character varying", {
    name: "BirthPlace",
    nullable: true,
    length: 255,
  })
  birthPlace: string | null;

  @Column("integer", { name: "Gender", nullable: true })
  gender: number | null;

  @Column("integer", { name: "CivilStatus", nullable: true })
  civilStatus: number | null;

  @Column("date", { name: "Birthdate", nullable: true })
  birthdate: string | null;
}
