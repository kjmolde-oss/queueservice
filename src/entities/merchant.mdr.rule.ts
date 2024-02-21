import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { MerchantMdr } from "./merchant.mdr.entity";

@Index("PK_MerchantMDRRule_1", ["merchantMdrRuleId"], { unique: true })
@Entity("MerchantMDRRule", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantMdrRule {
  @PrimaryGeneratedColumn({ type: "int", name: "MerchantMDRRuleID" })
  merchantMdrRuleId: number;

  @Column("int", { name: "Start", nullable: true })
  start: number | null;

  @Column("int", { name: "End", nullable: true })
  end: number | null;

  @Column("tinyint", { name: "MDRUsed", nullable: true, default: () => "(2)" })
  mdrUsed: number | null;

  @Column("decimal", {
    name: "CustomMDR",
    nullable: true,
    precision: 16,
    scale: 4,
  })
  customMdr: number | null;

  @Column("decimal", {
    name: "MainMDR",
    nullable: true,
    precision: 16,
    scale: 4,
  })
  mainMdr: number | null;

  @Column("tinyint", { name: "Status", nullable: true })
  status: number | null;

  /*
  @ManyToOne(() => MerchantMdr, (merchantMdr) => merchantMdr.merchantMdrRules)
  @JoinColumn([
    { name: "MerchantMDRID", referencedColumnName: "merchantMdrid" },
  ])
  merchantMdr: MerchantMdr;
  */
}
