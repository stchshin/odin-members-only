const { Pool } = require("pg");

module.exports = new Pool({connectionString: process.argv[2]});