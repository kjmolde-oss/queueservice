import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { CustomReport } from "./custom.report.entity";
import { Person } from "./person.entity";
import { Industry } from "./industry.entity";
import { MerchantType } from "./merchant.type.entity";
import { BusinessType } from "./business.type.entity";
import { MerchantIntegration } from "./merchant.integration.entity";
import { MerchantAdditionalInformation } from "./merchant.additional.information.entity";
import { MerchantApiCredential } from "./merchant.api.credential.entity";
import { MerchantBranding } from "./merchant.branding.entity";
import { MerchantBusinessRule } from "./merchant.business.rule.entity";
import { MerchantCooperative } from "./merchant.cooperative.entity";
import { MerchantInstitution } from "./merchant.institution.entity";
import { MerchantMdr } from "./merchant.mdr.entity";
import { MerchantPayoutBank } from "./merchant.payout.bank.entity";
import { MerchantSubmittedRequirement } from "./merchant.submitted.requirement.entity";
import { MerchantUser } from "./merchant.user.entity";
import { MerchantWallet } from "./merchant.wallet.entity";
import { SettlementBank } from "./settlement.bank.entity";
import { UploadedFile } from "./uploaded.file.entity";

@Index("IX_business", ["merchantCode"], { unique: true })
@Index("IX_Merchant_PersonID", ["personId"], {})
@Index("ix_MerchantCode_PersonID", ["merchantCode", "personId"], {})
@Index("PK_business", ["merchantId"], { unique: true })
@Entity("Merchant", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Merchant {
  @PrimaryGeneratedColumn({ type: "int", name: "MerchantID" })
  merchantId: number;

  @Column("varchar", {
    name: "MerchantCode",
    nullable: true,
    unique: true,
    length: 20,
  })
  merchantCode: string | null;

  @Column("int", { name: "PersonID", nullable: true })
  personId: number | null;

  @Column("varchar", { name: "BusinessName", nullable: true, length: 255 })
  businessName: string | null;

  @Column("varchar", { name: "BusinessNameAlias", nullable: true, length: 100 })
  businessNameAlias: string | null;

  @Column("datetime", { name: "DateOfIncorporation", nullable: true })
  dateOfIncorporation: Date | null;

  @Column("varchar", { name: "WebsiteURL", nullable: true, length: 255 })
  websiteUrl: string | null;

  @Column("varchar", { name: "RedirectURL", nullable: true, length: 255 })
  redirectUrl: string | null;

  @Column("nvarchar", { name: "Address1", nullable: true, length: 4000 })
  address1: string | null;

  @Column("nvarchar", { name: "Address2", nullable: true, length: 4000 })
  address2: string | null;

  @Column("int", { name: "CityID", nullable: true })
  cityId: number | null;

  @Column("varchar", { name: "ZipCode", nullable: true, length: 5 })
  zipCode: string | null;

  @Column("tinyint", { name: "IsActive", nullable: true })
  isActive: number | null;

  @Column("tinyint", { name: "IsApproved", nullable: true })
  isApproved: number | null;

  @Column("tinyint", { name: "Status", nullable: true })
  status: number | null;

  @Column("int", { name: "CreditLimit", nullable: true })
  creditLimit: number | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 1 })
  remarks: string | null;

  @Column("int", { name: "IsBulkDisburse", nullable: true })
  isBulkDisburse: number | null;

  @Column("int", {
    name: "VersionNumber",
    nullable: true,
    default: () => "(1)",
  })
  versionNumber: number | null;

  @Column("varchar", { name: "PaymeSlug", nullable: true, length: 255 })
  paymeSlug: string | null;

  @OneToMany(() => CustomReport, (customReport) => customReport.merchant)
  customReports: CustomReport[];

  @ManyToOne(() => Person, (person) => person.merchants)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;

  @ManyToOne(() => Industry, (industry) => industry.merchants)
  @JoinColumn([{ name: "IndustryID", referencedColumnName: "industryId" }])
  industry: Industry;

  @ManyToOne(() => MerchantType, (merchantType) => merchantType.merchants)
  @JoinColumn([
    { name: "MerchantTypeID", referencedColumnName: "merchantTypeId" },
  ])
  merchantType: MerchantType;

  @ManyToOne(() => BusinessType, (businessType) => businessType.merchants)
  @JoinColumn([
    { name: "BusinessTypeID", referencedColumnName: "businessTypeId" },
  ])
  businessType: BusinessType;

  @ManyToOne(
    () => MerchantIntegration,
    (merchantIntegration) => merchantIntegration.merchants
  )
  @JoinColumn([
    {
      name: "MerchantIntegrationID",
      referencedColumnName: "merchantIntegrationId",
    },
  ])
  merchantIntegration: MerchantIntegration;

  @OneToMany(
    () => MerchantAdditionalInformation,
    (merchantAdditionalInformation) => merchantAdditionalInformation.merchant
  )
  merchantAdditionalInformations: MerchantAdditionalInformation[];

  @OneToMany(
    () => MerchantApiCredential,
    (merchantApiCredential) => merchantApiCredential.merchant
  )
  merchantApiCredentials: MerchantApiCredential[];

  @OneToMany(
    () => MerchantBranding,
    (merchantBranding) => merchantBranding.merchant
  )
  merchantBrandings: MerchantBranding[];

  @OneToMany(
    () => MerchantBusinessRule,
    (merchantBusinessRule) => merchantBusinessRule.merchant
  )
  merchantBusinessRules: MerchantBusinessRule[];

  @OneToMany(
    () => MerchantCooperative,
    (merchantCooperative) => merchantCooperative.merchant
  )
  merchantCooperatives: MerchantCooperative[];

  @OneToMany(
    () => MerchantInstitution,
    (merchantInstitution) => merchantInstitution.merchant
  )
  merchantInstitutions: MerchantInstitution[];

  @OneToMany(() => MerchantMdr, (merchantMdr) => merchantMdr.merchant)
  merchantMdrs: MerchantMdr[];

  @OneToMany(
    () => MerchantPayoutBank,
    (merchantPayoutBank) => merchantPayoutBank.merchant
  )
  merchantPayoutBanks: MerchantPayoutBank[];

  @OneToMany(
    () => MerchantSubmittedRequirement,
    (merchantSubmittedRequirement) => merchantSubmittedRequirement.merchant
  )
  merchantSubmittedRequirements: MerchantSubmittedRequirement[];

  @OneToMany(() => MerchantUser, (merchantUser) => merchantUser.merchant)
  merchantUsers: MerchantUser[];

  @OneToMany(() => MerchantWallet, (merchantWallet) => merchantWallet.merchant)
  merchantWallets: MerchantWallet[];

  @OneToMany(() => SettlementBank, (settlementBank) => settlementBank.merchant)
  settlementBanks: SettlementBank[];

  @OneToMany(() => UploadedFile, (uploadedFile) => uploadedFile.merchant)
  uploadedFiles: UploadedFile[];
}
