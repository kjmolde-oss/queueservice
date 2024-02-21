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
import { BillerCategory } from "./biller.category.entity";
import { Institution } from "./institution.entity";
import { BillerAttributes } from "./biller.attributes.entity";
import { MerchantBiller } from "./merchant.biller.entity";

@Index("IX_Biller", ["institutionId"], { unique: true })
@Index("PK_biller", ["billerId"], { unique: true })
@Entity("Biller", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Biller {
  @PrimaryGeneratedColumn({ type: "int", name: "BillerID" })
  billerId: number;

  @Column("int", { name: "InstitutionID", nullable: true, unique: true })
  institutionId: number | null;

  @Column("int", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @ManyToOne(() => BillerCategory, (billerCategory) => billerCategory.billers)
  @JoinColumn([
    { name: "BillerCategoryID", referencedColumnName: "billerCategoryId" },
  ])
  billerCategory: BillerCategory;

  @OneToOne(() => Institution, (institution) => institution.biller)
  @JoinColumn([
    { name: "InstitutionID", referencedColumnName: "institutionId" },
  ])
  institution: Institution;

  @OneToMany(
    () => BillerAttributes,
    (billerAttributes) => billerAttributes.biller
  )
  billerAttributes: BillerAttributes[];

  @OneToOne(
    () => MerchantBiller,
    (merchantBiller) => merchantBiller.institution
  )
  merchantBiller: MerchantBiller;
  
}
