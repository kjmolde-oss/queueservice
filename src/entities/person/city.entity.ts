import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from "typeorm";
import { Province } from "./province.entity";
import { PersonAddress } from "./person.address.entity";

@Index("PK_City", ["cityId"], { unique: true })
@Entity("City", { schema: "dbo", database: "TraxionPersonDB" })
export class City {
  @Column("int", { primary: true, name: "CityID" })
  cityId: number;

  @Column("varchar", { name: "City", nullable: true, length: 100 })
  city: string | null;

  @ManyToOne(() => Province, (province) => province.cities)
  @JoinColumn([{ name: "ProvinceID", referencedColumnName: "provinceId" }])
  province: Province;

  @OneToMany(() => PersonAddress, (personAddress) => personAddress.city)
  personAddresses: PersonAddress[];
}
