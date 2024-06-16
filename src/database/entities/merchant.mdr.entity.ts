import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionCode } from "./transaction.code.entity";
import { Merchant } from "./merchant.entity";
import { MerchantMdrRule } from "./merchant.mdr.rule.entity";

@Index("PK_MerchantMDR", ["id"], { unique: true })
@Entity("MerchantMDR", { schema: "dbo" })
export class MerchantMdr {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "MDRShouldered", nullable: true })
  mdrShouldered: number | null;

  @Column("int", { name: "MDRType", nullable: true })
  mdrType: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantMdrs)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @ManyToOne(
    () => TransactionCode,
    (transactionCode) => transactionCode.merchantMdrs
  )
  @JoinColumn([{ name: "TransactionCodeID", referencedColumnName: "id" }])
  transactionCode: TransactionCode;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @OneToMany(
    () => MerchantMdrRule,
    (merchantMdrRule) => merchantMdrRule.merchantMdr
  )
  merchantMdrRules: MerchantMdrRule[];
}
