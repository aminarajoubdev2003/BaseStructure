import { IsNotEmpty,  MinLength } from 'class-validator';

export class ChangePasswordDto {

  @MinLength(8, { message: 'كلمة المرور يجب أن تكون على الأقل 8 أحرف' })
  @IsNotEmpty({ message: 'كلمة المرور مطلوبة' })
  newPassword: string 
}
