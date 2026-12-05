package com.moviebooking.model;
import com.moviebooking.enums.SeatStatus;
public class Seat {
 private final String id; private final double price; private SeatStatus status=SeatStatus.AVAILABLE;
 public Seat(String id,double price){this.id=id;this.price=price;}
 public String getId(){return id;} public double getPrice(){return price;} public SeatStatus getStatus(){return status;}
 public void setStatus(SeatStatus status){this.status=status;}
}
