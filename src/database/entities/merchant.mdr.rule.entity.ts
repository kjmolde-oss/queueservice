import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { MerchantMdr } from "./merchant.mdr.entity";

@Index("PK_MerchantMDRRule", ["id"], { unique: true })
@Entity("MerchantMDRRule", { schema: "dbo" })
export class MerchantMdrRule {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "Start", nullable: true })
  start: number | null;

  @Column("int", { name: "End", nullable: true })
  end: number | null;

  @Column("int", { name: "MDRUsed", nullable: true })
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

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @ManyToOne(() => MerchantMdr, (merchantMdr) => merchantMdr.merchantMdrRules)
  @JoinColumn([{ name: "MerchantMDRID", referencedColumnName: "id" }])
  merchantMdr: MerchantMdr;

  @Column("bigint", { name: "MerchantMDRID", nullable: true })
  merchantMdrId: number | null;
}
