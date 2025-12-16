import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import Lead from "../models/leadModel.js";


export const signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "All fields are required!",
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        message: "User already exists!",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });
    return res.status(201).json({
      message: "User created successfully!",
      user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong!",
      error: error,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "All fields are required!",
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        message: "User does not exist!",
      });
    }

    const comparePassword = await bcrypt.compare(password, user.password);
    if (!comparePassword) {
      return res.status(400).json({
        message: "Password is incorrect!",
      });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });
    return res.status(200).json({
      message: "Login successful!",
      user,
      token,
      role: user.role,
      name: user.name
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong!",
      error: error,
    });
  }
};

export const getAgentPerformance = async (req, res) => {
  try {
    const leads = await Lead.find({ status: "Closed" });
    const totalVisits = leads.length;
    const closedDeals = leads.filter((lead) => lead.status === "Closed").length;
    const agentPerformance = (closedDeals / totalVisits) * 100;
    res.status(200).json({
      message: "Agent performance fetched successfully",
      agentPerformance,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
}