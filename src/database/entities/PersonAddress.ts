import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonAddress_pkey", ["id"], { unique: true })
@Entity("PersonAddress", { schema: "public" })
export class PersonAddress {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("character varying", {
    name: "Address1",
    nullable: true,
    length: 255,
  })
  address1: string | null;

  @Column("character varying", {
    name: "Address2",
    nullable: true,
    length: 255,
  })
  address2: string | null;

  @Column("bigint", { name: "CityID", nullable: true })
  cityId: string | null;

  @Column("character varying", { name: "ZipCode", nullable: true, length: 5 })
  zipCode: string | null;

  @Column("boolean", { name: "IsPrimaryAddress", nullable: true })
  isPrimaryAddress: boolean | null;

  @Column("smallint", { name: "AddressTypeID", nullable: true })
  addressTypeId: number | null;

  @Column("bigint", { name: "CountryID", nullable: true })
  countryId: string | null;

  @Column("integer", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;
}
