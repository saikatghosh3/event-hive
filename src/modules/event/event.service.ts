import { AppError } from "../../middleware/error.middleware.js";
import {
  eventRepository,
  type CreateEventData,
  type EventRow,
  type EventUpdates,
  type EventWithOrganizer,
} from "./event.repository.js";

type Role = "attendee" | "organizer";

const createEvent = async (payload: CreateEventData, organizerId: number) => {
  return eventRepository.createEvent(payload, organizerId);
};

const getEvents = async (search?: string) => {
  return eventRepository.getAllEvents(search);
};

const getEventById = async (id: number): Promise<EventWithOrganizer> => {
  const event = await eventRepository.findEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  const organizer = await eventRepository.findOrganizerById(event.organizer_id);
  if (!organizer) {
    throw new AppError(404, "Organizer not found");
  }

  return {
    id: event.id,
    title: event.title,
    description: event.description,
    category: event.category,
    date: event.date,
    location: event.location,
    total_seats: event.total_seats,
    available_seats: event.available_seats,
    price: event.price,
    organizer_id: event.organizer_id,
    organizer,
    created_at: event.created_at,
    updated_at: event.updated_at,
  };
};

const updateEvent = async (
  id: number,
  payload: EventUpdates,
  userId: number,
  role: Role,
): Promise<EventRow> => {
  const event = await eventRepository.findEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (role !== "organizer" || event.organizer_id !== userId) {
    throw new AppError(403, "Forbidden");
  }

  let availableSeats: number | undefined;
  if (payload.total_seats !== undefined) {
    const sold = await eventRepository.countSoldTickets(id);
    if (payload.total_seats < sold) {
      throw new AppError(400, "Total seats cannot be lower than sold tickets");
    }

    availableSeats = payload.total_seats - sold;
  }

  const updated = await eventRepository.updateEvent(id, payload, availableSeats);
  if (!updated) {
    throw new AppError(400, "No fields to update");
  }

  return updated;
};

const deleteEvent = async (id: number, userId: number, role: Role) => {
  const event = await eventRepository.findEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (role !== "organizer" || event.organizer_id !== userId) {
    throw new AppError(403, "Forbidden");
  }

  if (await eventRepository.hasConfirmedBookings(id)) {
    throw new AppError(400, "Event has confirmed bookings");
  }

  await eventRepository.deleteEvent(id);
};

export const eventService = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
