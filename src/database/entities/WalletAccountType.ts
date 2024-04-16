import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("WalletAccountType_pkey", ["id"], { unique: true })
@Entity("WalletAccountType", { schema: "public" })
export class WalletAccountType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;
}
