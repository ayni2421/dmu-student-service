import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const User = sequelize.define("User", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  role: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'student',
    validate: {
      isIn: [[
        'student',           // Students
        'superadmin',       // Super Administrator (full access + work sharing)
        'admin',            // System Administrator (full access)
        'registrar',        // Academic Records Officer
        'finance_officer',  // Payment & Fee Management
        'department_head',  // Department Management
        'student_affairs',  // Student Services
        'it_support',       // Technical Support
        'librarian',        // Library Services
        'security',         // Campus Security
        'maintenance',      // Facilities Management
        'hr_staff'          // Human Resources
      ]]
    }
  },
  emailVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
}, {
  tableName: "Users",
  timestamps: true,
});

export default User;
