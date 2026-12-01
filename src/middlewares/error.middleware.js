module.exports = {
    errorHandler: (err, req, res, next) => {
        err.statusCode = err.statusCode || 500;
        err.status = err.status || 'error';

        if (req.accepts('html')) {
            return res.send(`<script>alert("${err.message}"); window.history.back();</script>`);
        }

        res.status(err.statusCode).json({
            status: err.status,
            message: err.message
        });
    }
};
