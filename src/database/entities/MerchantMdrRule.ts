import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantMDRRule_pkey", ["id"], { unique: true })
@Entity("MerchantMDRRule", { schema: "public" })
export class MerchantMdrRule {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantMDRID" })
  merchantMdrid: string;

  @Column("integer", { name: "Start", nullable: true })
  start: number | null;

  @Column("integer", { name: "End", nullable: true })
  end: number | null;

  @Column("integer", { name: "MDRUsed", nullable: true })
  mdrUsed: number | null;

  @Column("numeric", {
    name: "CustomMDR",
    nullable: true,
    precision: 16,
    scale: 4,
  })
  customMdr: string | null;

  @Column("numeric", {
    name: "MainMDR",
    nullable: true,
    precision: 16,
    scale: 4,
  })
  mainMdr: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;
}
