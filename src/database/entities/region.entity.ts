import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Province } from "./province.entity";

@Index("PK_Region", ["id"], { unique: true })
@Entity("Region", { schema: "dbo" })
export class Region {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(() => Province, (province) => province.region)
  provinces: Province[];
}
