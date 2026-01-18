
import StudentProfile from "../models/StudentProfile.js";
import Department from "../models/Department.js";
import User from "../models/User.js";

const buildDefaultStudentId = (userId) =>
  `DMU-${String(userId || "")
    .padStart(6, "0")}`;

const parseJsonField = (value, fallback) => {
  if (value === undefined || value === null || value === "") return fallback;
  if (Array.isArray(value) || typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch (error) {
    console.warn("Unable to parse JSON field:", error.message);
    return fallback;
  }
};

export const buildAcademicSnapshot = (user, profileInstance) => {
  if (!user) return {};
  const profile = profileInstance ? profileInstance.toJSON?.() ?? profileInstance : {};
  const departmentName = profile?.Department?.name || profile?.department?.name || null;

  return {
    studentId: profile?.student_id || buildDefaultStudentId(user.id),
    name: user.name,
    email: user.email,
    department: departmentName,
    program: profile?.program || departmentName || null,
    enrollmentYear: profile?.enrollment_year || null,
    currentYear: profile?.current_year || null,
    currentSemester: profile?.current_semester || null,
    cgpa: profile?.cgpa ?? null,
    creditsCompleted: profile?.credits_completed ?? null,
    academicStatus: profile?.academic_status || null,
    advisorName: profile?.advisor_name || null,
    gradeHistory: Array.isArray(profile?.grade_history) ? profile.grade_history : [],
    phone: profile?.phone || null,
  };
};

// get profile
export const getStudentProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({
      where: { user_id: req.user.id },
      include: [Department],
    });

    if (!profile) {
      return res.json({
        student_id: buildDefaultStudentId(req.user.id),
        Department: null,
      });
    }

    const response = profile.toJSON();
    response.student_id = response.student_id || buildDefaultStudentId(req.user.id);
    return res.json(response);
  } catch (err) {
    console.error("Error getting student profile:", err);
    res.status(500).json({ message: "Failed to get profile" });
  }
};

// update or create profile
export const updateStudentProfile = async (req, res) => {
  try {
    const {
      phone,
      dob,
      enrollment_year: snakeEnrollmentYear,
      enrollmentYear: camelEnrollmentYear,
      address,
      department_id: snakeDepartmentId,
      departmentId: camelDepartmentId,
      student_id,
      studentId,
      program,
      current_year,
      currentYear,
      current_semester,
      currentSemester,
      cgpa,
      credits_completed,
      creditsCompleted,
      academic_status,
      academicStatus,
      advisor_name,
      advisorName,
      grade_history,
      gradeHistory,
    } = req.body;

    const enrollment_year = snakeEnrollmentYear ?? camelEnrollmentYear ?? null;
    const department_id = snakeDepartmentId ?? camelDepartmentId ?? null;
    const resolvedStudentId = (student_id ?? studentId)?.trim() || null;
    const resolvedCurrentYear = current_year ?? currentYear ?? null;
    const resolvedCurrentSemester = current_semester ?? currentSemester ?? null;
    const resolvedCredits = credits_completed ?? creditsCompleted ?? null;
    const resolvedAcademicStatus = academic_status ?? academicStatus ?? null;
    const resolvedAdvisor = advisor_name ?? advisorName ?? null;
    const resolvedGradeHistory = parseJsonField(grade_history ?? gradeHistory, undefined);

    let profile = await StudentProfile.findOne({
      where: { user_id: req.user.id },
    });

    const payload = {
      phone,
      dob,
      enrollment_year,
      address,
      department_id,
      student_id: resolvedStudentId,
      program,
      current_year: resolvedCurrentYear,
      current_semester: resolvedCurrentSemester,
      cgpa: cgpa ?? null,
      credits_completed: resolvedCredits,
      academic_status: resolvedAcademicStatus,
      advisor_name: resolvedAdvisor,
    };

    if (resolvedGradeHistory !== undefined) {
      payload.grade_history = resolvedGradeHistory;
    }

    if (profile) {
      await profile.update(payload);
    } else {
      profile = await StudentProfile.create({
        user_id: req.user.id,
        ...payload,
      });
    }

    const updatedProfile = await StudentProfile.findOne({
      where: { user_id: req.user.id },
      include: [Department],
    });

    res.json(updatedProfile);
  } catch (err) {
    console.error("Error updating student profile:", err);
    res.status(500).json({ message: "Failed to update profile" });
  }
};

export const getAcademicSummary = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({
      where: { user_id: req.user.id },
      include: [Department],
    });

    const snapshot = buildAcademicSnapshot(req.user, profile);
    res.json(snapshot);
  } catch (err) {
    console.error("Error building academic summary:", err);
    res.status(500).json({ message: "Failed to load academic summary" });
  }
};
