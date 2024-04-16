import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PaymeLinkPurpose_pkey", ["id"], { unique: true })
@Entity("PaymeLinkPurpose", { schema: "public" })
export class PaymeLinkPurpose {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "PurposeName",
    nullable: true,
    length: 255,
  })
  purposeName: string | null;
}
