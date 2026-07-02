const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const pool = require("../db/pool");
const bcrypt = require('bcryptjs');

const strategy = new LocalStrategy(async function verify(username, password, cb) {
    try {
        const result = await pool.query('SELECT * FROM users WHERE username = $1', [ username ]);
        const user = result.rows[0];
        if (!user) { return cb(null, false, { message: 'Incorrect username or password.' }); }
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return cb(null, false, { message: 'Incorrect username or password.' });
        }
        return cb(null, user);
    } catch (err) {
        return cb(err);
    }
});

passport.use(strategy);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
    const user = rows[0];
    done(null, user);
  } catch(err) {
    done(err);
  }
});