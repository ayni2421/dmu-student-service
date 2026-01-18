import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";
import User from "./User.js";
import Request from "./Request.js";

const Payment = sequelize.define(
  "Payment",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    currency: { type: DataTypes.STRING, allowNull: false, defaultValue: "ETB" },
    payment_method: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    payment_status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "pending",
    },
    transaction_id: { type: DataTypes.STRING, allowNull: true },
    payment_reference: { type: DataTypes.STRING, allowNull: true, unique: true },
    payment_proof: { type: DataTypes.JSON, allowNull: true },
    payment_date: { type: DataTypes.DATE, allowNull: true },
    verified_by: { type: DataTypes.INTEGER, allowNull: true },
    verified_at: { type: DataTypes.DATE, allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
    metadata: { type: DataTypes.JSON, allowNull: true, defaultValue: {} },
  },
  {
    tableName: "Payments",
    timestamps: true,
  }
);

User.hasMany(Payment, { foreignKey: "user_id" });
Payment.belongsTo(User, { foreignKey: "user_id" });

Request.hasOne(Payment, { foreignKey: "request_id" });
Payment.belongsTo(Request, { foreignKey: "request_id" });

export default Payment;

