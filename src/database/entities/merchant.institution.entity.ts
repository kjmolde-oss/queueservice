import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";
import { Institution } from "./institution.entity";

@Index("PK_MerchantInstitution", ["id"], { unique: true })
@Entity("MerchantInstitution", { schema: "dbo" })
export class MerchantInstitution {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "CashFlow", nullable: true })
  cashFlow: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantInstitutions)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @ManyToOne(
    () => Institution,
    (institution) => institution.merchantInstitutions
  )
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  bayadCenterInquire(): any {}
}
