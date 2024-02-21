import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { PaymeLinkTransactionData } from "./payme.link.transaction.data.entity";

@Index("PK_PaymeLink", ["paymeLinkId"], { unique: true })
@Entity("PaymeLink", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PaymeLink {
  @PrimaryGeneratedColumn({ type: "int", name: "PaymeLinkID" })
  paymeLinkId: number;

  @Column("nvarchar", { name: "Description", nullable: true, length: 4000 })
  description: string | null;

  @Column("varchar", { name: "ReferenceNumber", nullable: true, length: 500 })
  referenceNumber: string | null;

  @Column("decimal", {
    name: "Amount",
    nullable: true,
    precision: 16,
    scale: 4,
  })
  amount: number | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("int", { name: "PaymeLinkStatus", nullable: true })
  paymeLinkStatus: number | null;

  @Column("date", { name: "Expiration", nullable: true })
  expiration: Date | null;

  @Column("varchar", { name: "Name", nullable: true, length: 128 })
  name: string | null;

  @Column("int", {
    name: "IsChargeConvenienceFee",
    nullable: true,
    default: () => "(0)",
  })
  isChargeConvenienceFee: number | null;

  @ManyToOne(() => Person, (person) => person.paymeLinks)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;

  @OneToMany(
    () => PaymeLinkTransactionData,
    (paymeLinkTransactionData) => paymeLinkTransactionData.paymeLink
  )
  paymeLinkTransactionData: PaymeLinkTransactionData[];
}
