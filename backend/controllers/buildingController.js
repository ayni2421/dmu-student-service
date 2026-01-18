import Building from '../models/Building.js';

export const createBuilding = async (req, res) => {
  try {
    const { name, description, imageUrl } = req.body;
    const building = await Building.create({ name, description, imageUrl });
    res.status(201).json(building);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all buildings
// @route   GET /api/buildings
// @access  Authenticated
export const getBuildings = async (req, res) => {
  try {
    const buildings = await Building.findAll();
    res.status(200).json(buildings);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get building by ID
// @route   GET /api/buildings/:id
// @access  Authenticated
export const getBuildingById = async (req, res) => {
  try {
    const building = await Building.findByPk(req.params.id);
    if (building) {
      res.status(200).json(building);
    } else {
      res.status(404).json({ message: 'Building not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a building
// @route   PUT /api/buildings/:id
// @access  Admin
export const updateBuilding = async (req, res) => {
  try {
    const { name, description, imageUrl } = req.body;
    const building = await Building.findByPk(req.params.id);

    if (building) {
      building.name = name || building.name;
      building.description = description || building.description;
      building.imageUrl = imageUrl || building.imageUrl;

      const updatedBuilding = await building.save();
      res.status(200).json(updatedBuilding);
    } else {
      res.status(404).json({ message: 'Building not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a building
// @route   DELETE /api/buildings/:id
// @access  Admin
export const deleteBuilding = async (req, res) => {
  try {
    const building = await Building.findByPk(req.params.id);

    if (building) {
      await building.destroy();
      res.status(200).json({ message: 'Building removed' });
    } else {
      res.status(404).json({ message: 'Building not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
