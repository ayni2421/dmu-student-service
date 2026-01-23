import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";
import User from "./User.js";
import RequestType from "./RequestType.js";
import Department from "./Department.js";

const Request = sequelize.define("Request", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.STRING, allowNull: false, defaultValue: "pending" }, // pending, in_progress, approved, rejected, ready_for_pickup, completed
  notes: { type: DataTypes.TEXT, allowNull: true },
  assigned_to: { type: DataTypes.INTEGER, allowNull: true }, // user id of handler
  updated_by: { type: DataTypes.INTEGER, allowNull: true }, // user id who last updated
  priority: { type: DataTypes.STRING, allowNull: false, defaultValue: "normal" }, // urgent, normal, low
  phone: { type: DataTypes.STRING, allowNull: true }, // contact phone number
  attachments: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    get() {
      const rawValue = this.getDataValue('attachments');
      // Ensure we always return an array
      if (Array.isArray(rawValue)) {
        return rawValue;
      }
      if (typeof rawValue === 'string') {
        try {
          return JSON.parse(rawValue);
        } catch (e) {
          console.error('Failed to parse attachments JSON:', e);
          return [];
        }
      }
      return [];
    },
    set(val) {
      // Ensure we always store an array
      if (Array.isArray(val)) {
        this.setDataValue('attachments', val);
      } else {
        this.setDataValue('attachments', []);
      }
    }
  }, // array of file paths
  request_data: { type: DataTypes.JSON, allowNull: true, defaultValue: {} }, // request-specific data (e.g., number of copies, delivery method)
  student_snapshot: { type: DataTypes.JSON, allowNull: true, defaultValue: {} }, // student info at submission time
  custom_type_name: { type: DataTypes.STRING, allowNull: true }, // custom request type name when not using predefined types
  payment_required: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }, // Admin can mark request as requiring payment
  fee_amount: { type: DataTypes.DECIMAL(10, 2), allowNull: true }, // Payment amount in CBE Birr
  payment_status: { 
    type: DataTypes.STRING, 
    allowNull: true,
    defaultValue: "not_required",
    // Options: not_required, pending, paid, verified, failed
  },
  payment_instructions: { type: DataTypes.TEXT, allowNull: true },
  pickup_id: { type: DataTypes.STRING, allowNull: true, unique: true }, // Generated pickup ID for completed requests
  workflow_roles: { type: DataTypes.JSON, allowNull: true, defaultValue: [] }, // Array of roles in workflow sequence
  current_workflow_step: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 }, // Current step in workflow
  workflow_history: { type: DataTypes.JSON, allowNull: true, defaultValue: [] }, // History of workflow steps
  workflow_completed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }, // Whether workflow is complete
}, {
  tableName: "Requests",
  timestamps: true,
});

// associations
User.hasMany(Request, { foreignKey: "user_id" });
Request.belongsTo(User, { foreignKey: "user_id" });

RequestType.hasMany(Request, { foreignKey: "type_id" });
Request.belongsTo(RequestType, { foreignKey: "type_id", required: false }); // Make association optional for custom types

Department.hasMany(Request, { foreignKey: "department_id" });
Request.belongsTo(Department, { foreignKey: "department_id" });

export default Request;
