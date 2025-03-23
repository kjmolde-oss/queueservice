import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from "typeorm";

@Index("PK_MonthlyWalletBalances", ["id"], { unique: true })
@Entity("MonthlyWalletBalances", { schema: "dbo" })
export class MonthlyWalletBalances {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: number | null;

  @Column("date", { name: "Date", nullable: true })
  date: Date | null;

  @Column("int", { name: "CurrentBalance", nullable: true })
  currentBalance: number | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;
}
