import { IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreateReviewDto {
  @IsInt()
  @Min(1)
  productId!: number;

  @IsString()
  @MinLength(2)
  @MaxLength(60)
  author!: string;

  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsString()
  @MinLength(6)
  @MaxLength(400)
  comment!: string;
}
