import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_MerchantPayoutBank", ["merchantPayoutBankId"], { unique: true })
@Entity("MerchantPayoutBank", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantPayoutBank {
  @PrimaryGeneratedColumn({ type: "int", name: "MerchantPayoutBankID" })
  merchantPayoutBankId: number;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @Column("varchar", { name: "AccountName", nullable: true, length: 1000 })
  accountName: string | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 100 })
  accountNumber: string | null;

  @Column("decimal", {
    name: "CreditLimit",
    nullable: true,
    precision: 18,
    scale: 4,
    default: () => "(1000000)",
  })
  creditLimit: number | null;

  @Column("int", { name: "Status", nullable: true, default: () => "(1)" })
  status: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantPayoutBanks)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;
}
