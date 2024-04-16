import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("CoopDeposit_pkey", ["id"], { unique: true })
@Entity("CoopDeposit", { schema: "public" })
export class CoopDeposit {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: string | null;

  @Column("character varying", {
    name: "UserWalletCode",
    nullable: true,
    length: 120,
  })
  userWalletCode: string | null;

  @Column("character varying", {
    name: "ReferenceNumber",
    nullable: true,
    length: 120,
  })
  referenceNumber: string | null;

  @Column("integer", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("text", { name: "DepositSlipImage", nullable: true })
  depositSlipImage: string | null;
}
