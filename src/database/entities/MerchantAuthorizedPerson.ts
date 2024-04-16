import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantAuthorizedPerson_pkey", ["id"], { unique: true })
@Entity("MerchantAuthorizedPerson", { schema: "public" })
export class MerchantAuthorizedPerson {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("character varying", {
    name: "FirstName",
    nullable: true,
    length: 255,
  })
  firstName: string | null;

  @Column("character varying", {
    name: "LastName",
    nullable: true,
    length: 255,
  })
  lastName: string | null;

  @Column("character varying", {
    name: "MiddleName",
    nullable: true,
    length: 150,
  })
  middleName: string | null;

  @Column("character varying", { name: "Suffix", nullable: true, length: 50 })
  suffix: string | null;

  @Column("character varying", {
    name: "MobileNumber",
    nullable: true,
    length: 20,
  })
  mobileNumber: string | null;

  @Column("character varying", {
    name: "EmailAddress",
    nullable: true,
    length: 255,
  })
  emailAddress: string | null;
}
