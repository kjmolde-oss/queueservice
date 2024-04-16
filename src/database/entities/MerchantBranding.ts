import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantBranding_pkey", ["id"], { unique: true })
@Entity("MerchantBranding", { schema: "public" })
export class MerchantBranding {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("character varying", { name: "LoURL", nullable: true, length: 255 })
  loUrl: string | null;

  @Column("character varying", {
    name: "BannerPhoto",
    nullable: true,
    length: 255,
  })
  bannerPhoto: string | null;

  @Column("character varying", { name: "iconURL", nullable: true, length: 255 })
  iconUrl: string | null;

  @Column("integer", { name: "UseLoInsteadOfIcon", nullable: true })
  useLoInsteadOfIcon: number | null;

  @Column("character varying", {
    name: "BrandColor",
    nullable: true,
    length: 10,
  })
  brandColor: string | null;

  @Column("character varying", {
    name: "AccentColor",
    nullable: true,
    length: 10,
  })
  accentColor: string | null;
}
