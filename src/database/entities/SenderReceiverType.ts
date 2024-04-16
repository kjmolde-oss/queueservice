import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("SenderReceiverType_pkey", ["id"], { unique: true })
@Entity("SenderReceiverType", { schema: "public" })
export class SenderReceiverType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 120,
  })
  description: string | null;
}
