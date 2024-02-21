import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BrandAttributes } from "./brand.attributes.entity";

@Index("PK_BrandAttributeOption", ["brandAttributeOptionId"], { unique: true })
@Entity("BrandAttributeOption", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BrandAttributeOption {
  @PrimaryGeneratedColumn({ type: "int", name: "BrandAttributeOptionID" })
  brandAttributeOptionId: number;

  @Column("varchar", { name: "Value", nullable: true, length: 300 })
  value: string | null;

  @Column("varchar", { name: "Key", nullable: true, length: 300 })
  key: string | null;

  @Column("int", { name: "ChildAttributeID", nullable: true })
  childAttributeId: number | null;

  @ManyToOne(
    () => BrandAttributes,
    (brandAttributes) => brandAttributes.brandAttributeOptions
  )
  @JoinColumn([
    { name: "BrandAttributeID", referencedColumnName: "brandAttributeId" },
  ])
  brandAttribute: BrandAttributes;
}
