import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { AggregatorInquiry } from "./aggregator.inquiry.entity";
import { Institution } from "./institution.entity";
import { Aggregator } from "./aggregator.entity";

@Index("PK_AggregatorTrails", ["id"], { unique: true })
@Entity("AggregatorTrails", { schema: "dbo" })
export class AggregatorTrails {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("int", { name: "ServiceFee", nullable: true })
  serviceFee: number | null;

  @Column("int", { name: "TotalServiceFee", nullable: true })
  totalServiceFee: number | null;

  @Column("varchar", {
    name: "ThirdPartyReferenceNumber",
    nullable: true,
    length: 50,
  })
  thirdPartyReferenceNumber: string | null;

  @Column("varchar", { name: "Purpose", nullable: true, length: 150 })
  purpose: string | null;

  @Column("varchar", { name: "InquireStatusCode", nullable: true, length: 50 })
  inquireStatusCode: string | null;

  @Column("text", { name: "Reason", nullable: true })
  reason: string | null;

  @Column("datetime", { name: "DateTimeInquire", nullable: true })
  dateTimeInquire: Date | null;

  @Column("varchar", {
    name: "CreatePaymentStatusCode",
    nullable: true,
    length: 50,
  })
  createPaymentStatusCode: string | null;

  @Column("text", { name: "CreatePaymentResponse", nullable: true })
  createPaymentResponse: string | null;

  @Column("datetime", { name: "CreatePaymentDateTime", nullable: true })
  createPaymentDateTime: Date | null;

  @OneToMany(
    () => AggregatorInquiry,
    (aggregatorInquiry) => aggregatorInquiry.aggregatorTrails
  )
  aggregatorInquiries: AggregatorInquiry[];

  @ManyToOne(() => Institution, (institution) => institution.aggregatorTrails)
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(() => Aggregator, (aggregator) => aggregator.aggregatorTrails)
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "id" }])
  aggregator: Aggregator;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;
}
