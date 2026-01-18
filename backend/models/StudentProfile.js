import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";
import User from "./User.js";
import Department from "./Department.js";

const StudentProfile = sequelize.define(
  "StudentProfile",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    phone: { type: DataTypes.STRING, allowNull: true },
    dob: { type: DataTypes.DATE, allowNull: true },
    enrollment_year: { type: DataTypes.INTEGER, allowNull: true },
    address: { type: DataTypes.TEXT, allowNull: true },
    student_id: { type: DataTypes.STRING, allowNull: true, unique: true },
    program: { type: DataTypes.STRING, allowNull: true },
    current_year: { type: DataTypes.INTEGER, allowNull: true },
    current_semester: { type: DataTypes.STRING, allowNull: true },
    cgpa: { type: DataTypes.DECIMAL(3, 2), allowNull: true },
    credits_completed: { type: DataTypes.INTEGER, allowNull: true },
    academic_status: { type: DataTypes.STRING, allowNull: true },
    advisor_name: { type: DataTypes.STRING, allowNull: true },
    grade_history: { type: DataTypes.JSON, allowNull: true, defaultValue: [] },
  },
  { tableName: "StudentProfiles", timestamps: true }
);

// associations
User.hasOne(StudentProfile, { foreignKey: "user_id" });
StudentProfile.belongsTo(User, { foreignKey: "user_id" });

Department.hasMany(StudentProfile, { foreignKey: "department_id" });
StudentProfile.belongsTo(Department, { foreignKey: "department_id" });

export default StudentProfile;
