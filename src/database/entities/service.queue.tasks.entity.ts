import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from "typeorm";

@Index("PK_ServiceQueueTasks", ["id"], { unique: true })
@Entity("ServiceQueueTasks", { schema: "dbo" })
export class ServiceQueueTasks {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", {
    name: "JobID",
    nullable: true,
    length: 150,
  })
  jobId: string | null;

  @Column("varchar", {
    name: "TransactionID",
    nullable: true,
    length: 150,
  })
  transactionId: string | null;

  @Column("smallint", { name: "Status" })
  status: number | null; 

  @Column("text", { name: "Payload", nullable: true })
  payload: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;
}
