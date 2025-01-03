import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "./user.entity";
import { Merchant } from "./merchant.entity";

@Index("PK_ManualDepositRequests", ["id"], { unique: true })
@Entity("ManualDepositRequests", { schema: "dbo" })
export class ManualDepositRequests {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.manualDepositRequests)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("varchar", { name: "TransactionReferenceNumber", nullable: true, length: 150 })
  transactionReferenceNumber: string | null;

  @Column("varchar", { name: "DepositoryBank", nullable: true, length: 150 })
  depositoryBank: string | null;

  @Column("varchar", { name: "AccountName", nullable: true, length: 150 })
  accountName: string | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 150 })
  accountNumber: string | null;

  @Column("bigint", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("bigint", { name: "AmountCredited", nullable: true })
  amountCredited: number | null;

  @Column("bigint", { name: "TransactionFee", nullable: true })
  transactionFee: number | null;

  @Column("varchar", { name: "DepositSlipURL", nullable: true, length: 255 })
  depositSlipUrl: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("bigint", { name: "CreditedBy", nullable: true })
  creditedBy: number | null;

  @ManyToOne(() => User, (user) => user.manualDepositRequests)
  @JoinColumn([{ name: "CreditedBy", referencedColumnName: "id" }])
  creditedByUser: User;

  @Column("datetime", { name: "DateTimeCredited", nullable: true })
  dateTimeCredited: Date | null;
}
