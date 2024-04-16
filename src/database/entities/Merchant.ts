import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Merchant_pkey", ["id"], { unique: true })
@Entity("Merchant", { schema: "public" })
export class Merchant {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "MerchantCode",
    nullable: true,
    length: 255,
  })
  merchantCode: string | null;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("character varying", {
    name: "BusinessName",
    nullable: true,
    length: 255,
  })
  businessName: string | null;

  @Column("character varying", {
    name: "BusinessNameAlias",
    nullable: true,
    length: 100,
  })
  businessNameAlias: string | null;

  @Column("bigint", { name: "BusinessTypeID", nullable: true })
  businessTypeId: string | null;

  @Column("bigint", { name: "MerchantTypeID", nullable: true })
  merchantTypeId: string | null;

  @Column("bigint", { name: "IndustryID", nullable: true })
  industryId: string | null;

  @Column("date", { name: "DateOfIncorporation", nullable: true })
  dateOfIncorporation: string | null;

  @Column("character varying", {
    name: "WebsiteURL",
    nullable: true,
    length: 255,
  })
  websiteUrl: string | null;

  @Column("character varying", {
    name: "RedirectURL",
    nullable: true,
    length: 255,
  })
  redirectUrl: string | null;

  @Column("character varying", {
    name: "Address1",
    nullable: true,
    length: 255,
  })
  address1: string | null;

  @Column("character varying", {
    name: "Address2",
    nullable: true,
    length: 255,
  })
  address2: string | null;

  @Column("bigint", { name: "CityID", nullable: true })
  cityId: string | null;

  @Column("character varying", { name: "ZipCode", nullable: true, length: 5 })
  zipCode: string | null;

  @Column("boolean", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @Column("boolean", { name: "IsApproved", nullable: true })
  isApproved: boolean | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;

  @Column("integer", { name: "CreditLimit", nullable: true })
  creditLimit: number | null;

  @Column("character varying", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;

  @Column("boolean", { name: "IsBulkDisburse", nullable: true })
  isBulkDisburse: boolean | null;

  @Column("bigint", { name: "MerchantIntegrationID", nullable: true })
  merchantIntegrationId: string | null;

  @Column("integer", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;

  @Column("character varying", {
    name: "PaymeSlug",
    nullable: true,
    length: 255,
  })
  paymeSlug: string | null;
}
