import sendEmail from "../utils/sendEmail.js";
import Event from "../model/Event.js";

// get /api/event all
export const getAllEvents = async (req, res) => {
  const requestUserId = req.user._id;
  const requestUserRole = req.user.role;
  let events;
  if (
    requestUserRole === "admin" ||
    requestUserRole === "user" ||
    requestUserRole === "viewer"
  ) {
    events = await Event.find();
  } else if ((requestUserRole === "user", "viewer", "admin")) {
    events = await Event.find({ createdBy: requestUserId });
  }
  res.status(200).json({
    status: "success",
    results: events.length,
    date: events,
    message: "Events fetched successfully",
  });
};

// post /api/event/ create event
export const createEvent = async (req, res) => {
  try {
    console.log("Request body:", req.body);
    console.log("User (from req.user):", req.user); // Check if req.user is populated

    if (!req.user || !req.user._id || !req.user.email || !req.user.name) {
      return res.status(401).json({
        status: "error",
        message:
          "Authentication failed: User information is missing or incomplete.",
      });
    }

    const {
      title,
      description,
      date,
      location,
      category,
      viptickets,
      regulartickets,
      totalSeats,
      organizer,
      image,
      video,
    } = req.body;

    if (
      !title ||
      !description ||
      !date ||
      !location ||
      !category ||
      !organizer
    ) {
      return res.status(400).json({
        status: "error",
        message:
          "Title, description, date, location, category, and organizer are required",
      });
    }

    const newEvent = await Event.create({
      // Changed from createEvent to create
      title,
      description,
      date: new Date(date), // Ensure date is a Date object
      location,
      category,
      viptickets,
      regulartickets,
      totalSeats,
      organizer,
      image,
      video,
      createdBy: req.user._id,
    });

    console.log("Event created successfully:", newEvent._id);

    try {
      await sendEmail({
        to: req.user.email,
        subject: "Event Created Successfully",
        text: `Hello ${req.user.name},\n\nYour event "${title}" has been created successfully.\n\nEvent Details:\nTitle: ${title}\nDescription: ${description}\nDate: ${date}\nLocation: ${location}\nCategory: ${category}\nVIP Tickets: ${viptickets}\nRegular Tickets: ${regulartickets}\nTotal Seats: ${totalSeats}\nOrganizer: ${organizer}\n\nThank you for using our Event Management System!`,
      });
    } catch (emailError) {
      console.log("Email sending failed:", emailError.message);
    }

    res.status(201).json({
      status: "success",
      message: "Event created successfully",
      event: newEvent,
    });
  } catch (error) {
    console.error("Create event error:", error);

    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map(
        (err) => err.message
      );
      return res.status(400).json({
        status: "error",
        message: "Validation failed",
        errors: validationErrors,
      });
    }

    res.status(500).json({
      status: "error",
      message: error.message || "Internal server error",
    });
  }
};

// put /api/event/:id
export const updateEvent = async (req, res) => {
  const { id } = req.params;
  const {
    title,
    description,
    date,
    location,
    category,
    viptickets,
    regulartickets,
    totalSeats,
    organizer,
    image,
    video,
  } = req.body;
  const event = await Event.findById(id);
  if (!event) {
    return res.status(404).json({
      status: "error",
      message: "Event not found",
    });
  }
  if (
    event.createdBy.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      status: "error",
      message: "You are not authorized to update this event",
    });
  }
  event.title = title || event.title;
  event.description = description || event.description;
  event.date = date || event.date;
  event.location = location || event.location;
  event.category = category || event.category;
  event.viptickets = viptickets || event.viptickets;
  event.regulartickets = regulartickets || event.regulartickets;
  event.totalSeats = totalSeats || event.totalSeats;
  event.organizer = organizer || event.organizer;
  event.image = image || event.image;
  event.video = video || event.video;
  await event.save();
  res.status(200).json({
    status: "success",
    message: "Event updated successfully",
    event,
  });
  await sendEmail({
    to: req.user.email,
    subject: "Event Updated Successfully",
    text: `Hello ${req.user.name},\n\nYour event "${title}" has been 
        updated successfully.\n\nEvent Details:\nTitle: ${title}\nDescription:
         ${description}\nDate: ${date}\nLocation: ${location}\nCategory: ${category}\nVIP 
         Tickets: ${viptickets}\nRegular Tickets: ${regulartickets}\nTotal Seats: ${totalSeats}
         \nOrganizer: ${organizer}\n\nThank you for using our Event Management System!`,
  });
};

// delete /api/event/:id
export const deleteEvent = async (req, res) => {
  const { id } = req.params;
  const event = await Event.findById(id);
  if (!event) {
    return res.status(404).json({
      status: "error",
      message: "Event not found",
    });
  }
  if (
    event.createdBy.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      status: "error",
      message: "You are not authorized to delete this event",
    });
  }
  await event.remove();
  res.status(200).json({
    status: "success",
    message: "Event deleted successfully",
  });
  await sendEmail({
    to: req.user.email,
    subject: "Event Deleted Successfully",
    text: `Hello ${req.user.name},\n\nYour event "${event.title}" has been deleted successfully.\n\nThank you for using our Event Management System!`,
  });
};
