import { Column, Entity, Index, OneToMany } from "typeorm";
import { PaymeBankAccount } from "./payme.bank.account.entity";

@Index("PK_PaymeAccountStatus", ["paymeAccountStatusId"], { unique: true })
@Entity("PaymeAccountStatus", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PaymeAccountStatus {
  @Column("int", { primary: true, name: "PaymeAccountStatusID" })
  paymeAccountStatusId: number;

  @Column("varchar", { name: "Description", nullable: true, length: 200 })
  description: string | null;

  @OneToMany(
    () => PaymeBankAccount,
    (paymeBankAccount) => paymeBankAccount.paymeAccountStatus
  )
  paymeBankAccounts: PaymeBankAccount[];
}
