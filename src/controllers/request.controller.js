const RequestService = require('../services/request.service');

class RequestController {
    async submitProposal(req, res, next) {
        try {
            const { title, author_name, reason } = req.body;
            const userId = req.session.user.id;
            await RequestService.createRequest(userId, title, author_name, reason);
            res.redirect('/dashboard');
        } catch (error) { next(error); }
    }

    // TUGAS 2
    async updateStatus(req, res, next) {
        try {
            await RequestService.updateStatus(req.params.id, req.body.status);
            res.redirect('/dashboard');
        } catch (error) { next(error); }
    }
}
module.exports = new RequestController();
