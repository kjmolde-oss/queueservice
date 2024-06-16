import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { PaymeAccountStatus } from "./payme.account.status.entity";

@Index("PK_PaymeBankAccount", ["id"], { unique: true })
@Entity("PaymeBankAccount", { schema: "dbo" })
export class PaymeBankAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 255 })
  accountNumber: string | null;

  @ManyToOne(() => Person, (person) => person.paymeBankAccounts)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @ManyToOne(
    () => PaymeAccountStatus,
    (paymeAccountStatus) => paymeAccountStatus.paymeBankAccounts
  )
  @JoinColumn([{ name: "PaymeAccountStatusID", referencedColumnName: "id" }])
  paymeAccountStatus: PaymeAccountStatus;

  @Column("bigint", { name: "PaymeAccountStatusID", nullable: true })
  paymeAccountStatusId: number | null;
}
