import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Institution } from "./institution.entity";
import { ProviderType } from "./provider.type.entity";
import { BrandAttributes } from "./brand.attributes.entity";
import { BrandCategory } from "./brand.category.entity";
import { BrandRevenue } from "./brand.revenue.entity";
import { EloadProvider } from "./eload.provider.entity";

@Index("PK_Brand", ["id"], { unique: true })
@Entity("Brand", { schema: "dbo" })
export class Brand {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @ManyToOne(() => Institution, (institution) => institution.brands)
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(() => ProviderType, (providerType) => providerType.brands)
  @JoinColumn([{ name: "ProviderTypeID", referencedColumnName: "id" }])
  providerType: ProviderType;

  @Column("bigint", { name: "ProviderTypeID", nullable: true })
  providerTypeId: number | null;

  @OneToMany(() => BrandAttributes, (brandAttributes) => brandAttributes.brand)
  brandAttributes: BrandAttributes[];

  @OneToMany(() => BrandCategory, (brandCategory) => brandCategory.brand)
  brandCategories: BrandCategory[];

  @OneToMany(() => BrandRevenue, (brandRevenue) => brandRevenue.brand)
  brandRevenues: BrandRevenue[];

  @OneToMany(() => EloadProvider, (eloadProvider) => eloadProvider.brand)
  eloadProviders: EloadProvider[];
}
