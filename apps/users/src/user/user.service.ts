import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './user.entity';
import * as bcrypt from 'bcrypt';
import { Card } from '../card/card.entity';
import { CreateCardDto } from '../card/dto/create-card.dto';
import { TransferDto } from './dto/transfer.dto';
import { CardAndUserDto } from './dto/card_and_user.dto';
import { ClientProxy } from '@nestjs/microservices';
import { LogBuilder } from '../../../helper/log-builder';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Card)
    private readonly cardRepository: Repository<Card>,
    @Inject('LOG_SERVICE') private readonly logClient: ClientProxy,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const start = Date.now();
    const context = 'UserService.create';
    const service = 'user-service';

    try {
      const salt = await bcrypt.genSalt();
      const hashedPassword = await bcrypt.hash(
        createUserDto.hash_password,
        salt,
      );

      const newUser = this.userRepository.create({
        ...createUserDto,
        hash_password: hashedPassword,
      });

      const savedUser = await this.userRepository.save(newUser);

      this.logClient.emit(
        'create_log',
        LogBuilder.success({
          service,
          message: 'User created successfully.',
          context,
          data: {
            id: savedUser.id,
            email: savedUser.email,
            createdAt: savedUser.createdAt ?? new Date().toISOString(),
          },
          metadata: {
            durationMs: Date.now() - start,
            method: 'POST',
            path: '/users',
          },
          statusCode: 201,
        }),
      );

      return savedUser;
    } catch (err: unknown) {
      const error =
        err instanceof Error
          ? err
          : new Error(JSON.stringify(err ?? 'Unknown error'));

      this.logClient.emit(
        'create_log',
        LogBuilder.failure({
          service,
          message: 'Failed to create user.',
          context,
          error,
          metadata: {
            durationMs: Date.now() - start,
            method: 'POST',
            path: '/users',
          },
          statusCode: 500,
        }),
      );

      throw error;
    }
  }

  async findAll(): Promise<User[]> {
    const start = Date.now();
    const context = 'UserService.findAll';
    const service = 'user-service';
    const method = 'GET';
    const path = '/users';

    try {
      const users = await this.userRepository.find({
        where: { isDeleted: false },
        relations: ['cards'],
      });

      this.logClient.emit(
        'create_log',
        LogBuilder.success({
          service,
          message: `Fetched ${users.length} active users successfully.`,
          context,
          data: {
            total: users.length,
            hasCards: users.filter((u) => u.cards?.length > 0).length,
          },
          metadata: {
            durationMs: Date.now() - start,
            method,
            path,
          },
          statusCode: 200,
        }),
      );

      return users;
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));

      this.logClient.emit(
        'create_log',
        LogBuilder.failure({
          service,
          message: 'Failed to fetch active users.',
          context,
          error,
          metadata: {
            durationMs: Date.now() - start,
            method,
            path,
          },
          statusCode: 500,
        }),
      );

      throw error;
    }
  }

  async findOne(id: number): Promise<User> {
    const start = Date.now();

    try {
      const user = await this.userRepository.findOne({
        where: { id, isDeleted: false },
        relations: ['cards'],
      });

      if (!user) {
        const notFoundError = new NotFoundException(`User #${id} not found`);
        this.logClient.emit(
          'create_log',
          LogBuilder.failure({
            service: 'user-service',
            message: `User with ID ${id} not found.`,
            context: 'UserService.findOne',
            error: notFoundError,
            metadata: {
              durationMs: Date.now() - start,
              method: 'GET',
              path: `/users/${id}`,
            },
            statusCode: 404,
          }),
        );

        throw notFoundError;
      }

      this.logClient.emit(
        'create_log',
        LogBuilder.success({
          service: 'user-service',
          message: `Fetched user #${id} successfully.`,
          context: 'UserService.findOne',
          data: { id: user.id, email: user.email },
          metadata: {
            durationMs: Date.now() - start,
            method: 'GET',
            path: `/users/${id}`,
          },
          statusCode: 200,
        }),
      );

      return user;
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));

      this.logClient.emit(
        'create_log',
        LogBuilder.failure({
          service: 'user-service',
          message: `Failed to fetch user #${id}.`,
          context: 'UserService.findOne',
          error,
          metadata: {
            durationMs: Date.now() - start,
            method: 'GET',
            path: `/users/${id}`,
          },
          statusCode: error instanceof NotFoundException ? 404 : 500,
        }),
      );

      throw error;
    }
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const start = Date.now();

    try {
      const user = await this.findOne(id);

      Object.assign(user, updateUserDto);
      const updatedUser = await this.userRepository.save(user);

      this.logClient.emit(
        'create_log',
        LogBuilder.success({
          service: 'user-service',
          message: `User #${id} updated successfully.`,
          context: 'UserService.update',
          data: { id: updatedUser.id, email: updatedUser.email },
          metadata: {
            durationMs: Date.now() - start,
            method: 'PATCH',
            path: `/users/${id}`,
          },
          statusCode: 200,
        }),
      );

      return updatedUser;
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.logClient.emit(
        'create_log',
        LogBuilder.failure({
          service: 'user-service',
          message: `Failed to update user #${id}.`,
          context: 'UserService.update',
          error,
          metadata: {
            durationMs: Date.now() - start,
            method: 'PATCH',
            path: `/users/${id}`,
          },
          statusCode: error instanceof NotFoundException ? 404 : 500,
        }),
      );

      throw error;
    }
  }

  async remove(id: number): Promise<{ message: string }> {
    const start = Date.now();

    try {
      const user = await this.findOne(id);

      user.isDeleted = true;
      await this.userRepository.save(user);

      const message = `User #${id} soft-deleted successfully`;

      this.logClient.emit(
        'create_log',
        LogBuilder.success({
          service: 'user-service',
          message,
          context: 'UserService.remove',
          data: { id: user.id, email: user.email, isDeleted: user.isDeleted },
          metadata: {
            durationMs: Date.now() - start,
            method: 'DELETE',
            path: `/users/${id}`,
          },
        }),
      );

      return { message };
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));

      this.logClient.emit(
        'create_log',
        LogBuilder.failure({
          service: 'user-service',
          message: `Failed to soft-delete user #${id}.`,
          context: 'UserService.remove',
          error,
          metadata: {
            durationMs: Date.now() - start,
            method: 'DELETE',
            path: `/users/${id}`,
          },
        }),
      );

      throw error;
    }
  }

  async addCard(addDto: CardAndUserDto): Promise<void> {
    const start = Date.now();

    try {
      const card: CreateCardDto = {
        user_id: addDto.user_id,
        card_no: addDto.card_no,
        balance: 100000,
      };

      const savedCard = await this.cardRepository.save(card);

      this.logClient.emit(
        'create_log',
        LogBuilder.success({
          service: 'user-service',
          message: `Card ${savedCard.card_no} added to user #${addDto.user_id} successfully.`,
          context: 'UserService.addCard',
          data: {
            card_no: savedCard.card_no,
            user_id: savedCard.user_id,
            balance: savedCard.balance,
          },
          metadata: {
            durationMs: Date.now() - start,
            method: 'POST',
            path: `/users/${addDto.user_id}/cards`,
          },
          statusCode: 200,
        }),
      );
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));

      this.logClient.emit(
        'create_log',
        LogBuilder.failure({
          service: 'user-service',
          message: `Failed to add card for user #${addDto.user_id}.`,
          context: 'UserService.addCard',
          error,
          metadata: {
            durationMs: Date.now() - start,
            method: 'POST',
            path: `/users/${addDto.user_id}/cards`,
          },
          statusCode: error instanceof NotFoundException ? 404 : 500,
        }),
      );

      throw error;
    }
  }

  async removeCard(deleteDto: CardAndUserDto): Promise<void> {
    const start = Date.now();
    const context = 'UserService.removeCard';
    const service = 'user-service';
    const metadata = {
      userId: deleteDto.user_id,
      cardNo: deleteDto.card_no,
      method: 'DELETE',
      path: '/cards/remove',
    };

    try {
      const card_info = await this.cardRepository.findOne({
        where: { card_no: deleteDto.card_no },
        relations: ['user'],
      });

      if (!card_info) {
        const error = new NotFoundException(
          `Card #${deleteDto.card_no} not found`,
        );

        this.logClient.emit(
          'create_log',
          LogBuilder.failure({
            service,
            message: `Card #${deleteDto.card_no} not found`,
            context,
            error,
            metadata: { ...metadata, durationMs: Date.now() - start },
            statusCode: 404,
          }),
        );

        throw error;
      }

      if (card_info.user_id !== deleteDto.user_id) {
        const error = new NotFoundException(
          `Card ${deleteDto.card_no} does not belong to user #${deleteDto.user_id}`,
        );

        this.logClient.emit(
          'create_log',
          LogBuilder.warn({
            service,
            message: `Card ${deleteDto.card_no} ownership mismatch with user ${deleteDto.user_id}`,
            context,
            error,
            metadata: { ...metadata, durationMs: Date.now() - start },
            statusCode: 403,
            success: false,
          }),
        );

        throw error;
      }

      await this.cardRepository.remove(card_info);

      this.logClient.emit(
        'create_log',
        LogBuilder.success({
          service,
          message: `Card ${deleteDto.card_no} successfully removed for user ${deleteDto.user_id}`,
          context,
          data: { removedCard: deleteDto.card_no },
          metadata: { ...metadata, durationMs: Date.now() - start },
          statusCode: 200,
        }),
      );
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));

      this.logClient.emit(
        'create_log',
        LogBuilder.failure({
          service,
          message: 'Failed to remove card',
          context,
          error,
          metadata: { ...metadata, durationMs: Date.now() - start },
          statusCode: 500,
        }),
      );

      throw error;
    }
  }

  async transfer(transferDto: TransferDto): Promise<void> {
    const start = Date.now();
    const context = 'UserService.transfer';
    const service = 'user-service';
    const metadata = {
      sender_card_no: transferDto.sender_card_no,
      receiver_card_no: transferDto.receiver_card_no,
      amount: transferDto.amount,
      method: 'POST',
      path: '/cards/transfer',
    };

    // Use query runner for manual transaction control
    const queryRunner =
      this.userRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const sender = await queryRunner.manager.findOne(
        this.cardRepository.target,
        {
          where: { card_no: transferDto.sender_card_no },
          lock: { mode: 'pessimistic_write' },
        },
      );

      if (!sender) {
        throw new NotFoundException(
          `Card #${transferDto.sender_card_no} not found`,
        );
      }

      const receiver = await queryRunner.manager.findOne(
        this.cardRepository.target,
        {
          where: { card_no: transferDto.receiver_card_no },
          lock: { mode: 'pessimistic_write' },
        },
      );

      if (!receiver) {
        throw new NotFoundException(
          `Card #${transferDto.receiver_card_no} not found`,
        );
      }

      if (sender.balance < transferDto.amount) {
        throw new BadRequestException(
          `Insufficient balance: ${sender.balance}, requested: ${transferDto.amount}`,
        );
      }

      // Update balances
      sender.balance = Number(sender.balance) - Number(transferDto.amount);
      receiver.balance = Number(receiver.balance) + Number(transferDto.amount);

      await queryRunner.manager.save(sender);
      await queryRunner.manager.save(receiver);

      await queryRunner.commitTransaction();

      this.logClient.emit(
        'create_log',
        LogBuilder.success({
          service,
          message: `Transfer of ${transferDto.amount} from ${sender.card_no} to ${receiver.card_no} completed successfully.`,
          context,
          data: {
            sender_card_no: sender.card_no,
            receiver_card_no: receiver.card_no,
            amount: transferDto.amount,
          },
          metadata: { ...metadata, durationMs: Date.now() - start },
          statusCode: 200,
        }),
      );
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      await queryRunner.rollbackTransaction();

      this.logClient.emit(
        'create_log',
        LogBuilder.failure({
          service,
          message: `Failed to transfer from ${transferDto.sender_card_no} to ${transferDto.receiver_card_no}`,
          context,
          error,
          metadata: { ...metadata, durationMs: Date.now() - start },
          statusCode:
            error instanceof NotFoundException
              ? 404
              : error instanceof BadRequestException
                ? 400
                : 500,
        }),
      );

      throw new InternalServerErrorException(error.message);
    } finally {
      await queryRunner.release();
    }
  }
}
