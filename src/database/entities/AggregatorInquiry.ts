import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("AggregatorInquiry_pkey", ["id"], { unique: true })
@Entity("AggregatorInquiry", { schema: "public" })
export class AggregatorInquiry {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "AggregatorTrailsID", nullable: true })
  aggregatorTrailsId: string | null;

  @Column("character varying", {
    name: "AggregatorReferenceNumber",
    nullable: true,
    length: 255,
  })
  aggregatorReferenceNumber: string | null;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: string | null;

  @Column("character varying", {
    name: "AccountNumber",
    nullable: true,
    length: 255,
  })
  accountNumber: string | null;

  @Column("character", { name: "Source", nullable: true, length: 3 })
  source: string | null;

  @Column("character varying", {
    name: "ValidationNumber",
    nullable: true,
    length: 255,
  })
  validationNumber: string | null;

  @Column("text", { name: "BillerAttributes", nullable: true })
  billerAttributes: string | null;

  @Column("text", { name: "Data", nullable: true })
  data: string | null;

  @Column("text", { name: "ResponseData", nullable: true })
  responseData: string | null;

  @Column("time without time zone", {
    name: "DATETIMECreatedUTC",
    nullable: true,
  })
  datetimeCreatedUtc: string | null;
}
