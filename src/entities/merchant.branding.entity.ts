import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_business_branding", ["id"], { unique: true })
@Entity("MerchantBranding", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantBranding {
  @PrimaryGeneratedColumn({ type: "int", name: "Id" })
  id: number;

  @Column("varchar", { name: "LogoURL", nullable: true, length: 255 })
  logoUrl: string | null;

  @Column("varchar", { name: "BannerPhoto", nullable: true, length: 255 })
  bannerPhoto: string | null;

  @Column("varchar", { name: "iconURL", nullable: true, length: 255 })
  iconUrl: string | null;

  @Column("int", { name: "UseLogoInsteadOfIcon", nullable: true })
  useLogoInsteadOfIcon: number | null;

  @Column("varchar", { name: "BrandColor", nullable: true, length: 10 })
  brandColor: string | null;

  @Column("varchar", { name: "AccentColor", nullable: true, length: 10 })
  accentColor: string | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantBrandings)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;
}
