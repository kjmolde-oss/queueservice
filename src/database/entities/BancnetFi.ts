import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BancnetFI_pkey", ["id"], { unique: true })
@Entity("BancnetFI", { schema: "public" })
export class BancnetFi {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "BankName",
    nullable: true,
    length: 128,
  })
  bankName: string | null;

  @Column("character varying", { name: "BankCode", nullable: true, length: 4 })
  bankCode: string | null;

  @Column("character varying", {
    name: "BankMnemonic",
    nullable: true,
    length: 3,
  })
  bankMnemonic: string | null;

  @Column("character varying", { name: "BIC", nullable: true, length: 11 })
  bic: string | null;
}
