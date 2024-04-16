import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("WalletUserSaveBiller_pkey", ["id"], { unique: true })
@Entity("WalletUserSaveBiller", { schema: "public" })
export class WalletUserSaveBiller {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "WalletUserBillerID", nullable: true })
  walletUserBillerId: string | null;

  @Column("integer", { name: "Attribute", nullable: true })
  attribute: number | null;

  @Column("text", { name: "Value", nullable: true })
  value: string | null;
}
