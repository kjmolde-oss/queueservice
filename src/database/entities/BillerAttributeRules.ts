import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BillerAttributeRules_pkey", ["id"], { unique: true })
@Entity("BillerAttributeRules", { schema: "public" })
export class BillerAttributeRules {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "ParentAttributeID", nullable: true })
  parentAttributeId: string | null;

  @Column("bigint", { name: "ChildAttributeID", nullable: true })
  childAttributeId: string | null;

  @Column("integer", { name: "FloorAmount", nullable: true })
  floorAmount: number | null;

  @Column("integer", { name: "CeilingAmount", nullable: true })
  ceilingAmount: number | null;
}
