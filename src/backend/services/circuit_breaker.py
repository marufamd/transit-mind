import time
import logging

logger = logging.getLogger(__name__)

class CircuitBreaker:
    def __init__(self, failure_threshold=3, recovery_timeout=300):
        self.failure_threshold = failure_threshold
        self.recovery_timeout = recovery_timeout
        self.failures = 0
        self.last_failure_time = 0
        self.state = "CLOSED"

    def record_failure(self):
        self.failures += 1
        self.last_failure_time = time.time()
        logger.warning(f"Circuit Breaker: Failure {self.failures}/{self.failure_threshold} recorded.")
        if self.failures >= self.failure_threshold:
            self.state = "OPEN"
            logger.error(f"Circuit Breaker OPENED. Polling suspended for {self.recovery_timeout}s.")

    def record_success(self):
        if self.state != "CLOSED":
            logger.info("Circuit Breaker CLOSED. Normal operations resumed.")
        self.failures = 0
        self.state = "CLOSED"

    def can_execute(self) -> bool:
        if self.state == "CLOSED":
            return True
        if self.state == "OPEN":
            # Check if recovery timeout has passed
            time_since_failure = time.time() - self.last_failure_time
            if time_since_failure > self.recovery_timeout:
                logger.info("Circuit Breaker HALF-OPEN. Attempting recovery poll.")
                self.state = "HALF-OPEN"
                return True
            return False
        # If HALF-OPEN we can execute exactly once
        if self.state == "HALF-OPEN":
            self.state = "OPEN" # Go back to open, if it succeeds it will close.
            return True
        return False

# Global instance for GTFS-RT feed
gtfs_circuit_breaker = CircuitBreaker()
