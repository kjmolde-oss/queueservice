import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("WalletScope_pkey", ["id"], { unique: true })
@Entity("WalletScope", { schema: "public" })
export class WalletScope {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 250,
  })
  description: string | null;
}
