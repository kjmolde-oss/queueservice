import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantPayoutBank_pkey", ["id"], { unique: true })
@Entity("MerchantPayoutBank", { schema: "public" })
export class MerchantPayoutBank {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("character varying", {
    name: "AccountName",
    nullable: true,
    length: 255,
  })
  accountName: string | null;

  @Column("character varying", {
    name: "AccountNumber",
    nullable: true,
    length: 100,
  })
  accountNumber: string | null;

  @Column("bigint", { name: "CreditLimit", nullable: true })
  creditLimit: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;
}
