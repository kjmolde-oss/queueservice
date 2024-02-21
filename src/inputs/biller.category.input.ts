import { IsNotEmpty } from "class-validator";
import { OptionalStringMaxLength } from "src/validation/optional-string-max-length";

export class BillerCategoryInput {
  @IsNotEmpty()
  @OptionalStringMaxLength(255, true)
  name: string;

  @IsNotEmpty()
  @OptionalStringMaxLength(64, false)
  logo: string;
}
