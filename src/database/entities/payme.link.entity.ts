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

@Index("PK_PaymeLink", ["id"], { unique: true })
@Entity("PaymeLink", { schema: "dbo" })
export class PaymeLink {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("varchar", { name: "ReferenceNumber", nullable: true, length: 255 })
  referenceNumber: string | null;

  @Column("int", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("int", { name: "PaymeLinkStatus", nullable: true })
  paymeLinkStatus: number | null;

  @Column("datetime", { name: "Expiration", nullable: true })
  expiration: Date | null;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("bit", { name: "IsChargeConvenienceFee", nullable: true })
  isChargeConvenienceFee: boolean | null;

  @Column("text", { name: "QRPhRawString", nullable: true })
  qrPhRawString: string | null;

  @ManyToOne(() => Person, (person) => person.paymeLinks)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @OneToMany(
    () => PaymeLinkTransactionData,
    (paymeLinkTransactionData) => paymeLinkTransactionData.paymeLink
  )
  paymeLinkTransactionData: PaymeLinkTransactionData[];
}
