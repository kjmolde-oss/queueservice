import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_PaymeLinkPurpose", ["id"], { unique: true })
@Entity("PaymeLinkPurpose", { schema: "dbo" })
export class PaymeLinkPurpose {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "PurposeName", nullable: true, length: 255 })
  purposeName: string | null;
}
