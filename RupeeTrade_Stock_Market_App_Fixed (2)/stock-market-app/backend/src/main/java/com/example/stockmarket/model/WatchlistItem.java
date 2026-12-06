package com.example.stockmarket.model;
import jakarta.persistence.*; import java.time.LocalDateTime;
@Entity @Table(name="watchlist", uniqueConstraints=@UniqueConstraint(columnNames={"user_id","symbol"})) public class WatchlistItem {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id; @Column(name="user_id",nullable=false) private Long userId=1L; @Column(nullable=false,length=20) private String symbol; private LocalDateTime addedAt=LocalDateTime.now();
 public WatchlistItem(){} public WatchlistItem(String s){symbol=s;} public Long getId(){return id;} public String getSymbol(){return symbol;} public LocalDateTime getAddedAt(){return addedAt;}
}
