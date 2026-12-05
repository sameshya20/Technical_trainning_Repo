package com.moviebooking.model;
import com.moviebooking.enums.BookingStatus;
import java.util.*;
public class Booking {
 private final String id=UUID.randomUUID().toString(); private final User user; private final Show show;
 private final List<String> seatIds; private final double totalAmount; private BookingStatus status=BookingStatus.PENDING; private Ticket ticket;
 public Booking(User user,Show show,List<String> seatIds,double totalAmount){this.user=user;this.show=show;this.seatIds=List.copyOf(seatIds);this.totalAmount=totalAmount;}
 public String getId(){return id;} public User getUser(){return user;} public Show getShow(){return show;}
 public List<String> getSeatIds(){return seatIds;} public double getTotalAmount(){return totalAmount;}
 public BookingStatus getStatus(){return status;} public void setStatus(BookingStatus s){status=s;}
 public Ticket getTicket(){return ticket;} public void setTicket(Ticket t){ticket=t;}
}
