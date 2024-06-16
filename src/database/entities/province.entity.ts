import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Region } from "./region.entity";
import { City } from "./city.entity";

@Index("PK_Province", ["id"], { unique: true })
@Entity("Province", { schema: "dbo" })
export class Province {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @OneToMany(() => City, (city) => city.province)
  cities: City[];

  @ManyToOne(() => Region, (region) => region.provinces)
  @JoinColumn([{ name: "RegionID", referencedColumnName: "id" }])
  region: Region;

  @Column("bigint", { name: "RegionID", nullable: true })
  regionId: number | null;
}
