import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ApplicationLogs_pkey", ["id"], { unique: true })
@Entity("ApplicationLogs", { schema: "public" })
export class ApplicationLogs {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("text", { name: "Message", nullable: true })
  message: string | null;

  @Column("text", { name: "Level", nullable: true })
  level: string | null;

  @Column("text", { name: "Exception", nullable: true })
  exception: string | null;

  @Column("text", { name: "LogEvent", nullable: true })
  logEvent: string | null;

  @Column("character varying", {
    name: "ServiceName",
    nullable: true,
    length: 250,
  })
  serviceName: string | null;

  @Column("character varying", {
    name: "HostName",
    nullable: true,
    length: 250,
  })
  hostName: string | null;

  @Column("character varying", { name: "Context", nullable: true, length: 250 })
  context: string | null;

  @Column("uuid", { name: "CorrelationId", nullable: true })
  correlationId: string | null;

  @Column("character varying", {
    name: "TransactionId",
    nullable: true,
    length: 250,
  })
  transactionId: string | null;

  @Column("timestamp with time zone", { name: "TimeStamp", nullable: true })
  timeStamp: Date | null;
}
