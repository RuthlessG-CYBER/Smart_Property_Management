import Property from "../models/propertyModel.js";

export const createProperty = async (req, res) => {
  try {
    const uniqueId = `PROP-${Math.floor(100000 + Math.random() * 900000)}`;
    const property = await Property.create({
      ...req.body,
      propertyId: uniqueId,
    });
    res
      .status(201)
      .json({ message: "Property created successfully", property });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const editProperty = async (req, res) => {
  try {
    const property = await Property.findOne({
      propertyId: req.params.propertyId,
    });
    if (!property)
      return res.status(404).json({ message: "Property not found" });

    Object.assign(property, req.body);
    await property.save();

    res
      .status(200)
      .json({ message: "Property updated successfully", property });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findOneAndDelete({
      propertyId: req.params.propertyId,
    });
    res
      .status(200)
      .json({ message: "Property deleted successfully", property });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllProperties = async (req, res) => {
  try {
    const properties = await Property.find();
    res
      .status(200)
      .json({ message: "Properties fetched successfully", properties });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getTopProperties = async (req, res) => {
  try {
    const properties = await Property.find()
      .sort({ confirmedVisits: -1 })
      .limit(3);
    res
      .status(200)
      .json({ message: "Top properties fetched successfully", properties });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addSlots = async (req, res) => {
  try {
    const property = await Property.findOne({
      propertyId: req.params.propertyId,
    });
    if (!property)
      return res.status(404).json({ message: "Property not found" });

    property.visitSlots.push(req.body);
    await property.save();
    res.status(200).json({ message: "Slots added successfully", property });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
