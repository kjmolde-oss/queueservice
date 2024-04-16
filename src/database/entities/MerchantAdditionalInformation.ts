import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantAdditionalInformation_pkey", ["id"], { unique: true })
@Entity("MerchantAdditionalInformation", { schema: "public" })
export class MerchantAdditionalInformation {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("character varying", {
    name: "CompanyPosition",
    nullable: true,
    length: 200,
  })
  companyPosition: string | null;

  @Column("character varying", {
    name: "DoingBusinessAs",
    nullable: true,
    length: 255,
  })
  doingBusinessAs: string | null;

  @Column("character varying", {
    name: "ProductDescription",
    nullable: true,
    length: 255,
  })
  productDescription: string | null;
}
