import mysql from 'mysql2';
import dotenv from 'dotenv';
dotenv.config();

const conn = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    // user: process.env.USER_DB,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306
});

conn.connect((err) => {
    if(err) {
        console.log(err);
    }
    else{
      console.log("db connected")
    }
})
// import mysql from 'mysql2/promise'; // 1. Use the promise wrapper
// import dotenv from 'dotenv';
// dotenv.config();

// // 2. Create a Pool instead of a Connection
// const conn = mysql.createPool({
//     host: process.env.DB_HOST,
//     user: process.env.DB_USER,
//     password: process.env.DB_PASS,
//     database: process.env.DB_NAME,
//     port: process.env.DB_PORT || 3306,
//     waitForConnections: true,
//     connectionLimit: 10,    // Max number of connections in the pool
//     queueLimit: 0
// });

// // 3. Optional: Test the connection on startup
// conn.getConnection()
//     .then(connection => {
//         console.log("Database connected via Pool");
//         connection.release(); // Release it back to the pool
//     })
//     .catch(err => {
//         console.error("Database connection failed:", err);
//     });



export default conn;