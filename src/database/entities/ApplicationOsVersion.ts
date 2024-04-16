import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ApplicationOSVersion_pkey", ["id"], { unique: true })
@Entity("ApplicationOSVersion", { schema: "public" })
export class ApplicationOsVersion {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: string | null;

  @Column("integer", { name: "OperatingSystem", nullable: true })
  operatingSystem: number | null;

  @Column("integer", { name: "Major", nullable: true })
  major: number | null;

  @Column("integer", { name: "Minor", nullable: true })
  minor: number | null;

  @Column("integer", { name: "Patch", nullable: true })
  patch: number | null;

  @Column("integer", { name: "VersionCode", nullable: true })
  versionCode: number | null;

  @Column("text", { name: "Notes", nullable: true })
  notes: string | null;
}
