import { client } from "../utils/db.js";
import { DataTypes } from "sequelize";

export const Data = client.define("data", {
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  dhs: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  tiket: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  yield: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  days: {
    type: DataTypes.STRING,
  },
  sold: {
    type: DataTypes.STRING,
  },
});
