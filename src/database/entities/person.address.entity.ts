import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { Country } from "./country.entity";

@Index("PK_PersonAddress", ["id"], { unique: true })
@Entity("PersonAddress", { schema: "dbo" })
export class PersonAddress {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Address1", nullable: true, length: 255 })
  address1: string | null;

  @Column("varchar", { name: "Address2", nullable: true, length: 255 })
  address2: string | null;

  @Column("bigint", { name: "BarangayID", nullable: true })
  barangayId: number | null;

  @Column("varchar", { name: "ZipCode", nullable: true, length: 5 })
  zipCode: string | null;

  @Column("bit", { name: "IsPrimaryAddress", nullable: true })
  isPrimaryAddress: boolean | null;

  @Column("tinyint", { name: "AddressTypeID", nullable: true })
  addressTypeId: number | null;

  @Column("int", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;

  @ManyToOne(() => Person, (person) => person.personAddresses)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @ManyToOne(() => Country, (country) => country.personAddresses)
  @JoinColumn([{ name: "CountryID", referencedColumnName: "id" }])
  country: Country;

  @Column("bigint", { name: "CountryID", nullable: true })
  countryId: number | null;
}
