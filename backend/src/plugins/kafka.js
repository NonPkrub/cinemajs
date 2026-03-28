import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "cinema-backend",
  brokers: [process.env.KAFKA_BROKER || "localhost:9092"],
});

export const producer = kafka.producer();
export const consumer = kafka.consumer({ groupId: "cinema-group" });
export { kafka };

export async function connectKafka() {
  await producer.connect();
  await consumer.connect();
  await consumer.subscribe({
    topics: ["booking-events"],
    fromBeginning: false,
  });

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      try {
        const event = JSON.parse(message.value.toString());
        console.log(`[Kafka] ${topic}:`, event);
        // Mock: could trigger email/notification here
      } catch (err) {
        console.error("[Kafka] Error processing message:", err);
      }
    },
  });
}

export async function publishBookingEvent(type, data) {
  await producer.send({
    topic: "booking-events",
    messages: [
      {
        value: JSON.stringify({
          type,
          data,
          timestamp: new Date().toISOString(),
        }),
      },
    ],
  });
}

// Connect on startup (non-blocking)
connectKafka().catch((err) => console.error("[Kafka] Connect error:", err));
