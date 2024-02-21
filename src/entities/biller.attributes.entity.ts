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

@Index("PK_BillerAttributes", ["billerAttributeId"], { unique: true })
@Entity("BillerAttributes", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BillerAttributes {
  @PrimaryGeneratedColumn({ type: "int", name: "BillerAttributeID" })
  billerAttributeId: number;

  @Column("varchar", { name: "Attribute", nullable: true, length: 150 })
  attribute: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 250 })
  description: string | null;

  @Column("int", { name: "TriggersARule", nullable: true })
  triggersARule: number | null;

  @Column("int", { name: "ConditionToSatisfy", nullable: true })
  conditionToSatisfy: number | null;

  @Column("int", { name: "IsChildAttribute", nullable: true })
  isChildAttribute: number | null;

  @Column("int", { name: "IsMultiplePayment", nullable: true })
  isMultiplePayment: number | null;

  @Column("int", { name: "DataType", nullable: true })
  dataType: number | null;

  @Column("int", { name: "IsRequired", nullable: true, default: () => "(0)" })
  isRequired: number | null;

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
  @JoinColumn([{ name: "BillerID", referencedColumnName: "billerId" }])
  biller: Biller;
}
