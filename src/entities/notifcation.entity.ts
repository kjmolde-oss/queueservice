import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("IX_Notification_Status", ["status"], {})
@Index("PK_Notifcation", ["notificationId"], { unique: true })
@Entity("Notifcation", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Notifcation {
  @PrimaryGeneratedColumn({ type: "int", name: "NotificationID" })
  notificationId: number;

  @Column("varchar", { name: "PersonCode", nullable: true, length: 128 })
  personCode: string | null;

  @Column("varchar", { name: "Title", nullable: true, length: 255 })
  title: string | null;

  @Column("nvarchar", { name: "Body", nullable: true })
  body: string | null;

  @Column("varchar", { name: "ApplicationName", nullable: true, length: 255 })
  applicationName: string | null;

  @Column("nvarchar", { name: "Image", nullable: true })
  image: string | null;

  @Column("nvarchar", { name: "Icon", nullable: true })
  icon: string | null;

  @Column("int", { name: "Status", nullable: true, default: () => "(0)" })
  status: number | null;

  @Column("datetime", { name: "Created_at", nullable: true })
  createdAt: Date | null;
}
