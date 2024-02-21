import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";
import { MerchantMdrRule } from "./merchant.mdr.rule";

@Index("PK_MerchantMDR", ["merchantMdrid"], { unique: true })
@Entity("MerchantMDR", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantMdr {
  @PrimaryGeneratedColumn({ type: "int", name: "MerchantMDRID" })
  merchantMdrid: number;

  @Column("int", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: number | null;

  @Column("int", {
    name: "MDRShouldered",
    nullable: true,
    default: () => "(1)",
  })
  mdrShouldered: number | null;

  @Column("int", { name: "MDRType", nullable: true })
  mdrType: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantMdrs)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;

  /*
  @OneToMany(
    () => MerchantMdrRule,
    (merchantMdrRule) => merchantMdrRule.merchantMdr
  )
  merchantMdrRules: MerchantMdrRule[];
  */
}
