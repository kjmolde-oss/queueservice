import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";
import { MerchantRequirementPerBusinessType } from "./merchant.requirement.per.business.type.entity";

@Index("PK_BusinessType", ["id"], { unique: true })
@Entity("BusinessType", { schema: "dbo" })
export class BusinessType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @Column("int", { name: "ProcessType", nullable: true })
  processType: number | null;

  @OneToMany(() => Merchant, (merchant) => merchant.businessType)
  merchants: Merchant[];

  @OneToMany(
    () => MerchantRequirementPerBusinessType,
    (merchantRequirementPerBusinessType) =>
      merchantRequirementPerBusinessType.businessType
  )
  merchantRequirementPerBusinessTypes: MerchantRequirementPerBusinessType[];
}
