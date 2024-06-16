import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BrandAttributes } from "./brand.attributes.entity";

@Index("PK_BrandAttributeOption", ["id"], { unique: true })
@Entity("BrandAttributeOption", { schema: "dbo" })
export class BrandAttributeOption {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Value", nullable: true, length: 255 })
  value: string | null;

  @Column("varchar", { name: "Key", nullable: true, length: 255 })
  key: string | null;

  @Column("bigint", { name: "ChildAttributeID", nullable: true })
  childAttributeId: string | null;

  @ManyToOne(
    () => BrandAttributes,
    (brandAttributes) => brandAttributes.brandAttributeOptions
  )
  @JoinColumn([{ name: "BrandAttributeID", referencedColumnName: "id" }])
  brandAttribute: BrandAttributes;

  @Column("bigint", { name: "BrandAttributeID", nullable: true })
  brandAttributeId: number | null;
}
