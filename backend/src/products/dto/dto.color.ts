import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class ColorDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  name: string;

  @Matches(/^#[0-9a-fA-F]{6}$/, { message: 'hex debe tener formato #RRGGBB' })
  hex: string;
}