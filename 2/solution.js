import { createPool, sql } from "slonik";
import { databaseUrl } from "./database.js";

export default async (articles) => {
  const pool = await createPool(databaseUrl);

  try {
    const valueFragments = articles.map(
      ({ title, description }) => sql.unsafe`(${title}, ${description})`
    );

    const values = sql.join(valueFragments, sql.unsafe`, `);

    const rows = await pool.any(sql.unsafe`
      INSERT INTO articles (title, description)
      VALUES ${values}
      RETURNING id
    `);

    return rows.map(({ id }) => id);
  } finally {
    await pool.end();
  }
};