from ..database import log_feedback, get_learning_stats

class LearningAgent:
    def __init__(self):
        self.name = "Learning Agent"
        self.description = "Maintains optimization feedback loop, evaluates correctness, and adjusts forecasting confidence weightings."

    def evaluate_remediation(self, action_id, success, pre_health, post_health):
        """
        Logs feedback from a remediation action, recalculates system confidence weights,
        and returns the updated learning statistics.
        """
        # Calculate how much the system health improved
        health_improvement = post_health - pre_health
        
        # Accuracy delta indicates how correct the system's prediction of recovery was
        # If success is True and health improved, accuracy delta is positive
        if success:
            rating = 1
            accuracy_delta = max(0.01, health_improvement / 100.0)
        else:
            rating = 0
            accuracy_delta = min(-0.01, health_improvement / 100.0)

        # Log to db and update accuracy coefficient
        new_coeff = log_feedback(
            action_id=action_id,
            rating=rating,
            system_health_pre=pre_health,
            system_health_post=post_health,
            accuracy_delta=accuracy_delta
        )
        
        stats = get_learning_stats()
        return {
            "success": True,
            "new_accuracy_coefficient": new_coeff,
            "stats": stats
        }

    def get_stats(self):
        """
        Returns the current state of learning metrics.
        """
        return get_learning_stats()
