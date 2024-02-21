import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from "typeorm";
import { City } from "./city.entity";
import { Region } from "./region.entity";

@Index("PK_Province", ["provinceId"], { unique: true })
@Entity("Province", { schema: "dbo", database: "TraxionPersonDB" })
export class Province {
  @Column("int", { primary: true, name: "ProvinceID" })
  provinceId: number;

  @Column("varchar", { name: "Province", nullable: true, length: 100 })
  province: string | null;

  @OneToMany(() => City, (city) => city.province)
  cities: City[];

  @ManyToOne(() => Region, (region) => region.provinces)
  @JoinColumn([{ name: "RegionID", referencedColumnName: "regionId" }])
  region: Region;
}
