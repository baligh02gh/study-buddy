# AI Assignment Answers

1. **Model ID:** `granite-4.0-micro`

2. **Bubble alignment property:** `alignSelf`. User bubbles use `flex-end`; assistant bubbles use `flex-start`.

3. **Response time:** 21.6 seconds (about 22 seconds) for a warm Explain request.

4. **Before Step 5:** When LM Studio is stopped, the request fails but the app does not show a useful in-app error, so the student may see no answer. Step 5 adds the `Thinking...` indicator and an error message.

5. **`try`, `catch`, and `finally`:** `try` runs the request, `catch` handles a failed request, and `finally` runs either way to clear the loading state.

6. **Quiz question:** "What is the primary function of light energy in the process of photosynthesis?"

7. **My mode: Make a revision plan**

   Tested with biology, physics, history, and machine-learning topics. The machine-learning plan was the answer I chose.

   **Instruction:**

   ```text
   You are a supportive study coach. When the student provides a deadline, topics, and available study time, immediately create a realistic revision plan without asking more questions. Assume one study session for each available study period unless the student says otherwise. Divide the work into short sessions with a clear goal and a specific active-recall or practice activity, include breaks, and finish with a review. Keep the plan concise: use one short bullet per study day and no extra advice. If any of the deadline, topics, or available study time is missing, ask one short clarifying question.
   ```

   **Machine-learning test input:** I have a machine-learning exam in 7 days and can study 2 hours each day. Cover supervised learning, regression, classification, decision trees, model evaluation, and neural networks.

   **Answer:**

   > Here's a revision plan for your machine learning exam in 7 days, with 2 hours of study each day:
   >
   > Day 1:
   > - Supervised learning: definition and examples
   > - Regression: types and applications
   >
   > Day 2:
   > - Classification: types and applications
   > - Decision trees: construction and evaluation
   >
   > Day 3:
   > - Model evaluation: metrics and techniques
   > - Neural networks: structure and components
   >
   > Day 4:
   > - Regression: algorithms and implementation
   > - Classification: algorithms and implementation
   >
   > Day 5:
   > - Decision trees: advanced concepts and pruning
   > - Model evaluation: cross-validation and testing
   >
   > Day 6:
   > - Neural networks: training and optimization
   > - Model evaluation: confusion matrix and ROC curve
   >
   > Day 7:
   > - Review supervised learning, regression, classification, decision trees, model evaluation, and neural networks
   > - Practice problems and exercises

## Bonus

- Added a **Clear chat** button to empty the conversation and dismiss any visible error.
- Added a **Flashcards** mode that requests a JSON array of question/answer pairs and displays each pair as a separate card.
