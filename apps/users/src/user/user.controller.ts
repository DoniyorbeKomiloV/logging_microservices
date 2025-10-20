import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { TransferDto } from './dto/transfer.dto';
import { ApiBody, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { CardAndUserDto } from './dto/card_and_user.dto';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({ status: 201, description: 'User successfully created.' })
  @ApiResponse({ status: 400, description: 'Invalid input data.' })
  @ApiBody({ type: CreateUserDto })
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Post('/transfer')
  @ApiOperation({ summary: 'Transfer funds between users' })
  @ApiResponse({ status: 200, description: 'Transfer completed successfully.' })
  @ApiResponse({
    status: 400,
    description: 'Invalid transfer details or insufficient balance.',
  })
  @ApiBody({ type: TransferDto })
  transfer(@Body() transferDto: TransferDto) {
    return this.userService.transfer(transferDto);
  }

  @Post('/card/add')
  @ApiOperation({ summary: 'Add a card to a user' })
  @ApiResponse({ status: 201, description: 'Card successfully added to user.' })
  @ApiResponse({ status: 400, description: 'Invalid card number or user ID.' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        card_no: { type: 'number', example: 8600123412341234 },
        user_id: { type: 'number', example: 1 },
      },
    },
  })
  addCard(@Body() addDto: CardAndUserDto) {
    return this.userService.addCard(addDto);
  }

  @Post('/card/remove')
  @ApiOperation({ summary: 'Remove a card from a user' })
  @ApiResponse({
    status: 200,
    description: 'Card successfully removed from user.',
  })
  @ApiResponse({ status: 404, description: 'Card or user not found.' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        card_no: { type: 'number', example: 8600123412341234 },
        user_id: { type: 'number', example: 1 },
      },
    },
  })
  deleteCard(@Body() deleteDto: CardAndUserDto) {
    return this.userService.removeCard(deleteDto);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all users' })
  @ApiResponse({
    status: 200,
    description: 'List of all registered users',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'number', example: 1 },
          first_name: { type: 'string', example: 'Doniyorbek' },
          last_name: { type: 'string', example: 'Komilov' },
          email: { type: 'string', example: 'doniyorbek@mail.com' },
          cards: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                card_no: { type: 'string', example: '8600123412341234' },
                balance: { type: 'number', example: 250000 },
              },
            },
          },
        },
      },
    },
  })
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a user by ID' })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Unique user ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'User details with cards',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'number', example: 1 },
        first_name: { type: 'string', example: 'Doniyorbek' },
        last_name: { type: 'string', example: 'Komilov' },
        email: { type: 'string', example: 'doniyorbek@mail.com' },
        cards: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              card_no: { type: 'string', example: '9860123412341234' },
              balance: { type: 'number', example: 150000 },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a user by ID' })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Unique user ID to update',
    example: 1,
  })
  @ApiBody({
    description: 'User update payload',
    type: UpdateUserDto,
    schema: {
      type: 'object',
      properties: {
        first_name: { type: 'string', example: 'UpdatedName' },
        last_name: { type: 'string', example: 'UpdatedLastName' },
        email: { type: 'string', example: 'updated@email.com' },
        hash_password: { type: 'string', example: 'newHashedPassword123' },
        isDeleted: { type: 'boolean', example: false },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'User successfully updated',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'User updated successfully' },
        updatedUser: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            first_name: { type: 'string', example: 'UpdatedName' },
            last_name: { type: 'string', example: 'UpdatedLastName' },
            email: { type: 'string', example: 'updated@email.com' },
            updatedAt: {
              type: 'string',
              example: '2025-10-15T14:30:00.000Z',
            },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove (soft delete) a user by ID' })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Unique user ID to remove',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'User successfully removed (soft delete)',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'User removed successfully' },
        removedUser: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            first_name: { type: 'string', example: 'John' },
            last_name: { type: 'string', example: 'Doe' },
            isDeleted: { type: 'boolean', example: true },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.userService.remove(id);
  }
}
