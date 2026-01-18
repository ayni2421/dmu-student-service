import Registrar from '../models/Registrar.js';

export const createRegistrar = async (req, res) => {
  try {
    const { name, description, contactInfo } = req.body;
    const registrar = await Registrar.create({ name, description, contactInfo });
    res.status(201).json(registrar);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getRegistrars = async (req, res) => {
  try {
    const registrars = await Registrar.findAll();
    res.status(200).json(registrars);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getRegistrarById = async (req, res) => {
  try {
    const registrar = await Registrar.findByPk(req.params.id);
    if (registrar) {
      res.status(200).json(registrar);
    } else {
      res.status(404).json({ message: 'Registrar not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateRegistrar = async (req, res) => {
  try {
    const { name, description, contactInfo } = req.body;
    const registrar = await Registrar.findByPk(req.params.id);

    if (registrar) {
      registrar.name = name || registrar.name;
      registrar.description = description || registrar.description;
      registrar.contactInfo = contactInfo || registrar.contactInfo;

      const updatedRegistrar = await registrar.save();
      res.status(200).json(updatedRegistrar);
    } else {
      res.status(404).json({ message: 'Registrar not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteRegistrar = async (req, res) => {
  try {
    const registrar = await Registrar.findByPk(req.params.id);

    if (registrar) {
      await registrar.destroy();
      res.status(200).json({ message: 'Registrar removed' });
    } else {
      res.status(404).json({ message: 'Registrar not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
