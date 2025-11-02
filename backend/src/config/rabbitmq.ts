import dotenv from 'dotenv';
import { connect } from 'amqplib';

dotenv.config();

const url = process.env.RABBITMQ_URL || `amqp://${process.env.RABBITMQ_HOST || 'localhost'}:${process.env.RABBITMQ_PORT || '5672'}`;

let connection: any = null;
let channel: any = null;

export async function getRabbitChannel(): Promise<any> {
  if (channel) return channel;
  connection = await connect(url);
  channel = await connection.createChannel();
  return channel;
}

export async function closeRabbit(): Promise<void> {
  await channel?.close();
  await connection?.close();
  channel = null;
  connection = null;
}

export const QUEUES = {
  AUTO_ASSIGN: 'ticket.autoAssign',
  NOTIFY: 'notify.events',
  AUDIT: 'audit.events',
} as const;


