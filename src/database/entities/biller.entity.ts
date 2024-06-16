import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { WalletUserBiller } from "./wallet.user.biller.entity";
import { Merchant } from "./merchant.entity";
import { BillerAttributes } from "./biller.attributes.entity";
import { BillerCategory } from "./biller.category.entity";
import { Institution } from "./institution.entity";

@Index("PK_Biller", ["id"], { unique: true })
@Entity("Biller", { schema: "dbo" })
export class Biller {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @ManyToOne(() => Institution, (institution) => institution.billers)
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(() => BillerCategory, (billerCategory) => billerCategory.billers)
  @JoinColumn([{ name: "BillerCategoryID", referencedColumnName: "id" }])
  billerCategory: BillerCategory;

  @Column("bigint", { name: "BillerCategoryID", nullable: true })
  billerCategoryId: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.billers)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @OneToMany(
    () => BillerAttributes,
    (billerAttributes) => billerAttributes.biller
  )
  billerAttributes: BillerAttributes[];

  @OneToMany(
    () => WalletUserBiller,
    (walletUserBiller) => walletUserBiller.biller
  )
  walletUserBillers: WalletUserBiller[];

  billers(): any {}

  billerByName(): any {}

  billerByBillerIdAggregatorId(): any {}


}
