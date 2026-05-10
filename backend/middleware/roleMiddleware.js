const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  res.status(403).json({ message: 'Access denied. Admins only.' });
};

const adminOrSelf = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user._id.toString() === req.params.id)) {
    return next();
  }
  res.status(403).json({ message: 'Access denied.' });
};

module.exports = { adminOnly, adminOrSelf };
