import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BillerAttributeOption } from "./biller.attribute.option.entity";
import { Biller } from "./biller.entity";

@Index("PK_BillerAttributes", ["id"], { unique: true })
@Entity("BillerAttributes", { schema: "dbo" })
export class BillerAttributes {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Attribute", nullable: true, length: 150 })
  attribute: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 250 })
  description: string | null;

  @Column("bigint", { name: "TriggersARule", nullable: true })
  triggersARule: string | null;

  @Column("bigint", { name: "ConditionToSatisfy", nullable: true })
  conditionToSatisfy: string | null;

  @Column("bit", { name: "IsChildAttribute", nullable: true })
  isChildAttribute: boolean | null;

  @Column("bit", { name: "IsMultiplePayment", nullable: true })
  isMultiplePayment: boolean | null;

  @Column("int", { name: "DataType", nullable: true })
  dataType: number | null;

  @Column("bit", { name: "IsRequired", nullable: true })
  isRequired: boolean | null;

  @Column("int", { name: "InputType", nullable: true })
  inputType: number | null;

  @Column("int", { name: "SubID", nullable: true })
  subId: number | null;

  @OneToMany(
    () => BillerAttributeOption,
    (billerAttributeOption) => billerAttributeOption.billerAttribute
  )
  billerAttributeOptions: BillerAttributeOption[];

  @ManyToOne(() => Biller, (biller) => biller.billerAttributes)
  @JoinColumn([{ name: "BillerID", referencedColumnName: "id" }])
  biller: Biller;

  @Column("bigint", { name: "BillerID", nullable: true })
  billerId: number | null;
}
