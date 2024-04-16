import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("WalletScopeRules_pkey", ["id"], { unique: true })
@Entity("WalletScopeRules", { schema: "public" })
export class WalletScopeRules {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 250 })
  name: string | null;

  @Column("integer", { name: "ScopeAmount", nullable: true })
  scopeAmount: number | null;
}
