/**
 * Authentication Middleware for Admin Panel
 */

exports.requireAdmin = (req, res, next) => {
  if (req.session && req.session.adminUser) {
    res.locals.adminUser = req.session.adminUser;
    return next();
  }
  req.session.returnTo = req.originalUrl;
  res.redirect("/admin/login");
};

