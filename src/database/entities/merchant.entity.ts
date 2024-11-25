import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { SettlementBank } from "./settlement.bank.entity";
import { TransactionFee } from "./transaction.fee.entity";
import { UploadedFile } from "./uploaded.file.entity";
import { Biller } from "./biller.entity";
import { CustomReport } from "./custom.report.entity";
import { EasyPadalaMessageQueue } from "./easy.padala.message.queue.entity";
import { BusinessType } from "./business.type.entity";
import { MerchantType } from "./merchant.type.entity";
import { Industry } from "./industry.entity";
import { MerchantBranding } from "./merchant.branding.entity";
import { MerchantBusinessRule } from "./merchant.business.rule.entity";
import { MerchantInfo } from "./merchant.info.entity";
import { MerchantInstitution } from "./merchant.institution.entity";
import { MerchantMdr } from "./merchant.mdr.entity";
import { MerchantSubmittedRequirement } from "./merchant.submitted.requirement.entity";
import { City } from "./city.entity";
import { User } from "./user.entity";
import { BulkDisbursement } from "./bulk.disbursement.entity";

@Index("PK_Merchant", ["id"], { unique: true })
@Entity("Merchant", { schema: "dbo" })
export class Merchant {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "MerchantCode", nullable: true, length: 150 })
  merchantCode: string | null;

  @Column("varchar", { name: "BusinessName", nullable: true, length: 255 })
  businessName: string | null;

  @Column("varchar", { name: "BusinessNameAlias", nullable: true, length: 255 })
  businessNameAlias: string | null;

  @Column("date", { name: "DateOfIncorporation", nullable: true })
  dateOfIncorporation: Date | null;

  @Column("varchar", { name: "WebsiteURL", nullable: true, length: 255 })
  websiteUrl: string | null;

  @Column("varchar", { name: "CashInWebhookURL", nullable: true, length: 255 })
  cashInWebhookURL: string | null;

  @Column("varchar", { name: "CashOutWebhookURL", nullable: true, length: 255 })
  cashOutWebhookURL: string | null;

  @Column("varchar", { name: "Address1", nullable: true, length: 255 })
  address1: string | null;

  @Column("varchar", { name: "Address2", nullable: true, length: 255 })
  address2: string | null;

  @Column("bigint", { name: "CityID", nullable: true })
  cityId: string | null;

  @Column("varchar", { name: "ZipCode", nullable: true, length: 5 })
  zipCode: string | null;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @Column("bit", { name: "IsApproved", nullable: true })
  isApproved: boolean | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("int", { name: "CreditLimit", nullable: true })
  creditLimit: number | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;

  @Column("bit", { name: "IsBulkDisburse", nullable: true })
  isBulkDisburse: boolean | null;

  @Column("int", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;

  @Column("varchar", { name: "PaymeSlug", nullable: true, length: 255 })
  paymeSlug: string | null;

  @Column("varchar", { name: "APIKey", nullable: true, length: 128 })
  apiKey: string | null;

  @Column("bit", { name: "APIKeyStatus", nullable: true })
  apiKeyStatus: boolean | null;

  @Column("varchar", { name: "CooperativeCode", nullable: true, length: 50 })
  cooperativeCode: string | null;

  @Column("bit", { name: "IsCBSActive", nullable: true })
  isCbsActive: boolean | null;

  @OneToMany(() => Biller, (biller) => biller.merchant)
  billers: Biller[];

  @OneToMany(() => CustomReport, (customReport) => customReport.merchant)
  customReports: CustomReport[];

  @OneToMany(
    () => EasyPadalaMessageQueue,
    (easyPadalaMessageQueue) => easyPadalaMessageQueue.merchant
  )
  easyPadalaMessageQueues: EasyPadalaMessageQueue[];

  @ManyToOne(() => City, (city) => city.merchants)
  @JoinColumn([{ name: "CityID", referencedColumnName: "id" }])
  city: City;

  @ManyToOne(() => Person, (person) => person.merchants)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @ManyToOne(() => User, (user) => user.merchants)
  @JoinColumn([{ name: "UserID", referencedColumnName: "id" }])
  user: User;

  @Column("bigint", { name: "UserID", nullable: true })
  userId: number | null;

  @ManyToOne(() => BusinessType, (businessType) => businessType.merchants)
  @JoinColumn([{ name: "BusinessTypeID", referencedColumnName: "id" }])
  businessType: BusinessType;

  @Column("bigint", { name: "BusinessTypeID", nullable: true })
  businessTypeId: number | null;

  @ManyToOne(() => MerchantType, (merchantType) => merchantType.merchants)
  @JoinColumn([{ name: "MerchantTypeID", referencedColumnName: "id" }])
  merchantType: MerchantType;

  @Column("bigint", { name: "MerchantTypeID", nullable: true })
  merchantTypeId: number | null;

  @ManyToOne(() => Industry, (industry) => industry.merchants)
  @JoinColumn([{ name: "IndustryID", referencedColumnName: "id" }])
  industry: Industry;

  @Column("bigint", { name: "IndustryID", nullable: true })
  industryId: number | null;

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

  @OneToMany(() => MerchantInfo, (merchantInfo) => merchantInfo.merchant)
  merchantInfos: MerchantInfo[];

  @OneToMany(
    () => MerchantInstitution,
    (merchantInstitution) => merchantInstitution.merchant
  )
  merchantInstitutions: MerchantInstitution[];

  @OneToMany(() => MerchantMdr, (merchantMdr) => merchantMdr.merchant)
  merchantMdrs: MerchantMdr[];

  @OneToMany(() => BulkDisbursement, (bulkDisbursement) => bulkDisbursement.merchant)
  bulkDisbursements: BulkDisbursement[];

  @OneToMany(
    () => MerchantSubmittedRequirement,
    (merchantSubmittedRequirement) => merchantSubmittedRequirement.merchant
  )
  merchantSubmittedRequirements: MerchantSubmittedRequirement[];

  @OneToMany(() => SettlementBank, (settlementBank) => settlementBank.merchant)
  settlementBanks: SettlementBank[];

  @OneToMany(() => TransactionFee, (transactionFee) => transactionFee.merchant)
  transactionFees: TransactionFee[];

  @OneToMany(() => UploadedFile, (uploadedFile) => uploadedFile.merchant)
  uploadedFiles: UploadedFile[];
}
