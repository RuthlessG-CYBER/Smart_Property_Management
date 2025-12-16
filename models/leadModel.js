import mongoose from "mongoose";

const leadSchema = new mongoose.Schema(
  {
    leadId: {
      type: String,
      required: true,
      unique: true,
    },

    bookingId: {
      type: String,
      required: true,
      unique: true,
    },

    customerName: {
      type: String,
      required: true,
    },

    contactNumber: {
      type: String,
      required: true,
    },

    interestedPropertyIds: [
      {
        type: String,
      },
    ],

    status: {
      type: String,
      enum: ["New", "Contacted", "Visited", "Negotiating", "Closed", "Lost"],
      default: "Contacted",
    },

    leadScore: {
      type: Number,
      default: 30,
      max: 100,
    },

    isHotLead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Lead", leadSchema);
