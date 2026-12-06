package com.example.stockmarket.dto;
import jakarta.validation.constraints.*;
public record TradeRequest(@NotBlank String symbol,@Pattern(regexp="BUY|SELL") String side,@NotNull @Min(1) @Max(100000) Integer quantity) {}
