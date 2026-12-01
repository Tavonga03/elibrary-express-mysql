const AuthService = require('../services/auth.service');
const bcrypt = require('bcrypt');

class AuthController {
    renderLogin(req, res) { res.render('login', { error: null }); }
    renderRegister(req, res) { res.render('register', { error: null }); }

    async register(req, res, next) {
        try {
            const { name, email, password } = req.body;
            await AuthService.register(name, email, password);
            res.redirect('/login');
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.render('register', { error: 'Email tersebut sudah terdaftar!' });
            }
            next(error);
        }
    }

    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            const user = await AuthService.findUserByEmail(email);
            if (!user || !(await bcrypt.compare(password, user.password))) {
                return res.render('login', { error: 'Kombinasi Email atau Password salah!' });
            }
            req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
            res.redirect('/dashboard');
        } catch (error) { next(error); }
    }

    logout(req, res) { req.session.destroy(() => { res.redirect('/login'); }); }
}
module.exports = new AuthController();
