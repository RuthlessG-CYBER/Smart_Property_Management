import Lead from "../models/leadModel.js";
import { Booking } from "../models/bookingModel.js";

export const createLead = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const id = bookingId;
    if (!id) {
      return res.status(400).json({ message: "Booking ID is required" });
    }

    const booking = await Booking.findOne({ bookingId });
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (!booking.customerNumber) {
      return res.status(400).json({
        message: "Customer number missing in booking",
      });
    }

    if (booking.status !== "Confirmed") {
      return res.status(400).json({
        message: "Lead can only be created for confirmed bookings",
      });
    }

    const existingLead = await Lead.findOne({
      contactNumber: booking.customerNumber,
      interestedPropertyIds: { $in: [booking.propertyId] },
    });

    if (existingLead) {
      return res.status(400).json({
        message: "Lead already exists for this customer and property",
      });
    }

    const leadId = `LEAD-${Math.floor(100000 + Math.random() * 900000)}`;

    const lead = await Lead.create({
      bookingId: id,
      leadId,
      customerName: booking.customerName,
      contactNumber: booking.customerNumber,
      interestedPropertyIds: [booking.propertyId],
      status: "Contacted",
      leadScore: 30,
      isHotLead: false,
    });

    res.status(201).json({
      message: "Lead created successfully",
      lead,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateLeads = async (req, res) => {
  try {
    const { status, interestedPropertyIds } = req.body;

    const lead = await Lead.findOne({ leadId: req.params.leadId });
    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    let scoreIncrement = 0;

    if (status && status !== lead.status) {
      switch (status) {
        case "Contacted":
          scoreIncrement = 30;
          break;
        case "Visited":
          scoreIncrement = 20;
          break;
        case "Negotiating":
          scoreIncrement = 30;
          break;
        case "Closed":
          scoreIncrement = 20;
          break;
      }
    }

    lead.status = status || lead.status;

    if (interestedPropertyIds) {
      lead.interestedPropertyIds = interestedPropertyIds;
    }

    lead.leadScore = Math.min(lead.leadScore + scoreIncrement, 100);
    lead.isHotLead = lead.leadScore >= 70;

    await lead.save();

    res.status(200).json({
      message: "Lead updated successfully",
      lead,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


export const getLead = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const lead = await Lead.findOne({ bookingId });

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    res.status(200).json({
      message: "Lead fetched successfully",
      lead,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};



export const getTotalLeads = async (req, res) => {
  try {
    const leads = await Lead.find();
    const totalLeads = leads.length;
    res.status(200).json({
      message: "Total leads fetched successfully",
      totalLeads,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
}



export const getActiveLeads = async (req, res) => {
  try {
    const leads = await Lead.find({ status: "Contacted" });
    const activeLeads = leads.length;
    res.status(200).json({
      message: "Active leads fetched successfully",
      activeLeads,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
}


export const getClosedDeals = async (req, res) => {
  try {
    const leads = await Lead.find({ status: "Closed" });
    const closedDeals = leads.length;
    res.status(200).json({
      message: "Closed deals fetched successfully",
      closedDeals,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
}



export const getVisitsByLead = async (req, res) => {
  try {
    const leads = await Lead.find({ status: "Visited" });
    const totalVisits = leads.length;
    res.status(200).json({
      message: "Visits by lead fetched successfully",
      totalVisits,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
}


export const getHotLeads = async (req, res) => {
  try {
    const leads = await Lead.find({ isHotLead: true });
    const hotLeads = leads.length;
    res.status(200).json({
      message: "Hot leads fetched successfully",
      hotLeads,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
}

export const getConversionRate = async (req, res) => {
  try {
    const leads = await Lead.find();
    const totalLeads = leads.length;
    const closedDeals = leads.filter((lead) => lead.status === "Closed").length;
    const conversionRate = (closedDeals / totalLeads) * 100;
    res.status(200).json({
      message: "Conversion rate fetched successfully",
      conversionRate,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
}