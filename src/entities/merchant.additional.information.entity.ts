import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_MerchantAdditionalInformation", ["id"], { unique: true })
@Entity("MerchantAdditionalInformation", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantAdditionalInformation {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("varchar", { name: "CompanyPosition", nullable: true, length: 200 })
  companyPosition: string | null;

  @Column("varchar", { name: "DoingBusinessAs", nullable: true, length: 1000 })
  doingBusinessAs: string | null;

  @Column("nvarchar", {
    name: "ProductDescription",
    nullable: true,
    length: 4000,
  })
  productDescription: string | null;

  @ManyToOne(
    () => Merchant,
    (merchant) => merchant.merchantAdditionalInformations
  )
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;
}
