import dotenv from 'dotenv';
import type { ConsumeMessage } from 'amqplib';
import { getRabbitChannel, QUEUES } from '../config/rabbitmq.js';

dotenv.config();

async function main() {
  const ch = await getRabbitChannel();
  await ch.assertQueue(QUEUES.AUTO_ASSIGN, { durable: true });
  // eslint-disable-next-line no-console
  console.log('AutoAssign worker started. Waiting for messages...');
  ch.consume(
    QUEUES.AUTO_ASSIGN,
    (msg: ConsumeMessage | null) => {
      if (!msg) return;
      const content = msg.content.toString();
      // eslint-disable-next-line no-console
      console.log('Assigning ticket:', content);
      ch.ack(msg);
    },
    { noAck: false }
  );
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Worker error', err);
  process.exit(1);
});


