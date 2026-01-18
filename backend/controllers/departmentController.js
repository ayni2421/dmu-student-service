import Department from '../models/Department.js';
export const createDepartment = async (req, res) => {
  try {
    const { name, description, yearsOfStudy } = req.body;
    const department = await Department.create({ name, description, yearsOfStudy });
    res.status(201).json(department);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.findAll();
    res.status(200).json(departments);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findByPk(req.params.id);
    if (department) {
      res.status(200).json(department);
    } else {
      res.status(404).json({ message: 'Department not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


export const updateDepartment = async (req, res) => {
  try {
    const { name, description, yearsOfStudy } = req.body;
    const department = await Department.findByPk(req.params.id);

    if (department) {
      department.name = name || department.name;
      department.description = description || department.description;
      department.yearsOfStudy = yearsOfStudy || department.yearsOfStudy;

      const updatedDepartment = await department.save();
      res.status(200).json(updatedDepartment);
    } else {
      res.status(404).json({ message: 'Department not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findByPk(req.params.id);

    if (department) {
      await department.destroy();
      res.status(200).json({ message: 'Department removed' });
    } else {
      res.status(404).json({ message: 'Department not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
