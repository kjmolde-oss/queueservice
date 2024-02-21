import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { AggregatorTrails } from "./aggregator.trails.entity";
import { Biller } from "./biller.entity";
import { Brand } from "./brand.entity";
import { InstitutionType } from "./institution.type.entity";
import { InstitutionAggregator } from "./institution.aggregator.entity";
import { InstitutionAggregatorFeeDividend } from "./institution.aggregator.fee.dividend.entity";
import { InstitutionQrPh } from "./institution.qrph.entity";
import { OverTheCounter } from "./over.the.counter.entity";
import { PaymentMethod } from "./payment.method.entity";
import { PaymePaymentMethod } from "./payme.payment.method.entity";
import { PersonLinkedAccount } from "./person.linked.account.entity";
import { TransactionFee } from "./transaction.fee.entity";

@Index("PK_institution", ["institutionId"], { unique: true })
@Index("searchBillerName", ["name"], {})
@Entity("Institution", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Institution {
  @PrimaryGeneratedColumn({ type: "int", name: "InstitutionID" })
  institutionId: number;

  @Column("varchar", { name: "InstitutionCode", nullable: true, length: 100 })
  institutionCode: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 200 })
  name: string | null;

  @Column("varchar", { name: "BIC", nullable: true, length: 11 })
  bic: string | null;

  @Column("varchar", { name: "BRSTN", nullable: true, length: 9 })
  brstn: string | null;

  @Column("tinyint", { name: "IsActive", nullable: true })
  isActive: number | null;

  @Column("tinyint", {
    name: "IsInstapayAvailable",
    nullable: true,
    default: () => "(0)",
  })
  isInstapayAvailable: number | null;

  @Column("tinyint", {
    name: "IsSending",
    nullable: true,
    default: () => "(0)",
  })
  isSending: number | null;

  @Column("tinyint", {
    name: "IsReceiving",
    nullable: true,
    default: () => "(0)",
  })
  isReceiving: number | null;

  /*
  @OneToMany(
    () => AggregatorTrails,
    (aggregatorTrails) => aggregatorTrails.institution
  )
  aggregatorTrails: AggregatorTrails[];
  */

  @OneToOne(() => Biller, (billerEntity) => billerEntity.institution)
  biller: Biller;

  @OneToMany(() => Brand, (brand) => brand.institution)
  brands: Brand[];

  @ManyToOne(
    () => InstitutionType,
    (institutionType) => institutionType.institutions
  )
  @JoinColumn([
    { name: "InstitutionTypeId", referencedColumnName: "institutionTypeId" },
  ])
  institutionType: InstitutionType;

  @OneToMany(
    () => InstitutionAggregator,
    (institutionAggregator) => institutionAggregator.institution
  )
  institutionAggregators: InstitutionAggregator[];

  @OneToMany(
    () => InstitutionAggregatorFeeDividend,
    (institutionAggregatorFeeDividend) =>
      institutionAggregatorFeeDividend.institution
  )
  institutionAggregatorFeeDividends: InstitutionAggregatorFeeDividend[];

  @OneToMany(
    () => InstitutionQrPh,
    (institutionQrPh) => institutionQrPh.institution
  )
  institutionQrPhs: InstitutionQrPh[];

  @OneToMany(
    () => OverTheCounter,
    (overTheCounter) => overTheCounter.institution
  )
  overTheCounters: OverTheCounter[];

  @OneToMany(() => PaymentMethod, (paymentMethod) => paymentMethod.institution)
  paymentMethods: PaymentMethod[];

  @OneToMany(
    () => PaymePaymentMethod,
    (paymePaymentMethod) => paymePaymentMethod.institution
  )
  paymePaymentMethods: PaymePaymentMethod[];

  @OneToMany(
    () => PersonLinkedAccount,
    (personLinkedAccount) => personLinkedAccount.institution
  )
  personLinkedAccounts: PersonLinkedAccount[];

  @OneToMany(
    () => TransactionFee,
    (transactionFee) => transactionFee.institution
  )
  transactionFees: TransactionFee[];
}
