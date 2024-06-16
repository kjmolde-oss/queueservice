import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BillerAttributes } from "./biller.attributes.entity";

@Index("PK_BillerAttributeOption", ["id"], { unique: true })
@Entity("BillerAttributeOption", { schema: "dbo" })
export class BillerAttributeOption {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Value", nullable: true, length: 255 })
  value: string | null;

  @Column("varchar", { name: "Key", nullable: true, length: 255 })
  key: string | null;

  @Column("bigint", { name: "ChildAttributeID", nullable: true })
  childAttributeId: string | null;

  @ManyToOne(
    () => BillerAttributes,
    (billerAttributes) => billerAttributes.billerAttributeOptions
  )
  @JoinColumn([{ name: "BillerAttributeID", referencedColumnName: "id" }])
  billerAttribute: BillerAttributes;

  @Column("bigint", { name: "BillerAttributeID", nullable: true })
  billerAttributeId: number | null;
}
