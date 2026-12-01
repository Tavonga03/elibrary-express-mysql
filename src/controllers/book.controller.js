const BookService = require('../services/book.service');
const RequestService = require('../services/request.service');

class BookController {
    async renderDashboard(req, res, next) {
        try {
            const user = req.session.user;
            const books = await BookService.getAllBooks();
            const requests = user.role === 'admin' ? await RequestService.getAllRequests() : [];
            res.render('dashboard', { user, books, requests });
        } catch (error) { next(error); }
    }

    async getAll(req, res, next) {
        try {
            const books = await BookService.getAllBooks();
            res.json({ status: 'success', data: books });
        } catch (error) { next(error); }
    }

    // Dipakai oleh form dashboard (/books/add) dan API (/api/v1/books)
    async create(req, res, next) {
        try {
            const { title, author_id, published_year, stock } = req.body;
            const id = await BookService.createBook(title, author_id, published_year, stock);
            if (req.originalUrl.startsWith('/api')) {
                return res.status(201).json({
                    status: 'success',
                    data: { id, title, author_id, published_year, stock }
                });
            }
            res.redirect('/dashboard');
        } catch (error) { next(error); }
    }

    async updateTitle(req, res, next) {
        try {
            await BookService.updateBookTitle(req.params.id, req.body.title);
            res.json({ status: 'success', message: 'Judul buku berhasil diperbarui' });
        } catch (error) { next(error); }
    }
}
module.exports = new BookController();
