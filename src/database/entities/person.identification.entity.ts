import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { Identification } from "./identification.entity";

@Index("PK_PersonIdentification", ["id"], { unique: true })
@Entity("PersonIdentification", { schema: "dbo" })
export class PersonIdentification {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", {
    name: "IdentificationNumber",
    nullable: true,
    length: 150,
  })
  identificationNumber: string | null;

  @Column("bit", { name: "IsApproved", nullable: true })
  isApproved: boolean | null;

  @Column("bit", { name: "IsRevoked", nullable: true })
  isRevoked: boolean | null;

  @ManyToOne(() => Person, (person) => person.personIdentifications)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @ManyToOne(
    () => Identification,
    (identification) => identification.personIdentifications
  )
  @JoinColumn([{ name: "IdentificationID", referencedColumnName: "id" }])
  identification: Identification;

  @Column("bigint", { name: "IdentificationID", nullable: true })
  identificationId: number | null;
}
