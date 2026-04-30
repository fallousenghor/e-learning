import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatMessage } from '../../database/entities/chat-message.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatMessage)
    private chatMessageRepository: Repository<ChatMessage>,
  ) {}

  async sendMessage(
    senderId: string,
    recipientId: string,
    content: string,
  ): Promise<ChatMessage> {
    const message = this.chatMessageRepository.create({
      sender: { id: senderId },
      recipient: { id: recipientId },
      content,
    });
    return this.chatMessageRepository.save(message);
  }

  async getConversation(
    userId: string,
    otherUserId: string,
    page = 1,
    limit = 50,
  ): Promise<{ data: ChatMessage[]; total: number }> {
    const [data, total] = await this.chatMessageRepository.findAndCount({
      where: [
        { sender: { id: userId }, recipient: { id: otherUserId } },
        { sender: { id: otherUserId }, recipient: { id: userId } },
      ],
      relations: ['sender', 'recipient'],
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data: data.reverse(), total };
  }

  async getConversations(userId: string): Promise<any[]> {
    const messages = await this.chatMessageRepository
      .createQueryBuilder('msg')
      .leftJoinAndSelect('msg.sender', 'sender')
      .leftJoinAndSelect('msg.recipient', 'recipient')
      .where('msg.senderId = :userId OR msg.recipientId = :userId', { userId })
      .orderBy('msg.created_at', 'DESC')
      .getMany();

    // Group by conversation partner
    const conversations = {};
    for (const msg of messages) {
      const partnerId =
        msg.sender.id === userId ? msg.recipient.id : msg.sender.id;
      if (!conversations[partnerId]) {
        conversations[partnerId] = {
          partner: msg.sender.id === userId ? msg.recipient : msg.sender,
          lastMessage: msg,
          unread: 0,
        };
      }
    }

    return Object.values(conversations);
  }

  async markAsRead(messageId: string): Promise<void> {
    await this.chatMessageRepository.update(messageId, { isRead: true });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.chatMessageRepository.count({
      where: { recipient: { id: userId }, isRead: false },
    });
  }
}
