# Movie Ticket Booking System — LLD in Java

Core Java 17 practice project. No external libraries or database required.

## Run
From this folder:
```bash
javac -d out $(find src/main/java -name "*.java")
java -cp out com.moviebooking.Main
```
On Windows PowerShell, compile using:
```powershell
Get-ChildItem -Recurse src/main/java -Filter *.java | ForEach-Object { $_.FullName } | Set-Content sources.txt
javac -d out @sources.txt
java -cp out com.moviebooking.Main
```

## Concepts
- OOP: encapsulation, composition, and service classes
- Enums for seat and booking states
- Strategy pattern for payment methods
- Synchronized seat reservation to prevent duplicate reservations within one JVM

This is an in-memory learning demo. Production systems need persistent storage, distributed locking,
seat-hold expiry, payment-provider integration, transactions, and failure recovery.
