import Request from "../models/Request.js";
import RequestType from "../models/RequestType.js";

export const submitRequest = async (req, res) => {
  try {
    const {
      type_id: snakeTypeId,
      typeId: camelTypeId,
      department_id: snakeDepartmentId,
      departmentId: camelDepartmentId,
      description,
    } = req.body;

    const type_id = snakeTypeId ?? camelTypeId;
    const department_id = snakeDepartmentId ?? camelDepartmentId;

    if (!type_id || !department_id) {
      return res.status(400).json({ message: "type_id and department_id are required" });
    }

    const newReq = await Request.create({
      user_id: req.user.id,
      type_id,
      department_id,
      description,
    });
    res.status(201).json(newReq);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMyRequests = async (req, res) => {
  try {
    const requests = await Request.findAll({
      where: { user_id: req.user.id },
      include: [RequestType],
      order: [["createdAt", "DESC"]],
    });
    res.status(200).json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getRequestTypes = async (req, res) => {
  try {
    const types = await RequestType.findAll();
    res.status(200).json(types);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
