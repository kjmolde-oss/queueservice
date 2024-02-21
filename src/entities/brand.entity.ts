import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ProviderType } from "./provider.type.entity";
import { Institution } from "./institution.entity";
import { BrandAttributes } from "./brand.attributes.entity";
import { BrandCategory } from "./brand.category.entity";
import { BrandRevenue } from "./brand.revenue.entity";
import { EloadProvider } from "./eload.provider.entity";

@Index("PK_Brand", ["brandId"], { unique: true })
@Entity("Brand", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Brand {
  @PrimaryGeneratedColumn({ type: "int", name: "BrandID" })
  brandId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @ManyToOne(() => ProviderType, (providerType) => providerType.brands)
  @JoinColumn([
    { name: "ProviderTypeID", referencedColumnName: "providerTypeId" },
  ])
  providerType: ProviderType;

  @ManyToOne(() => Institution, (institution) => institution.brands)
  @JoinColumn([
    { name: "InstitutionID", referencedColumnName: "institutionId" },
  ])
  institution: Institution;

  @OneToMany(() => BrandAttributes, (brandAttributes) => brandAttributes.brand)
  brandAttributes: BrandAttributes[];

  @OneToMany(() => BrandCategory, (brandCategory) => brandCategory.brand)
  brandCategories: BrandCategory[];

  @OneToMany(() => BrandRevenue, (brandRevenue) => brandRevenue.brand)
  brandRevenues: BrandRevenue[];

  @OneToMany(() => EloadProvider, (eloadProvider) => eloadProvider.brand)
  eloadProviders: EloadProvider[];
}
