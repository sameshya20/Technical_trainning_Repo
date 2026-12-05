package com.moviebooking;
import com.moviebooking.model.*;
import com.moviebooking.service.BookingService;
import com.moviebooking.strategy.CardPayment;
import java.time.LocalDateTime;
import java.util.List;

public class Main {
 public static void main(String[] args) {
  Movie movie = new Movie("M101", "The Last Adventure", 145);
  Show show = new Show("SH101", movie, "PVR Central", LocalDateTime.now().plusDays(1),
   List.of(new Seat("A1",180), new Seat("A2",180), new Seat("B1",220), new Seat("B2",220)));
  User user = new User("U101","Alex Kumar","alex@example.com");
  Booking booking = new BookingService().createBooking(user, show, List.of("A1","B1"));
  boolean paid = new BookingService().payAndConfirm(booking, new CardPayment());
  System.out.println("Movie: " + movie.getTitle());
  System.out.println("Booking: " + booking.getId());
  System.out.println("Seats: " + booking.getSeatIds());
  System.out.println("Total: Rs. " + booking.getTotalAmount());
  System.out.println("Payment successful: " + paid);
  System.out.println("Status: " + booking.getStatus());
  System.out.println("Ticket generated: " + (booking.getTicket() != null));
 }
}
