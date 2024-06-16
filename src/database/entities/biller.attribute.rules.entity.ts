import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_BillerAttributeRules", ["id"], { unique: true })
@Entity("BillerAttributeRules", { schema: "dbo" })
export class BillerAttributeRules {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "ParentAttributeID", nullable: true })
  parentAttributeId: string | null;

  @Column("bigint", { name: "ChildAttributeID", nullable: true })
  childAttributeId: string | null;

  @Column("int", { name: "FloorAmount", nullable: true })
  floorAmount: number | null;

  @Column("int", { name: "CeilingAmount", nullable: true })
  ceilingAmount: number | null;
}
