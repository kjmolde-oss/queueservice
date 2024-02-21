import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { AggregatorTrails } from "./aggregator.trails.entity";

@Index("PK_ThirdPartyInquiry", ["aggregatorInquiryId"], { unique: true })
@Entity("AggregatorInquiry", { schema: "dbo", database: "TraxionPayCoreDB" })
export class AggregatorInquiry {
  @PrimaryGeneratedColumn({ type: "int", name: "AggregatorInquiryID" })
  aggregatorInquiryId: number;

  @Column("varchar", {
    name: "AggregatorReferenceNumber",
    nullable: true,
    length: 50,
  })
  aggregatorReferenceNumber: string | null;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: string | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 120 })
  accountNumber: string | null;

  @Column("char", { name: "Source", nullable: true, length: 3 })
  source: string | null;

  @Column("varchar", { name: "ValidationNumber", nullable: true, length: 200 })
  validationNumber: string | null;

  @Column("nvarchar", { name: "BillerAttributes", nullable: true })
  billerAttributes: string | null;

  @Column("nvarchar", { name: "Data", nullable: true })
  data: string | null;

  @Column("nvarchar", { name: "ResponseData", nullable: true })
  responseData: string | null;

  @Column("datetime", {
    name: "DateTimeCreatedUTC",
    nullable: true,
    default: () => "getdate()",
  })
  dateTimeCreatedUtc: Date | null;

  /*
  @ManyToOne(
    () => AggregatorTrails,
    (aggregatorTrails) => aggregatorTrails.aggregatorInquiries
  )
  @JoinColumn([
    { name: "AggregatorTrailsID", referencedColumnName: "aggregatorTrailsId" },
  ])
  aggregatorTrails: AggregatorTrails;
  */
}
