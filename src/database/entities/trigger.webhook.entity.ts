import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_TriggerWebhook", ["id"], { unique: true })
@Entity("TriggerWebhook", { schema: "dbo" })
export class TriggerWebhook {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "ReferenceNumber", nullable: true, length: 150 })
  referenceNumber: string | null;

  @Column("text", { name: "JsonPayload", nullable: true })
  jsonPayload: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("int", { name: "WebHookCounter", nullable: true })
  webHookCounter: number | null;
}
