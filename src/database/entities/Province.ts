import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Province_pkey", ["id"], { unique: true })
@Entity("Province", { schema: "public" })
export class Province {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Province",
    nullable: true,
    length: 100,
  })
  province: string | null;

  @Column("bigint", { name: "RegionID", nullable: true })
  regionId: string | null;
}
