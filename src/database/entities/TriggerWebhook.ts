import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TriggerWebhook_pkey", ["id"], { unique: true })
@Entity("TriggerWebhook", { schema: "public" })
export class TriggerWebhook {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "ReferenceNumber",
    nullable: true,
    length: 120,
  })
  referenceNumber: string | null;

  @Column("text", { name: "JsonPayload", nullable: true })
  jsonPayload: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;

  @Column("integer", { name: "WebHookCounter", nullable: true })
  webHookCounter: number | null;
}
