import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("AggregatorTrails_pkey", ["id"], { unique: true })
@Entity("AggregatorTrails", { schema: "public" })
export class AggregatorTrails {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: string | null;

  @Column("integer", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("integer", { name: "ServiceFee", nullable: true })
  serviceFee: number | null;

  @Column("integer", { name: "TotalServiceFee", nullable: true })
  totalServiceFee: number | null;

  @Column("character varying", {
    name: "ThirdPartyReferenceNumber",
    nullable: true,
    length: 50,
  })
  thirdPartyReferenceNumber: string | null;

  @Column("character varying", { name: "Purpose", nullable: true, length: 150 })
  purpose: string | null;

  @Column("character varying", {
    name: "InquireStatusCode",
    nullable: true,
    length: 5,
  })
  inquireStatusCode: string | null;

  @Column("text", { name: "Reason", nullable: true })
  reason: string | null;

  @Column("time without time zone", { name: "DATETIMEInquire", nullable: true })
  datetimeInquire: string | null;

  @Column("character varying", {
    name: "CreatePaymentStatusCode",
    nullable: true,
    length: 5,
  })
  createPaymentStatusCode: string | null;

  @Column("text", { name: "CreatePaymentResponse", nullable: true })
  createPaymentResponse: string | null;

  @Column("time without time zone", {
    name: "CreatePaymentDATETIME",
    nullable: true,
  })
  createPaymentDatetime: string | null;
}
