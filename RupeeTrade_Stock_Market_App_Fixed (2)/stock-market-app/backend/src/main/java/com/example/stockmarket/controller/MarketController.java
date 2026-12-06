package com.example.stockmarket.controller;
import com.example.stockmarket.service.MarketService; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/market") public class MarketController {private final MarketService market;public MarketController(MarketService m){market=m;}@GetMapping("/stocks") public List<Map<String,Object>> stocks(){return market.all();}@GetMapping("/{symbol}") public Map<String,Object> quote(@PathVariable String symbol){return market.quote(symbol.toUpperCase());}}
