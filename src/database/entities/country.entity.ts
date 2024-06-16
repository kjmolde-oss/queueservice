import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PersonAddress } from "./person.address.entity";
import { KycPersonAddress } from "./kyc.person.address.entity";

@Index("PK_Country", ["id"], { unique: true })
@Entity("Country", { schema: "dbo" })
export class Country {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Country", nullable: true, length: 255 })
  country: string | null;

  @Column("char", { name: "Country2Code", nullable: true, length: 2 })
  country2Code: string | null;

  @Column("char", { name: "Country3Code", nullable: true, length: 3 })
  country3Code: string | null;

  @OneToMany(
    () => KycPersonAddress,
    (kycPersonAddress) => kycPersonAddress.country
  )
  kycPersonAddresses: KycPersonAddress[];

  @OneToMany(() => PersonAddress, (personAddress) => personAddress.country)
  personAddresses: PersonAddress[];
}
