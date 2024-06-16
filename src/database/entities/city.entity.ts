import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Province } from "./province.entity";
import { KycPersonAddress } from "./kyc.person.address.entity";
import { Merchant } from "./merchant.entity";

@Index("PK_City", ["id"], { unique: true })
@Entity("City", { schema: "dbo" })
export class City {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "City", nullable: true, length: 150 })
  city: string | null;

  @ManyToOne(() => Province, (province) => province.cities)
  @JoinColumn([{ name: "ProvinceID", referencedColumnName: "id" }])
  province: Province;

  @Column("bigint", { name: "ProvinceID", nullable: true })
  provinceId: number | null;

  @OneToMany(
    () => KycPersonAddress,
    (kycPersonAddress) => kycPersonAddress.city
  )
  kycPersonAddresses: KycPersonAddress[];

  @OneToMany(
    () => Merchant,
    (merchant) => merchant.city
  )
  merchants: KycPersonAddress[];
}
