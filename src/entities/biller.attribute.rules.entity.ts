import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("BillerAttributeRules", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BillerAttributeRules {
  @PrimaryGeneratedColumn({ type: "int", name: "BilerAttributeRuleID" })
  bilerAttributeRuleId: number;

  @Column("int", { name: "ParentAttributeID", nullable: true })
  parentAttributeId: number | null;

  @Column("int", { name: "ChildAttributeID", nullable: true })
  childAttributeId: number | null;

  @Column("decimal", {
    name: "FloorAmount",
    nullable: true,
    precision: 10,
    scale: 2,
  })
  floorAmount: number | null;

  @Column("decimal", {
    name: "CeilingAmount",
    nullable: true,
    precision: 10,
    scale: 2,
  })
  ceilingAmount: number | null;
}
