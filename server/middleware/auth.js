const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { USER_ROLES, VERIFICATION_STATUS } = require('../config/constants');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('FATAL: JWT_SECRET must be at least 32 characters');
  process.exit(1);
}

exports.protect = async (req, res, next) => {
  try {
    let token;

    if (req.cookies.token) {
      token = req.cookies.token;
    } else if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }
};

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized for this action`,
      });
    }
    next();
  };
};

exports.requireVerifiedTeacher = (req, res, next) => {
  if (req.user.role !== USER_ROLES.TEACHER) {
    return res.status(403).json({
      success: false,
      message: 'Only teachers can perform this action',
    });
  }

  if (req.user.verification.status !== VERIFICATION_STATUS.APPROVED) {
    return res.status(403).json({
      success: false,
      message: 'Teacher verification required to perform this action',
    });
  }

  next();
};

exports.optionalAuth = async (req, res, next) => {
  try {
    let token = req.cookies.token || req.headers.authorization?.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user && user.isActive) {
        req.user = user;
      }
    }
  } catch (error) {
    
  }
  next();
};