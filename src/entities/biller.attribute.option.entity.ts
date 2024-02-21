import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BillerAttributes } from "./biller.attributes.entity";

@Entity("BillerAttributeOption", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BillerAttributeOption {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("varchar", { name: "Value", nullable: true, length: 300 })
  value: string | null;

  @Column("varchar", { name: "Key", nullable: true, length: 300 })
  key: string | null;

  @Column("int", { name: "ChildAttributeID", nullable: true })
  childAttributeId: number | null;

  @ManyToOne(
    () => BillerAttributes,
    (billerAttributes) => billerAttributes.billerAttributeOptions
  )
  @JoinColumn([
    { name: "BillerAttributeID", referencedColumnName: "billerAttributeId" },
  ])
  billerAttribute: BillerAttributes;
}
