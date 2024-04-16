import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("WalletLinkedEloadAccount_pkey", ["id"], { unique: true })
@Entity("WalletLinkedEloadAccount", { schema: "public" })
export class WalletLinkedEloadAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "FirstName",
    nullable: true,
    length: 100,
  })
  firstName: string | null;

  @Column("character varying", {
    name: "MiddleName",
    nullable: true,
    length: 100,
  })
  middleName: string | null;

  @Column("character varying", {
    name: "LastName",
    nullable: true,
    length: 100,
  })
  lastName: string | null;

  @Column("character varying", { name: "Code", nullable: true, length: 100 })
  code: string | null;

  @Column("character varying", {
    name: "Provider",
    nullable: true,
    length: 100,
  })
  provider: string | null;

  @Column("integer", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: string | null;

  @Column("character varying", {
    name: "AccountNumber",
    nullable: true,
    length: 255,
  })
  accountNumber: string | null;

  @Column("bigint", { name: "WalletLinkedAccountID", nullable: true })
  walletLinkedAccountId: string | null;
}
