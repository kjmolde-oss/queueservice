import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_Notifications", ["id"], { unique: true })
@Entity("Notifications", { schema: "dbo" })
export class Notifications {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  /**
   * Type can be message, error, success, warning
   **/
  @Column("varchar", { name: "Type", nullable: true, length: 15 })
  type: string | null;

  @Column("varchar", { name: "PersonCode", nullable: true, length: 50 })
  personCode: string | null;

  @Column("varchar", { name: "Title", nullable: true, length: 50 })
  title: string | null;

  @Column("varchar", { name: "Notification", nullable: true, length: 255 })
  notification: string | null;

  @Column("varchar", { name: "Attachment", nullable: true, length: 255 })
  attachment: string | null;

  @Column("text", { name: "Data", nullable: true })
  data: string | null;

  @Column("bit", { name: "IsRead", nullable: true })
  isRead: boolean | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;
}
