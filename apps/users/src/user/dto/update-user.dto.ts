import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiPropertyOptional({
    example: 'UpdatedName',
    description: 'Optional updated first name',
  })
  first_name?: string;

  @ApiPropertyOptional({
    example: 'UpdatedLastName',
    description: 'Optional updated last name',
  })
  last_name?: string;

  @ApiPropertyOptional({
    example: 'newemail@example.com',
    description: 'Optional updated email',
  })
  email?: string;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether user is soft-deleted',
  })
  isDeleted?: boolean;
}
