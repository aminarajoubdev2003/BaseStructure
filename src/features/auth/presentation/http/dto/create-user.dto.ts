import { IsEmail , IsIn, IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateUserDto {
  @IsString({ message: 'اسم المستخدم يجب أن يكون نصاً' })
  @IsNotEmpty({ message: 'اسم المستخدم مطلوب' })
  @Matches(/^[\u0600-\u06FF\s]+$/,{
    message:'الاسم يجب أن يحتوي على أحرف عربية فقط'
  })
  name : string

  @IsEmail()
  email:string

  @IsIn(['PROJECT_MANAGER', 'MEMBER'])
  role: "PROJECT_MANAGER" | "MEMBER"
}
