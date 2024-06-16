import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Wallet } from "./wallet.entity";
import { AggregatorTrails } from "./aggregator.trails.entity";

@Index("PK_AggregatorInquiry", ["id"], { unique: true })
@Entity("AggregatorInquiry", { schema: "dbo" })
export class AggregatorInquiry {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", {
    name: "AggregatorReferenceNumber",
    nullable: true,
    length: 255,
  })
  aggregatorReferenceNumber: string | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 255 })
  accountNumber: string | null;

  @Column("char", { name: "Source", nullable: true, length: 3 })
  source: string | null;

  @Column("varchar", { name: "ValidationNumber", nullable: true, length: 255 })
  validationNumber: string | null;

  @Column("text", { name: "BillerAttributes", nullable: true })
  billerAttributes: string | null;

  @Column("text", { name: "Data", nullable: true })
  data: string | null;

  @Column("text", { name: "ResponseData", nullable: true })
  responseData: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @ManyToOne(
    () => AggregatorTrails,
    (aggregatorTrails) => aggregatorTrails.aggregatorInquiries
  )
  @JoinColumn([{ name: "AggregatorTrailsID", referencedColumnName: "id" }])
  aggregatorTrails: AggregatorTrails;

  @Column("bigint", { name: "AggregatorTrailsID", nullable: true })
  aggregatorTrailsId: number | null;

  @ManyToOne(() => Wallet, (wallet) => wallet.aggregatorInquiries)
  @JoinColumn([{ name: "WalletID", referencedColumnName: "id" }])
  wallet: Wallet;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: number | null;
}
