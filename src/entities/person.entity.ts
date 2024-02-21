import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";
import { PaymeBankAccount } from "./payme.bank.account.entity";
import { PaymeLink } from "./payme.link.entity";
import { PersonLinkedAccount } from "./person.linked.account.entity";
import { PersonLinkedLoanAccount } from "./person.linked.loan.account.entity";
import { QrphReferenceLabel } from "./qrph.reference.label.entity";
import { User } from "./user.entity";
import { Wallet } from "./wallet.entity";

@Index("IX_person", ["personId"], { unique: true })
@Index("PK_person", ["id"], { unique: true })
@Entity("Person", { schema: "dbo", database: "TraxionPayCoreDB" })

export class Person {
  @PrimaryGeneratedColumn({ type: "int", name: "Id" })
  id: number;

  @Column("int", { name: "PersonID", nullable: true, unique: true })
  personId: number | null;

  @Column("varchar", { name: "PersonCode", nullable: true, length: 128 })
  personCode: string | null;

  @OneToMany(() => Merchant, (merchant) => merchant.person)
  merchants: Merchant[];

  @OneToMany(
    () => PaymeBankAccount,
    (paymeBankAccount) => paymeBankAccount.person
  )
  paymeBankAccounts: PaymeBankAccount[];

  @OneToMany(() => PaymeLink, (paymeLink) => paymeLink.person)
  paymeLinks: PaymeLink[];

  @OneToMany(
    () => PersonLinkedAccount,
    (personLinkedAccount) => personLinkedAccount.person
  )
  personLinkedAccounts: PersonLinkedAccount[];

  @OneToMany(
    () => PersonLinkedLoanAccount,
    (personLinkedLoanAccount) => personLinkedLoanAccount.person
  )
  personLinkedLoanAccounts: PersonLinkedLoanAccount[];

  @OneToMany(
    () => QrphReferenceLabel,
    (qrphReferenceLabel) => qrphReferenceLabel.person
  )
  qrphReferenceLabels: QrphReferenceLabel[];

  @OneToMany(() => User, (user) => user.person)
  users: User[];

  @OneToMany(() => Wallet, (wallet) => wallet.person)
  wallets: Wallet[];
}
