import { createPool, sql } from "slonik";
import { databaseUrl } from "./database.js";

export default async (user, roomNumber, price) => {
  const pool = await createPool(databaseUrl);

  try {
    await pool.transaction(async (transaction) => {
      const insertedUser = await transaction.one(sql.unsafe`
        INSERT INTO users (username, phone)
        VALUES (${user.username}, ${user.phone})
        RETURNING id
      `);

      const reservedRoom = await transaction.maybeOne(sql.unsafe`
        UPDATE rooms
        SET status = 'reserved'
        WHERE room_number = ${roomNumber} AND status = 'free'
        RETURNING id
      `);

      if (reservedRoom === null) {
        throw new Error(`Room ${roomNumber} is not available`);
      }

      // 3. Добавляем заказ
      await transaction.query(sql.unsafe`
        INSERT INTO orders (user_id, room_id, price)
        VALUES (${insertedUser.id}, ${reservedRoom.id}, ${price})
      `);
    });
  } finally {
    await pool.end();
  }
};