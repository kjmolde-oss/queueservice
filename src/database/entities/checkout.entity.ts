import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Application } from "./application.entity";

@Index("PK_CheckOut", ["id"], { unique: true })
@Entity("CheckOut", { schema: "dbo" })
export class CheckOut {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "ReferenceNumber", nullable: true, length: 150 })
  referenceNumber: string | null;

  @Column("varchar", {
    name: "RequestingReferenceNumber",
    nullable: true,
    length: 255,
  })
  requestingReferenceNumber: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("bigint", { name: "Type", nullable: true })
  type: string | null;

  @Column("int", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("varchar", {
    name: "ReceiverWalletCode",
    nullable: true,
    length: 150,
  })
  receiverWalletCode: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("varchar", { name: "SenderWalletCode", nullable: true, length: 150 })
  senderWalletCode: string | null;

  @Column("varchar", {
    name: "TransactionReferenceNumber",
    nullable: true,
    length: 150,
  })
  transactionReferenceNumber: string | null;

  @ManyToOne(() => Application, (application) => application.checkOuts)
  @JoinColumn([{ name: "ApplicationID", referencedColumnName: "id" }])
  application: Application;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;
}
