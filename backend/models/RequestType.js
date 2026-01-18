import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const RequestType = sequelize.define(
  "RequestType",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, unique: true, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    fee_amount: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    payment_required: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    fee_description: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    tableName: "RequestTypes",
    timestamps: true,
  }
);

export default RequestType;
