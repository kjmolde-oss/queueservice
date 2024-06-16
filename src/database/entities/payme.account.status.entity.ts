import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymeBankAccount } from "./payme.bank.account.entity";

@Index("PK_PaymeAccountStatus", ["id"], { unique: true })
@Entity("PaymeAccountStatus", { schema: "dbo" })
export class PaymeAccountStatus {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(
    () => PaymeBankAccount,
    (paymeBankAccount) => paymeBankAccount.paymeAccountStatus
  )
  paymeBankAccounts: PaymeBankAccount[];
}
