import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Product_pkey", ["id"], { unique: true })
@Entity("Product", { schema: "public" })
export class Product {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "ProductCode",
    nullable: true,
    length: 255,
  })
  productCode: string | null;

  @Column("character varying", { name: "Name1", nullable: true, length: 255 })
  name1: string | null;

  @Column("integer", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("character varying", { name: "Name3", nullable: true, length: 255 })
  name3: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;

  @Column("bigint", { name: "ProductCateryID", nullable: true })
  productCateryId: string | null;

  @Column("bigint", { name: "BrandCateryID", nullable: true })
  brandCateryId: string | null;

  @Column("bigint", { name: "ProductAggregatorID", nullable: true })
  productAggregatorId: string | null;

  @Column("character varying", { name: "Name2", nullable: true, length: 50 })
  name2: string | null;

  @Column("boolean", { name: "IsActive", nullable: true })
  isActive: boolean | null;
}
