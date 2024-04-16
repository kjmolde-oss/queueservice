import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("AggregatorWallet_pkey", ["id"], { unique: true })
@Entity("AggregatorWallet", { schema: "public" })
export class AggregatorWallet {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: string | null;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: string | null;
}
