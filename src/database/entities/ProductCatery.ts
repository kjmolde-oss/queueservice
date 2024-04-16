import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ProductCatery_pkey", ["id"], { unique: true })
@Entity("ProductCatery", { schema: "public" })
export class ProductCatery {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("bigint", { name: "ProductTypeID", nullable: true })
  productTypeId: string | null;
}
