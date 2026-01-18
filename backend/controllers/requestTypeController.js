
import RequestType  from "../models/RequestType.js";

export const listRequestTypes = async (req, res) => {
  try {
    const types = await RequestType.findAll();
    res.json(types);
  } catch (error) {
    console.error("Error fetching request types:", error);
    res.status(500).json({ message: "Failed to fetch request types" });
  }
};
