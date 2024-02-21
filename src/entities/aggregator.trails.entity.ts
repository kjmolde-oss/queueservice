import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { AggregatorInquiry } from "./aggregator.inquiry.enity";
import { Aggregator } from "./aggregator.entity";
import { Institution } from "./institution.entity";

@Index("PK_AggregatorTrails", ["aggregatorTrailsId"], { unique: true })
@Entity("AggregatorTrails", { schema: "dbo", database: "TraxionPayCoreDB" })
export class AggregatorTrails {
  @PrimaryGeneratedColumn({ type: "int", name: "AggregatorTrailsID" })
  aggregatorTrailsId: number;

  @Column("money", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("money", { name: "ServiceFee", nullable: true })
  serviceFee: number | null;

  @Column("money", { name: "TotalServiceFee", nullable: true })
  totalServiceFee: number | null;

  @Column("varchar", {
    name: "ThirdPartyReferenceNumber",
    nullable: true,
    length: 50,
  })
  thirdPartyReferenceNumber: string | null;

  @Column("int", { name: "Purpose", nullable: true, default: () => "(0)" })
  purpose: number | null;

  @Column("varchar", { name: "InquireStatusCode", nullable: true, length: 5 })
  inquireStatusCode: string | null;

  @Column("text", { name: "Reason", nullable: true })
  reason: string | null;

  @Column("datetime", { name: "DateTimeInquire", nullable: true })
  dateTimeInquire: Date | null;

  @Column("varchar", {
    name: "CreatePaymentStatusCode",
    nullable: true,
    length: 5,
  })
  createPaymentStatusCode: string | null;

  @Column("nvarchar", { name: "CreatePaymentResponse", nullable: true })
  createPaymentResponse: string | null;

  @Column("datetime", { name: "CreatePaymentDatetime", nullable: true })
  createPaymentDatetime: Date | null;

  /*
  @OneToMany(
    () => AggregatorInquiry,
    (aggregatorInquiry) => aggregatorInquiry.aggregatorTrails
  )
  aggregatorInquiries: AggregatorInquiry[];

  @ManyToOne(() => Aggregator, (aggregator) => aggregator.aggregatorTrails)
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "aggregatorId" }])
  aggregator: Aggregator;

  @ManyToOne(() => Institution, (institution) => institution.aggregatorTrails)
  @JoinColumn([
    { name: "InstitutionID", referencedColumnName: "institutionId" },
  ])
  institution: Institution;
  */
}
