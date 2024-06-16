import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_MerchantBranding", ["id"], { unique: true })
@Entity("MerchantBranding", { schema: "dbo" })
export class MerchantBranding {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "LogoURL", nullable: true, length: 255 })
  logoUrl: string | null;

  @Column("varchar", { name: "BannerPhoto", nullable: true, length: 255 })
  bannerPhoto: string | null;

  @Column("varchar", { name: "IconURL", nullable: true, length: 255 })
  iconUrl: string | null;

  @Column("int", { name: "UseLogoInsteadOfIcon", nullable: true })
  useLogoInsteadOfIcon: number | null;

  @Column("varchar", { name: "BrandColor", nullable: true, length: 150 })
  brandColor: string | null;

  @Column("varchar", { name: "AccentColor", nullable: true, length: 150 })
  accentColor: string | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantBrandings)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;
}
