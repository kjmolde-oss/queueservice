import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PaymeLink_pkey", ["id"], { unique: true })
@Entity("PaymeLink", { schema: "public" })
export class PaymeLink {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;

  @Column("character varying", {
    name: "ReferenceNumber",
    nullable: true,
    length: 255,
  })
  referenceNumber: string | null;

  @Column("integer", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("time without time zone", { name: "DATETIMECreated", nullable: true })
  datetimeCreated: string | null;

  @Column("integer", { name: "PaymeLinkStatus", nullable: true })
  paymeLinkStatus: number | null;

  @Column("time without time zone", { name: "Expiration", nullable: true })
  expiration: string | null;

  @Column("character varying", { name: "Name", nullable: true, length: 128 })
  name: string | null;

  @Column("boolean", { name: "IsChargeConvenienceFee", nullable: true })
  isChargeConvenienceFee: boolean | null;

  @Column("text", { name: "QRPhRawString", nullable: true })
  qrPhRawString: string | null;
}
