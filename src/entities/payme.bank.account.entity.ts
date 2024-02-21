import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";
import { Person } from "./person.entity";
import { PaymeAccountStatus } from "./payme.account.status.entity";

@Index("PK_PaymeBankAccount", ["paymeBankAccountId"], { unique: true })
@Entity("PaymeBankAccount", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PaymeBankAccount {
  @Column("int", { primary: true, name: "PaymeBankAccountID" })
  paymeBankAccountId: number;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 200 })
  accountNumber: string | null;

  @ManyToOne(() => Person, (person) => person.paymeBankAccounts)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;

  @ManyToOne(
    () => PaymeAccountStatus,
    (paymeAccountStatus) => paymeAccountStatus.paymeBankAccounts
  )
  @JoinColumn([
    {
      name: "PaymeAccountStatusID",
      referencedColumnName: "paymeAccountStatusId",
    },
  ])
  paymeAccountStatus: PaymeAccountStatus;
}
