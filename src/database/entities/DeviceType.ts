import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("DeviceType_pkey", ["id"], { unique: true })
@Entity("DeviceType", { schema: "public" })
export class DeviceType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 50,
  })
  description: string | null;
}
