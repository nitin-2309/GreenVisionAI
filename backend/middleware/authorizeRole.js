const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    const authorizeRoles = (...roles) => {
      return (req, res, next) => {
        console.log("========== ROLE DEBUG ==========");
        console.log("ALLOWED ROLES:", roles);
        console.log("ACTUAL ROLE:", req.user?.role);
        console.log("ROLE MATCH:", roles.includes(req.user?.role));
        console.log("================================");

        if (!roles.includes(req.user?.role)) {
          return res.status(403).json({
            success: false,
            message: "You are not authorized to perform this action.",
          });
        }

        next();
      };
    };
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    console.log(allowedRoles);
    console.log(req.user.role);
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "you are not authorized to access this feature",
      });
    }
    next();
  };
};
module.exports = { authorizeRoles };
