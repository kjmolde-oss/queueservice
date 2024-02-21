import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Province } from "./province.entity";

@Index("PK_Region", ["regionId"], { unique: true })
@Entity("Region", { schema: "dbo", database: "TraxionPersonDB" })
export class Region {
  @PrimaryGeneratedColumn({ type: "int", name: "RegionID" })
  regionId: number;

  @Column("varchar", { name: "RegionName", nullable: true, length: 50 })
  regionName: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 50 })
  description: string | null;

  @OneToMany(() => Province, (province) => province.region)
  provinces: Province[];
}
