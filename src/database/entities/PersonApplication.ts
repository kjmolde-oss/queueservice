import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonApplication_pkey", ["id"], { unique: true })
@Entity("PersonApplication", { schema: "public" })
export class PersonApplication {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: string | null;

  @Column("boolean", { name: "IsValid", nullable: true })
  isValid: boolean | null;

  @Column("boolean", { name: "IsRevoked" })
  isRevoked: boolean;
}
