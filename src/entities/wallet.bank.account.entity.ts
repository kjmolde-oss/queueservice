import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_WalletBankAccount", ["walletBankAccountId"], { unique: true })
@Entity("WalletBankAccount", { schema: "dbo", database: "TraxionPayCoreDB" })
export class WalletBankAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "WalletBankAccountID" })
  walletBankAccountId: string;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @Column("varchar", { name: "BankAccountNumber", nullable: true, length: 255 })
  bankAccountNumber: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("int", { name: "BankAccountType", nullable: true })
  bankAccountType: number | null;

  @Column("varchar", { name: "BankAccountName", nullable: true, length: 255 })
  bankAccountName: string | null;

  @Column("varchar", { name: "AlternateName", nullable: true, length: 255 })
  alternateName: string | null;
}
