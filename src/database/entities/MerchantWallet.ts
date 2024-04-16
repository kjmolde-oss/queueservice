import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantWallet_pkey", ["id"], { unique: true })
@Entity("MerchantWallet", { schema: "public" })
export class MerchantWallet {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: string | null;
}
