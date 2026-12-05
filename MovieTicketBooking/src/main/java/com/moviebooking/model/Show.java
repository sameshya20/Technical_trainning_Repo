package com.moviebooking.model;
import com.moviebooking.enums.SeatStatus;
import java.time.LocalDateTime;
import java.util.*;
public class Show {
 private final String id,theatreName; private final Movie movie; private final LocalDateTime startTime;
 private final Map<String,Seat> seats=new LinkedHashMap<>();
 public Show(String id,Movie movie,String theatreName,LocalDateTime startTime,List<Seat> seats){
  this.id=id;this.movie=movie;this.theatreName=theatreName;this.startTime=startTime;
  for(Seat seat:seats)this.seats.put(seat.getId(),seat);
 }
 public synchronized boolean reserveSeats(List<String> ids){
  if(ids==null||ids.isEmpty()||new HashSet<>(ids).size()!=ids.size())return false;
  for(String id:ids){Seat s=seats.get(id);if(s==null||s.getStatus()!=SeatStatus.AVAILABLE)return false;}
  for(String id:ids)seats.get(id).setStatus(SeatStatus.LOCKED); return true;
 }
 public synchronized void confirmSeats(List<String> ids){
  for(String id:ids){Seat s=seats.get(id);if(s==null||s.getStatus()!=SeatStatus.LOCKED)throw new IllegalStateException("Seat not locked: "+id);}
  for(String id:ids)seats.get(id).setStatus(SeatStatus.BOOKED);
 }
 public synchronized void releaseSeats(List<String> ids){for(String id:ids){Seat s=seats.get(id);if(s!=null&&s.getStatus()==SeatStatus.LOCKED)s.setStatus(SeatStatus.AVAILABLE);}}
 public Seat getSeat(String id){return seats.get(id);} public String getId(){return id;} public Movie getMovie(){return movie;}
 public String getTheatreName(){return theatreName;} public LocalDateTime getStartTime(){return startTime;}
}
