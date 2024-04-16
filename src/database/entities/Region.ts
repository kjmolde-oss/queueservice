import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Region_pkey", ["id"], { unique: true })
@Entity("Region", { schema: "public" })
export class Region {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "RegionName",
    nullable: true,
    length: 50,
  })
  regionName: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 50,
  })
  description: string | null;
}
