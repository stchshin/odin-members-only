const queries = require('../db/queries');
const pool = require("../db/pool");
const passport = require('passport');
const bcrypt = require("bcryptjs");
const { body, query, oneOf, validationResult, matchedData } = require("express-validator");

const alphaErr = "must only contain letters.";
const lengthErr = "must have at least one character.";

const validateUser = [
  body("firstName").trim()
    .isAlpha().withMessage(`First name ${alphaErr}`)
    .isLength({ min: 1 }).withMessage(`First name ${lengthErr}`),
  body("lastName").trim()
    .isAlpha().withMessage(`Last name ${alphaErr}`)
    .isLength({ min: 1 }).withMessage(`Last name ${lengthErr}`),
  body("username").trim()
    .isEmail().withMessage('Username must be a valid email.')
    .custom(async value => {
        const user = await pool.query("SELECT * FROM users WHERE username = $1", [value]);
        if (user.rows.length > 0) {
            throw new Error('Username already in use.');
        }
    }),
  body("password").trim()
    .isLength({ min: 8 }).withMessage(`Password must be at least 8 characters.`),
];

async function indexGet(req, res) {
    if (!req.user) {
        return res.render("index", { title: "Main" });
    }
    const result = await pool.query("SELECT * FROM messages JOIN users ON messages.author_id = users.id");
    const messages = result.rows;
    res.render("index_member", { title: "Main", user: req.user, messages: messages })
}

function signUpGet(req, res) {
    res.render("signup", { title: "Sign Up" });
}

const signUpPost = [validateUser, async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).render("signup", {
        title: "Sign Up",
        errors: errors.array(),
      });
    }

    try {
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        const result = await pool.query("INSERT INTO users (username, first_name, last_name, password) VALUES ($1, $2, $3, $4) RETURNING *", [req.body.username, req.body.firstName, req.body.lastName, hashedPassword]);
        req.login(result.rows[0], function(error) {
            if (error) {
                return next(error);
            }
            res.redirect("/");
        });
    } catch (error) {
        next(error);
    }
}]

function loginGet(req, res) {
    res.render("login", { title: "Login", error: false });
}

function loginPost(req, res, next) {
    passport.authenticate(('local'), function(err, user, info) {
        if (err) {
            return next(err);
        }

        if (!user) {
            return res.render('login', { title: "Login", error: "Incorrect username or password."})
        }

        req.login(user, function(err) {
            if (err) { return next(err); }
            res.redirect('/');
        });
    })(req, res, next);
}

function newGet(req, res) {
    res.render("new", { title: "New Message", error: false })
}

async function newPost(req, res) {
    await pool.query("INSERT INTO messages (title, content, author_id) VALUES ($1, $2, $3)", [req.body.title, req.body.content, req.user.id]);
    res.redirect("/");
}

function logoutGet(req, res, next) {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        res.redirect("/");
    });
}

function joinGet(req, res) {
    res.render("join", { title: "Join", error: false })
}

async function joinPost(req, res) {
    if (req.body.passcode != process.env.PASSCODE) {
        return res.render("join", { title: "Join", error: "You got the passcode wrong!" });
    }
    await pool.query("UPDATE users SET status = 'member' WHERE id = $1", [req.user.id]);
    res.redirect("/");
}

function adminGet(req, res) {
    res.render("admin", { title: "Admin", error: false });
}

async function adminPost(req, res) {
    if (req.body.admincode != process.env.ADMINCODE) {
        return res.render("admin", { title: "Join", error: "You got the admin code wrong!" });
    }
    await pool.query("UPDATE users SET admin = TRUE WHERE id = $1", [req.user.id]);
    res.redirect("/");
}

async function deletePost(req, res) {
    await pool.query("DELETE FROM messages WHERE id = $1", [req.body.messageId]);
    res.redirect("/");
}

module.exports = {
    indexGet,
    signUpGet,
    signUpPost,
    loginGet,
    loginPost,
    logoutGet,
    newGet,
    newPost,
    joinGet,
    joinPost,
    adminGet,
    adminPost,
    deletePost
}