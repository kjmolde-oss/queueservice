import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("EloadProvider_pkey", ["id"], { unique: true })
@Entity("EloadProvider", { schema: "public" })
export class EloadProvider {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "BrandID", nullable: true })
  brandId: string | null;

  @Column("bigint", { name: "ProductCateryID", nullable: true })
  productCateryId: string | null;

  @Column("integer", { name: "NumberOfPrefixes", nullable: true })
  numberOfPrefixes: number | null;
}
