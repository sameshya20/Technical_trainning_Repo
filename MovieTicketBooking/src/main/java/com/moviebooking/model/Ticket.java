package com.moviebooking.model;
import java.time.LocalDateTime; import java.util.UUID;
public class Ticket {
 private final String ticketNumber=UUID.randomUUID().toString(); private final String bookingId; private final LocalDateTime issuedAt=LocalDateTime.now();
 public Ticket(String bookingId){this.bookingId=bookingId;} public String getTicketNumber(){return ticketNumber;}
 public String getBookingId(){return bookingId;} public LocalDateTime getIssuedAt(){return issuedAt;}
}
