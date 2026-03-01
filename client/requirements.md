## Packages
framer-motion | Page transitions and scroll-triggered animations for a premium feel
date-fns | Human-readable date formatting for research history

## Notes
- Tailwind CSS relies on specific CSS variables for styling. The generated index.css handles these.
- Assuming the backend properly returns `result` as a JSON object matching `AnalysisResult` when `status === 'complete'`.
- Using `refetchInterval` in `@tanstack/react-query` to poll the API every 2s until the agent completes its analysis.
