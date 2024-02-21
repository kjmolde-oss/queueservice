import { Column, Entity, Index, OneToMany } from "typeorm";
import { PersonAddress } from "./person.address.entity";

@Index("PK_Country", ["countryId"], { unique: true })
@Entity("Country", { schema: "dbo", database: "TraxionPersonDB" })
export class Country {
  @Column("int", { primary: true, name: "CountryID" })
  countryId: number;

  @Column("varchar", { name: "Country", nullable: true, length: 400 })
  country: string | null;

  @Column("char", { name: "Country2Code", nullable: true, length: 2 })
  country2Code: string | null;

  @Column("char", { name: "Country3Code", nullable: true, length: 3 })
  country3Code: string | null;

  @OneToMany(() => PersonAddress, (personAddress) => personAddress.country)
  personAddresses: PersonAddress[];
}
