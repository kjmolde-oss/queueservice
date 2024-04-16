import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("City_pkey", ["id"], { unique: true })
@Entity("City", { schema: "public" })
export class City {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "City", nullable: true, length: 100 })
  city: string | null;

  @Column("bigint", { name: "ProvinceID", nullable: true })
  provinceId: string | null;
}
