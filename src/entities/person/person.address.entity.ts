import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { City } from "./city.entity";
import { Country } from "./country.entity";

@Index("ix_PersonAddress_PersonID", ["personId"], {})
@Index("PK_person_address", ["personAdressId"], { unique: true })
@Entity("PersonAddress", { schema: "dbo", database: "TraxionPersonDB" })
export class PersonAddress {
  @PrimaryGeneratedColumn({ type: "bigint", name: "PersonAdressID" })
  personAdressId: string;

  @Column("int", { name: "PersonID", nullable: true })
  personId: number | null;

  @Column("nvarchar", { name: "Address1", nullable: true, length: 255 })
  address1: string | null;

  @Column("nvarchar", { name: "Address2", nullable: true, length: 255 })
  address2: string | null;

  @Column("varchar", { name: "ZipCode", nullable: true, length: 5 })
  zipCode: string | null;

  @Column("tinyint", { name: "IsPrimaryAddress", nullable: true })
  isPrimaryAddress: number | null;

  @Column("tinyint", { name: "AddressTypeID", nullable: true })
  addressTypeId: number | null;

  @Column("int", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;

  @ManyToOne(() => Person, (person) => person.personAddresses)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;

  @ManyToOne(() => City, (city) => city.personAddresses)
  @JoinColumn([{ name: "CityID", referencedColumnName: "cityId" }])
  city: City;

  @ManyToOne(() => Country, (country) => country.personAddresses)
  @JoinColumn([{ name: "CountryID", referencedColumnName: "countryId" }])
  country: Country;
}
