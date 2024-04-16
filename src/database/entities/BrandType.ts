import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BrandType_pkey", ["id"], { unique: true })
@Entity("BrandType", { schema: "public" })
export class BrandType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;
}
