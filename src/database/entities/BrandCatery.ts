import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BrandCatery_pkey", ["id"], { unique: true })
@Entity("BrandCatery", { schema: "public" })
export class BrandCatery {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @Column("bigint", { name: "BrandID", nullable: true })
  brandId: string | null;

  @Column("bigint", { name: "BrandTypeID", nullable: true })
  brandTypeId: string | null;
}
