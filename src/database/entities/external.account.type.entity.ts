import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_ExternalAccountType", ["id"], { unique: true })
@Entity("ExternalAccountType", { schema: "dbo" })
export class ExternalAccountType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 255 })
  name: string | null;
}
