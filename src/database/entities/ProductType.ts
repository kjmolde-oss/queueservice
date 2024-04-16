import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ProductType_pkey", ["id"], { unique: true })
@Entity("ProductType", { schema: "public" })
export class ProductType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;
}
