import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BillerAttributes_pkey", ["id"], { unique: true })
@Entity("BillerAttributes", { schema: "public" })
export class BillerAttributes {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "BillerID", nullable: true })
  billerId: string | null;

  @Column("character varying", {
    name: "Attribute",
    nullable: true,
    length: 150,
  })
  attribute: string | null;

  @Column("character varying", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 250,
  })
  description: string | null;

  @Column("bigint", { name: "TriggersARule", nullable: true })
  triggersARule: string | null;

  @Column("bigint", { name: "ConditionToSatisfy", nullable: true })
  conditionToSatisfy: string | null;

  @Column("boolean", { name: "IsChildAttribute", nullable: true })
  isChildAttribute: boolean | null;

  @Column("boolean", { name: "IsMultiplePayment", nullable: true })
  isMultiplePayment: boolean | null;

  @Column("integer", { name: "DataType", nullable: true })
  dataType: number | null;

  @Column("boolean", { name: "IsRequired", nullable: true })
  isRequired: boolean | null;

  @Column("integer", { name: "InputType", nullable: true })
  inputType: number | null;

  @Column("integer", { name: "SubID", nullable: true })
  subId: number | null;
}
