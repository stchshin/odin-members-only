const { Client } = require("pg");

const SQL = `
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS messages;

CREATE TABLE users (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  username VARCHAR ( 255 ) NOT NULL UNIQUE,
  first_name VARCHAR ( 255 ) NOT NULL,
  last_name VARCHAR ( 255 ) NOT NULL,
  password TEXT NOT NULL,
  status TEXT,
  admin BOOLEAN DEFAULT FALSE
);

CREATE TABLE messages (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  title VARCHAR ( 255 ) NOT NULL,
  content TEXT NOT NULL,
  date DATE DEFAULT CURRENT_DATE NOT NULL,
  author_id INTEGER REFERENCES users(id) NOT NULL
);
`;

async function main() {
  console.log("seeding...");
  const connectionString = process.argv[2];
  const client = new Client({
    connectionString: connectionString
  });
  await client.connect();
  await client.query(SQL);
  await client.end();
  console.log("done");
}

main();