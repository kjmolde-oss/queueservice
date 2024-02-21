import { Column, Entity, Index, OneToMany } from "typeorm";
import { ApplicationTransactionFee } from "./application.transaction.fee.entity";
import { MerchantTransactionFee } from "./merchant.transaction.fee.entity";
import { TransactionCodeDetail } from "./transaction.code.detail.entity";
import { TransactionCodeFeeTpay } from "./transaction.code.fee.tpay.entity";
import { TransactionFee } from "./transaction.fee.entity";
import { TransactionHeader } from "./transaction.header.entity";
import { TransactionSave } from "./transaction.save.entity";
import { WalletLinkedAccounts } from "./wallet.linked.accounts.entity";

@Index("IX_transaction_code", ["transactionCode"], { unique: true })
@Index("PK_transaction_code", ["transactionCodeId"], { unique: true })
@Entity("TransactionCode", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TransactionCode {
  @Column("int", { primary: true, name: "TransactionCodeID" })
  transactionCodeId: number;

  @Column("varchar", {
    name: "TransactionCode",
    nullable: true,
    unique: true,
    length: 30,
  })
  transactionCode: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("int", { name: "FilterCode", nullable: true })
  filterCode: number | null;

  @OneToMany(
    () => ApplicationTransactionFee,
    (applicationTransactionFee) => applicationTransactionFee.transactionCode
  )
  applicationTransactionFees: ApplicationTransactionFee[];

  @OneToMany(
    () => MerchantTransactionFee,
    (merchantTransactionFee) => merchantTransactionFee.transactionCode
  )
  merchantTransactionFees: MerchantTransactionFee[];

  @OneToMany(
    () => TransactionCodeDetail,
    (transactionCodeDetail) => transactionCodeDetail.transactionCode
  )
  transactionCodeDetails: TransactionCodeDetail[];

  @OneToMany(
    () => TransactionCodeFeeTpay,
    (transactionCodeFeeTpay) => transactionCodeFeeTpay.transactionCode
  )
  transactionCodeFeeTpays: TransactionCodeFeeTpay[];

  @OneToMany(
    () => TransactionFee,
    (transactionFee) => transactionFee.transactionCode
  )
  transactionFees: TransactionFee[];

  @OneToMany(
    () => TransactionHeader,
    (transactionHeader) => transactionHeader.transactionCode
  )
  transactionHeaders: TransactionHeader[];

  @OneToMany(
    () => TransactionSave,
    (transactionSave) => transactionSave.transactionCode
  )
  transactionSaves: TransactionSave[];

  @OneToMany(
    () => WalletLinkedAccounts,
    (walletLinkedAccounts) => walletLinkedAccounts.transactionCode
  )
  walletLinkedAccounts: WalletLinkedAccounts[];
}
