import {
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Wallet } from "./wallet.entity";
import { Merchant } from "./merchant.entity";

@Index("PK_merchant_wallet", ["id"], { unique: true })
@Entity("MerchantWallet", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantWallet {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @ManyToOne(() => Wallet, (wallet) => wallet.merchantWallets)
  @JoinColumn([{ name: "WalletID", referencedColumnName: "walletId" }])
  wallet: Wallet;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantWallets)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;
}
