import { IsEmail , IsIn, IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateTaskDto {
  @IsString({ message: ' العنوان يجب أن يكون نصاً' })
  @IsNotEmpty({ message: ' العنوان مطلوب' })
  @Matches(/^[\u0600-\u06FF\s]+$/,{
    message:'العنوان يجب أن يحتوي على أحرف عربية فقط'
  })
  title : string

  
  @IsString({ message: 'الوصف  يجب أن يكون نصاً' })
  @IsNotEmpty({ message: 'الوصف  مطلوب' })
  @Matches(/^[\u0600-\u06FF\s]+$/,{
    message:'الوصف يجب أن يحتوي على أحرف عربية فقط'
  })
  description : string

}
