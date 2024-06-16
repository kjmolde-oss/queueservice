import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_AuditTrail_WalletAdjustmentUploadedImage", ["id"], { unique: true })
@Entity("AuditTrail_WalletAdjustmentUploadedImage", { schema: "dbo" })
export class AuditTrailWalletAdjustmentUploadedImage {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("text", { name: "UploadedImage", nullable: true })
  uploadedImage: string | null;

  @Column("varchar", { name: "ImageType", nullable: true, length: 50 })
  imageType: string | null;

  @Column("int", { name: "StagingID", nullable: true })
  stagingId: number | null;
}
