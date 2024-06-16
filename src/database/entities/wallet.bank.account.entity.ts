import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Wallet } from "./wallet.entity";
import { Institution } from "./institution.entity";

@Index("PK_WalletBankAccount", ["id"], { unique: true })
@Entity("WalletBankAccount", { schema: "dbo" })
export class WalletBankAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("varchar", { name: "BankAccountNumber", nullable: true, length: 150 })
  bankAccountNumber: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("int", { name: "BankAccountType", nullable: true })
  bankAccountType: number | null;

  @Column("varchar", { name: "BankAccountName", nullable: true, length: 255 })
  bankAccountName: string | null;

  @Column("varchar", { name: "AlternateName", nullable: true, length: 255 })
  alternateName: string | null;

  @ManyToOne(() => Wallet, (wallet) => wallet.walletBankAccounts)
  @JoinColumn([{ name: "WalletID", referencedColumnName: "id" }])
  wallet: Wallet;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: number | null;

  @ManyToOne(() => Institution, (institution) => institution.walletBankAccounts)
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;
}
