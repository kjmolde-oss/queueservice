import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("WalletLinkedAccounts_pkey", ["id"], { unique: true })
@Entity("WalletLinkedAccounts", { schema: "public" })
export class WalletLinkedAccounts {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: string | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("bigint", { name: "WalletLinkedAccountTypeID", nullable: true })
  walletLinkedAccountTypeId: string | null;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: string | null;

  @Column("character varying", {
    name: "LinkedAccountValue",
    nullable: true,
    length: 255,
  })
  linkedAccountValue: string | null;

  @Column("time without time zone", { name: "DATETIMECreated", nullable: true })
  datetimeCreated: string | null;
}
