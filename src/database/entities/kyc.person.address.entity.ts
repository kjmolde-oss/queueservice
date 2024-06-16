import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { KycPerson } from "./kyc.person.entity";
import { City } from "./city.entity";
import { Country } from "./country.entity";

@Index("PK_KYCPersonAddress", ["id"], { unique: true })
@Entity("KYCPersonAddress", { schema: "dbo" })
export class KycPersonAddress {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Address1", nullable: true, length: 255 })
  address1: string | null;

  @Column("varchar", { name: "Address2", nullable: true, length: 255 })
  address2: string | null;

  @Column("varchar", { name: "ZipCode", nullable: true, length: 5 })
  zipCode: string | null;

  @Column("bit", { name: "IsPrimaryAddress", nullable: true })
  isPrimaryAddress: boolean | null;

  @Column("tinyint", { name: "AddressTypeID", nullable: true })
  addressTypeId: number | null;

  @ManyToOne(() => KycPerson, (kycPerson) => kycPerson.kycPersonAddresses)
  @JoinColumn([{ name: "KYCPersonID", referencedColumnName: "id" }])
  kycPerson: KycPerson;

  @Column("bigint", { name: "KYCPersonID", nullable: true })
  kycPersonId: number | null;

  @ManyToOne(() => City, (city) => city.kycPersonAddresses)
  @JoinColumn([{ name: "CityID", referencedColumnName: "id" }])
  city: City;

  @Column("bigint", { name: "CityID", nullable: true })
  cityId: number | null;

  @ManyToOne(() => Country, (country) => country.kycPersonAddresses)
  @JoinColumn([{ name: "CountryID", referencedColumnName: "id" }])
  country: Country;

  @Column("bigint", { name: "CountryID", nullable: true })
  countryId: number | null;
}
