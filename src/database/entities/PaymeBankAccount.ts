import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PaymeBankAccount_pkey", ["id"], { unique: true })
@Entity("PaymeBankAccount", { schema: "public" })
export class PaymeBankAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("character varying", {
    name: "AccountNumber",
    nullable: true,
    length: 200,
  })
  accountNumber: string | null;

  @Column("bigint", { name: "PaymeAccountStatusID", nullable: true })
  paymeAccountStatusId: string | null;
}
