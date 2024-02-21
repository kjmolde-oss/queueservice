import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymeLinkTransactionData } from "./payme.link.transaction.data.entity";

@Index("PK_PaymeLinkPurpose", ["id"], { unique: true })
@Entity("PaymeLinkPurpose", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PaymeLinkPurpose {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("nvarchar", { name: "PurposeName", nullable: true, length: 100 })
  purposeName: string | null;

  @OneToMany(
    () => PaymeLinkTransactionData,
    (paymeLinkTransactionData) => paymeLinkTransactionData.paymePurpose
  )
  paymeLinkTransactionData: PaymeLinkTransactionData[];
}
