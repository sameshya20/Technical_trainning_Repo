package com.moviebooking.strategy;
public class CardPayment implements PaymentStrategy {
 public boolean pay(double amount){System.out.println("Processing card payment: Rs. "+amount);return amount>0;}
}
