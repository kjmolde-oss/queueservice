import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("WalletScopePerType_pkey", ["id"], { unique: true })
@Entity("WalletScopePerType", { schema: "public" })
export class WalletScopePerType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "WalletScopeID", nullable: true })
  walletScopeId: string | null;

  @Column("bigint", { name: "WalletScopeRulesID", nullable: true })
  walletScopeRulesId: string | null;

  @Column("integer", { name: "Value", nullable: true })
  value: number | null;
}
