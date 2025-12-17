import express from "express"
import { signup, login, getAgentPerformance } from "../controllers/userController.js";
import { createProperty, getTopProperties, addSlots } from "../controllers/propertyController.js";
import { getAllProperties, editProperty, deleteProperty } from "../controllers/propertyController.js";
import { createBooking, approveBooking, getAllBookings, getBookings } from "../controllers/bookingController.js";
import {
  createLead,
  updateLeads,
  getLead,
  getTotalLeads,
  getActiveLeads,
  getClosedDeals,
  getVisitsByLead,
  getHotLeads,
  getConversionRate
} from "../controllers/leadController.js";


export const router = express.Router();


// For Auth
router.post("/auth/signup", signup);
router.post("/auth/login", login);
router.get("/auth/agentPerformance", getAgentPerformance);

router.get("/property/getTop", getTopProperties);


// For Property
router.post("/property/create", createProperty);
router.get("/property/getAll", getAllProperties);
router.put("/property/edit/:propertyId", editProperty);
router.delete("/property/delete/:propertyId", deleteProperty);
router.post("/property/addSlots/:propertyId", addSlots);

// For Booking
router.post("/bookings", createBooking);
router.patch("/bookings/approve", approveBooking);
router.get("/property/bookings", getAllBookings);
router.get("/property/bookings/:customerName", getBookings);


// For Lead
router.post("/lead/create", createLead);
router.get("/lead/get/:bookingId", getLead);
router.put("/lead/update/:leadId", updateLeads);


// For Stats
router.get("/stats/totalLeads", getTotalLeads);
router.get("/stats/activeLeads", getActiveLeads);
router.get("/stats/closedDeals", getClosedDeals);
router.get("/stats/visitsByLead", getVisitsByLead);
router.get("/stats/hotLeads", getHotLeads);
router.get("/stats/conversionRate", getConversionRate);
