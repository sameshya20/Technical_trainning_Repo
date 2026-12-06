package com.example.stockmarket.model;
import jakarta.persistence.*; import java.math.BigDecimal; import java.time.LocalDateTime;
@Entity @Table(name="trades") public class Trade {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false) private Long userId=1L;
 @Column(nullable=false,length=20) private String symbol;
 @Column(nullable=false,length=5) private String side;
 @Column(nullable=false) private Integer quantity;
 @Column(nullable=false,precision=15,scale=2) private BigDecimal price;
 @Column(nullable=false,precision=15,scale=2) private BigDecimal total;
 @Column(nullable=false) private LocalDateTime tradedAt=LocalDateTime.now();
 public Trade(){} public Trade(String s,String side,Integer q,BigDecimal p){this.symbol=s;this.side=side;this.quantity=q;this.price=p;this.total=p.multiply(BigDecimal.valueOf(q));}
 public Long getId(){return id;} public Long getUserId(){return userId;} public String getSymbol(){return symbol;} public String getSide(){return side;} public Integer getQuantity(){return quantity;} public BigDecimal getPrice(){return price;} public BigDecimal getTotal(){return total;} public LocalDateTime getTradedAt(){return tradedAt;}
}
