require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const { errorHandler } = require('./middlewares/error.middleware');
const { validate } = require('./middlewares/validate.middleware');
const { isAuthenticated, authorizeRole } = require('./middlewares/auth.middleware');

const { registerSchema, loginSchema } = require('./schemas/auth.schema');
const { createAuthorSchema } = require('./schemas/author.schema');
const { createBookSchema, updateBookSchema } = require('./schemas/book.schema');
const { createRequestSchema, updateRequestStatusSchema } = require('./schemas/request.schema');

const AuthController = require('./controllers/auth.controller');
const AuthorController = require('./controllers/author.controller');
const BookController = require('./controllers/book.controller');
const RequestController = require('./controllers/request.controller');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

// ----- Halaman web (Session + RBAC) -----
app.get('/', (req, res) => res.redirect('/dashboard'));
app.get('/login', AuthController.renderLogin);
app.post('/login', validate(loginSchema), AuthController.login);
app.get('/register', AuthController.renderRegister);
app.post('/register', validate(registerSchema), AuthController.register);
app.get('/logout', AuthController.logout);

app.get('/dashboard', isAuthenticated, BookController.renderDashboard);
app.post('/books/add', isAuthenticated, authorizeRole('admin'),
    validate(createBookSchema), BookController.create);
app.post('/books/propose', isAuthenticated, authorizeRole('member'),
    validate(createRequestSchema), RequestController.submitProposal);
app.post('/requests/:id/status', isAuthenticated, authorizeRole('admin'),
    validate(updateRequestStatusSchema), RequestController.updateStatus);

// ----- REST API (untuk pengujian Postman) -----
app.post('/api/v1/authors', validate(createAuthorSchema), AuthorController.create);
app.delete('/api/v1/authors/:id', AuthorController.remove);

app.get('/api/v1/books', BookController.getAll);
app.post('/api/v1/books', validate(createBookSchema), BookController.create);
app.patch('/api/v1/books/:id', validate(updateBookSchema), BookController.updateTitle);

app.use(errorHandler);

module.exports = app;
