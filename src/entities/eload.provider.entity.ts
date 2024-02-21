import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Brand } from "./brand.entity";
import { EloadProviderPrefixes } from "./eload.provider.prefixes.enity";

@Index("PK_EloadProvider", ["eloadProviderId"], { unique: true })
@Entity("EloadProvider", { schema: "dbo", database: "TraxionPayCoreDB" })
export class EloadProvider {
  @PrimaryGeneratedColumn({ type: "int", name: "EloadProviderID" })
  eloadProviderId: number;

  @Column("int", { name: "ProductCategoryID", nullable: true })
  productCategoryId: number | null;

  @Column("int", { name: "NumberOfPrefixes", nullable: true })
  numberOfPrefixes: number | null;

  @ManyToOne(() => Brand, (brand) => brand.eloadProviders)
  @JoinColumn([{ name: "BrandID", referencedColumnName: "brandId" }])
  brand: Brand;

  /*
  @OneToMany(
    () => EloadProviderPrefixes,
    (eloadProviderPrefixes) => eloadProviderPrefixes.eloadProvider
  )
  eloadProviderPrefixes: EloadProviderPrefixes[];
  */
}
