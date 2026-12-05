package com.moviebooking.service;
import com.moviebooking.enums.BookingStatus;
import com.moviebooking.model.*;
import com.moviebooking.strategy.PaymentStrategy;
import java.util.List;
public class BookingService {
 public Booking createBooking(User user,Show show,List<String> ids){
  if(!show.reserveSeats(ids))throw new IllegalStateException("One or more seats are unavailable.");
  double total=ids.stream().map(show::getSeat).mapToDouble(Seat::getPrice).sum();
  return new Booking(user,show,ids,total);
 }
 public boolean payAndConfirm(Booking booking,PaymentStrategy strategy){
  if(booking.getStatus()!=BookingStatus.PENDING)throw new IllegalStateException("Booking is not pending.");
  boolean success=strategy.pay(booking.getTotalAmount());
  if(success){booking.getShow().confirmSeats(booking.getSeatIds());booking.setStatus(BookingStatus.CONFIRMED);booking.setTicket(new Ticket(booking.getId()));}
  else{booking.getShow().releaseSeats(booking.getSeatIds());booking.setStatus(BookingStatus.FAILED);}
  return success;
 }
}
