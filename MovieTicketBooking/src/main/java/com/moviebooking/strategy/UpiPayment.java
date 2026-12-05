package com.moviebooking.strategy;
public class UpiPayment implements PaymentStrategy {
 public boolean pay(double amount){System.out.println("Processing UPI payment: Rs. "+amount);return amount>0;}
}
