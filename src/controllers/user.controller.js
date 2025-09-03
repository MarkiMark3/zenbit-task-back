import { jwtService } from "../services/jwt.service.js";
import { userService } from "../services/user.service.js";

const getUser = async (req, res) => {
  const { refreshToken } = req.cookies;

  if (!refreshToken) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  const userToken = jwtService.verifyRefresh(refreshToken);
  const user = await userService.findByEmail(userToken.email);
  res.send(userService.normalize(user));
};

export const userController = {
  getUser,
};
