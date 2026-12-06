package com.example.stockmarket.repository;
import com.example.stockmarket.model.Trade; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List;
public interface TradeRepository extends JpaRepository<Trade,Long>{ List<Trade> findByUserIdOrderByTradedAtDesc(Long userId); }
