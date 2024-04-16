import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("VerificationStatus_pkey", ["id"], { unique: true })
@Entity("VerificationStatus", { schema: "public" })
export class VerificationStatus {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 200,
  })
  description: string | null;
}
