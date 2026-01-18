import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";
import User from "./User.js";

const AdminProfile = sequelize.define("AdminProfile", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  phone: { type: DataTypes.STRING, allowNull: true },
  office: { type: DataTypes.STRING, allowNull: true }
}, {
  tableName: "AdminProfiles",
  timestamps: true,
});

User.hasOne(AdminProfile, { foreignKey: "userId" });
AdminProfile.belongsTo(User, { foreignKey: "userId" });

export default AdminProfile;
