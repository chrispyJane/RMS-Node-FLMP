import conn from "../config/db.js";

export const executeQuery = (sql, params) => {
  return new Promise((resolve, reject) => {
    conn.query(sql, params, (err, data) => {
      if (err) {
        reject(err); 
      } else {
        resolve(data); 
      }
    });
  });
};
// import conn from "../config/db.js";

// export const executeQuery = async (sql, params=[]) => {
//   try {
//     const [data] = await conn.execute(sql, params);
//     return data;
//   } catch (err) {
//     console.error("Database Error:", err);
//     throw err; // Re-throw so the controller/service knows it failed
//   }
// };

