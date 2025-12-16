import mongoose from "mongoose";
import Property from "../models/propertyModel.js";
import { Booking } from "../models/bookingModel.js";

export const createBooking = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { propertyId, customerName, customerNumber, date, time } = req.body;

    const existing = await Booking.findOne({
      propertyId,
      customerName,
      status: { $in: ["Pending", "Confirmed"] },
    });

    const bookingUniqueId = `BOOK-${Math.floor(
      100000 + Math.random() * 900000
    )}`;

    if (existing) {
      throw new Error(
        "Customer already has an active booking for this property"
      );
    }

    const property = await Property.findOne({ propertyId }).session(session);
    if (!property) throw new Error("Property not found");

    const slot = property.visitSlots.find(
      (s) => s.date === date && `${s.startTime}-${s.endTime}` === time
    );

    if (!slot) throw new Error("Slot not found");
    if (slot.fullyBooked) throw new Error("Slot is fully booked");

    const booking = await Booking.create(
      [
        {
          bookingId: bookingUniqueId,
          propertyId,
          customerName,
          customerNumber,
          date,
          time,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({ message: "Booking created", booking });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ message: error.message });
  }
};

export const approveBooking = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { bookingId, action } = req.body;

    const booking = await Booking.findOne({ bookingId }).session(session);
    if (!booking) throw new Error("Booking not found");
    if (booking.status !== "Pending") throw new Error("Invalid booking state");

    const property = await Property.findOne({
      propertyId: booking.propertyId,
    }).session(session);
    if (!property) throw new Error("Property not found");

    const slot = property.visitSlots.find(
      (s) =>
        s.date === booking.date &&
        `${s.startTime}-${s.endTime}` === booking.time
    );

    if (!slot) throw new Error("Slot not found");

    if (action === "Confirm") {
      if (slot.fullyBooked) throw new Error("Slot already full");
      slot.visitors.push(booking.customerName);
      booking.status = "Confirmed";
    }

    if (action === "Reject") {
      booking.status = "Cancelled";
    }

    await property.save({ session });
    await booking.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({ message: "Booking updated", booking });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ message: error.message });
  }
};

export const startAutoCancelScheduler = () => {
  console.log("[AUTO-CANCEL] Scheduler started");

  setInterval(async () => {
    try {
      const TWO_HOURS_AGO = new Date(Date.now() - 2 * 60 * 60 * 1000);

      const result = await Booking.updateMany(
        {
          status: "Pending",
          createdAt: { $lt: TWO_HOURS_AGO },
        },
        { status: "Cancelled" }
      );

      if (result.modifiedCount > 0) {
        console.log(
          `[AUTO-CANCEL] Cancelled ${result.modifiedCount} pending bookings`
        );
      }
    } catch (error) {
      console.error("[AUTO-CANCEL ERROR]", error.message);
    }
  }, 10 * 60 * 1000);
};


export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find();
    res
      .status(200)
      .json({ message: "Bookings fetched successfully", bookings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      customerName: req.params.customerName,
    });
    res
      .status(200)
      .json({ message: "Bookings fetched successfully", bookings });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};
