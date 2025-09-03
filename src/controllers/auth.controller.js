import bcrypt from "bcrypt";

import { User } from "../models/user.js";
import { emailService } from "../services/email.service.js";
import { v4 as uuidv4 } from "uuid";
import { userService } from "../services/user.service.js";
import { jwtService } from "../services/jwt.service.js";
import { ApiError } from "../exeptions/api.error.js";
import { tokenService } from "../services/token.service.js";

const register = async (req, res) => {
  const { name, email, password } = req.body;

  const hashedPass = await bcrypt.hash(password, 10);

  const activationToken = uuidv4();
  const newUser = await User.create({
    name,
    email,
    password: hashedPass,
    activationToken,
  });

  console.log(name);
  try {
    await emailService.sendActivationEmail(email, activationToken);
  } catch (error) {
    console.log(error);
  }

  res.send(newUser);
};

const activate = async (req, res) => {
  const { activationToken } = req.params;
  const user = await User.findOne({ where: { activationToken } });

  if (!user) {
    res.sendStatus(404);

    return;
  }
  user.activationToken = null;
  user.save();

  await generateTokens(res, user);

  res.send(user);
};

const getData = async (req, res) => {
  const data = await userService.getAllData();

  res.send(data);
};

const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await userService.findByEmail(email);

  if (!user) {
    throw ApiError.NotFound("User doesn`t exist", {
      email: "User with this email does not exist",
    });
  }

  const isPassWordCorrect = await bcrypt.compare(password, user.password);

  if (!user || !isPassWordCorrect || user.activationToken) {
    throw ApiError.BadRequest("Invalid email or password", {
      email: "Wrong email",
      password: "Wrong password",
    });
  }

  await generateTokens(res, user);
};

const refresh = async (req, res) => {
  const { refreshToken } = req.cookies;
  if (!refreshToken) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  const user = jwtService.verifyRefresh(refreshToken);
  const token = await tokenService.getByToken(refreshToken);

  if (!user || !token) {
    throw ApiError.Unauthorized();
  }
  // await generateTokens(res, user);

  return res.send(user);
};
const generateTokens = async (res, user) => {
  const normalizedUser = userService.normalize(user);

  const accessToken = jwtService.sign(normalizedUser);
  const refreshToken = jwtService.signRefresh(normalizedUser);

  await tokenService.save(normalizedUser.id, refreshToken);

  res.cookie("refreshToken", refreshToken, {
    maxAge: 30 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "none",
    secure: true,
  });

  res.send({
    user: normalizedUser,
    accessToken,
  });
};

const logout = async (req, res) => {
  const { refreshToken } = req.cookies;

  const userData = jwtService.verifyRefresh(refreshToken);

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: true,
    sameSite: "None",
    path: "/",
  });

  if (userData) {
    await tokenService.remove(userData.id);
  }

  res.sendStatus(204);
};

const reset = async (req, res) => {
  const { email } = req.body;

  await emailService.sendResetPassEmail(email);

  res.sendStatus(204);
};

const resetPass = async (req, res) => {
  const { email } = req.params;
  const { password, confirmPassword } = req.body;

  console.log(email);

  if (password !== confirmPassword) {
    throw ApiError.BadRequest("Passwords dont match");
  }

  const user = await userService.findByEmail(email);

  const hashedPass = await bcrypt.hash(password, 10);

  user.password = hashedPass;
  user.save();

  res.sendStatus(200);
};

export const authController = {
  register,
  activate,
  login,
  logout,
  refresh,
  reset,
  resetPass,
  getData,
};
