const AuthorService = require('../services/author.service');

class AuthorController {
    async create(req, res, next) {
        try {
            const { name, email } = req.body;
            const id = await AuthorService.createAuthor(name, email);
            res.status(201).json({ status: 'success', data: { id, name, email } });
        } catch (error) { next(error); }
    }

    async remove(req, res, next) {
        try {
            await AuthorService.deleteAuthor(req.params.id);
            res.json({ status: 'success', message: 'Penulis berhasil dihapus' });
        } catch (error) { next(error); }
    }
}
module.exports = new AuthorController();
