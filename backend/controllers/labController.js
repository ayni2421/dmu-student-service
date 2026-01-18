import Lab from '../models/Lab.js';

export const createLab = async (req, res) => {
  try {
    const { name, description, imageUrl } = req.body;
    const lab = await Lab.create({ name, description, imageUrl });
    res.status(201).json(lab);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getLabs = async (req, res) => {
  try {
    const labs = await Lab.findAll();
    res.status(200).json(labs);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getLabById = async (req, res) => {
  try {
    const lab = await Lab.findByPk(req.params.id);
    if (lab) {
      res.status(200).json(lab);
    } else {
      res.status(404).json({ message: 'Lab not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateLab = async (req, res) => {
  try {
    const { name, description, imageUrl } = req.body;
    const lab = await Lab.findByPk(req.params.id);

    if (lab) {
      lab.name = name || lab.name;
      lab.description = description || lab.description;
      lab.imageUrl = imageUrl || lab.imageUrl;

      const updatedLab = await lab.save();
      res.status(200).json(updatedLab);
    } else {
      res.status(404).json({ message: 'Lab not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteLab = async (req, res) => {
  try {
    const lab = await Lab.findByPk(req.params.id);

    if (lab) {
      await lab.destroy();
      res.status(200).json({ message: 'Lab removed' });
    } else {
      res.status(404).json({ message: 'Lab not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
