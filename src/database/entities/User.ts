import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("User_pkey", ["id"], { unique: true })
@Entity("User", { schema: "public" })
export class User {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "UserID", nullable: true })
  userId: string | null;

  @Column("character varying", {
    name: "UserCode",
    nullable: true,
    length: 128,
  })
  userCode: string | null;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("bigint", { name: "RoleId", nullable: true })
  roleId: string | null;
}
