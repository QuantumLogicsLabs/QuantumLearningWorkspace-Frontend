import { useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Flame,
  Layers,
  RefreshCw,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import "./StudyAnalyticsDashboard.css";

const EMPTY_ANALYTICS = {
  streak_days: 0,
  streak_active_today: false,
  quiz_scores_over_time: [],
  topic_accuracy: [],
  flashcard_status: { known: 0, still_learning: 0, total: 0 },
  weakest_topics: [],
  summary: { questions_answered: 0, overall_accuracy_percent: 0 },
};

const CHART_TOOLTIP_STYLE = {
  backgroundColor: "var(--color-modal-bg)",
  border: "1px solid var(--color-card-border)",
  borderRadius: "8px",
  color: "var(--color-text-primary)",
};

function formatDate(value, options) {
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleDateString(undefined, options);
}

export default function StudyAnalyticsDashboard() {
  const { token, handle401 } = useAuth();
  const { showToast } = useToast();
  const [analytics, setAnalytics] = useState(EMPTY_ANALYTICS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const handle401Ref = useRef(handle401);
  const showToastRef = useRef(showToast);

  useEffect(() => {
    handle401Ref.current = handle401;
    showToastRef.current = showToast;
  }, [handle401, showToast]);

  useEffect(() => {
    let active = true;
    if (!token) return;
    const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
    const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

    fetch(`${apiBase}/analytics/dashboard?tz=${encodeURIComponent(userTimezone)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((response) => {
        if (handle401Ref.current(response)) return null;
        if (!response.ok) throw new Error("Failed to load study analytics.");
        return response.json();
      })
      .then((data) => {
        if (!active || !data) return;
        setAnalytics({ ...EMPTY_ANALYTICS, ...data });
      })
      .catch((fetchError) => {
        if (!active) return;
        const message = fetchError.message || "Failed to load study analytics.";
        setError(message);
        showToastRef.current(message, "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, retryCount]);

  const flashcardData = [
    { name: "Known", value: analytics.flashcard_status.known, color: "#22c55e" },
    {
      name: "Still learning",
      value: analytics.flashcard_status.still_learning,
      color: "#f59e0b",
    },
  ];
  const hasFlashcardReviews = analytics.flashcard_status.total > 0;
  const hasQuizScores = analytics.quiz_scores_over_time.length > 0;
  const hasTopicAccuracy = analytics.topic_accuracy.length > 0;

  if (loading) {
    return (
      <div className="analytics-state" role="status">
        <span className="analytics-spinner" />
        <p>Loading your study analytics…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="analytics-state analytics-error" role="alert">
        <AlertTriangle size={24} />
        <p>{error}</p>
        <button
          type="button"
          onClick={() => {
            setError("");
            setLoading(true);
            setRetryCount((count) => count + 1);
          }}
        >
          <RefreshCw size={15} /> Try again
        </button>
      </div>
    );
  }

  return (
    <div className="study-analytics">
      <section className="analytics-summary-grid" aria-label="Study summary">
        <article className="analytics-stat-card">
          <span className="analytics-stat-icon streak"><Flame size={20} /></span>
          <div>
            <p className="analytics-stat-value">{analytics.streak_days} days</p>
            <p className="analytics-stat-label">Activity streak</p>
            <p className="analytics-stat-detail">
              {analytics.streak_active_today ? "Activity logged today" : "Study today to keep it going"}
            </p>
          </div>
        </article>
        <article className="analytics-stat-card">
          <span className="analytics-stat-icon accuracy"><Target size={20} /></span>
          <div>
            <p className="analytics-stat-value">{analytics.summary.overall_accuracy_percent}%</p>
            <p className="analytics-stat-label">Overall quiz accuracy</p>
            <p className="analytics-stat-detail">{analytics.summary.questions_answered} questions answered</p>
          </div>
        </article>
        <article className="analytics-stat-card">
          <span className="analytics-stat-icon known"><Layers size={20} /></span>
          <div>
            <p className="analytics-stat-value">{analytics.flashcard_status.known}</p>
            <p className="analytics-stat-label">Flashcards known</p>
            <p className="analytics-stat-detail">
              {analytics.flashcard_status.still_learning} still learning
            </p>
          </div>
        </article>
        <article className="analytics-stat-card">
          <span className="analytics-stat-icon topics"><Activity size={20} /></span>
          <div>
            <p className="analytics-stat-value">{analytics.topic_accuracy.length}</p>
            <p className="analytics-stat-label">Topics practiced</p>
            <p className="analytics-stat-detail">Based on quiz answers</p>
          </div>
        </article>
      </section>

      <section className="analytics-chart-grid">
        <article className="analytics-card">
          <div className="analytics-card-heading">
            <div>
              <h2>Quiz scores over time</h2>
              <p>Daily accuracy from your quiz answers</p>
            </div>
            <TrendingUp size={19} />
          </div>
          {hasQuizScores ? (
            <div className="analytics-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.quiz_scores_over_time} margin={{ top: 12, right: 12, left: 2, bottom: 4 }}>
                  <CartesianGrid stroke="var(--color-card-border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(value) => formatDate(value, { month: "short", day: "numeric" })}
                    tick={{ fill: "var(--color-text-muted)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(value) => `${value}%`}
                    tick={{ fill: "var(--color-text-muted)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={42}
                  />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    labelFormatter={(value) => formatDate(value, { dateStyle: "medium" })}
                    formatter={(value, _name, item) => [
                      `${value}% (${item.payload.correct}/${item.payload.total})`,
                      "Accuracy",
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="score_percent"
                    name="Accuracy"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#8b5cf6" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="analytics-empty-chart">Complete a quiz to see your score trend.</p>
          )}
        </article>

        <article className="analytics-card">
          <div className="analytics-card-heading">
            <div>
              <h2>Accuracy per topic</h2>
              <p>Quiz performance, lowest accuracy first</p>
            </div>
            <Target size={19} />
          </div>
          {hasTopicAccuracy ? (
            <div className="analytics-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.topic_accuracy.slice(0, 7)}
                  layout="vertical"
                  margin={{ top: 4, right: 18, left: 4, bottom: 4 }}
                >
                  <CartesianGrid stroke="var(--color-card-border)" strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tickFormatter={(value) => `${value}%`}
                    tick={{ fill: "var(--color-text-muted)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="topic"
                    width={105}
                    tick={{ fill: "var(--color-text-secondary)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(value) => [`${value}%`, "Accuracy"]} />
                  <Bar dataKey="accuracy_percent" name="Accuracy" fill="#38bdf8" radius={[0, 5, 5, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="analytics-empty-chart">Answer quiz questions to compare topics.</p>
          )}
        </article>

        <article className="analytics-card">
          <div className="analytics-card-heading">
            <div>
              <h2>Flashcard mastery</h2>
              <p>Latest review status for each card</p>
            </div>
            <Layers size={19} />
          </div>
          {hasFlashcardReviews ? (
            <div className="analytics-chart analytics-pie-chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={flashcardData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={92}
                    paddingAngle={3}
                  >
                    {flashcardData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="analytics-empty-chart">Review flashcards to see your mastery breakdown.</p>
          )}
        </article>

        <article className="analytics-card weakest-topics-card">
          <div className="analytics-card-heading">
            <div>
              <h2>Topics to review</h2>
              <p>Topics with the lowest quiz and flashcard mastery</p>
            </div>
            <AlertTriangle size={19} />
          </div>
          {analytics.weakest_topics.length ? (
            <ul className="weak-topics-list">
              {analytics.weakest_topics.map((topic) => (
                <li className="weak-topic-item" key={topic.topic}>
                  <div className="weak-topic-heading">
                    <span title={topic.topic}>{topic.topic}</span>
                    <strong>{topic.mastery_percent}%</strong>
                  </div>
                  <div
                    className="weak-topic-track"
                    role="progressbar"
                    aria-label={`${topic.topic} mastery`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={topic.mastery_percent}
                  >
                    <span style={{ width: `${topic.mastery_percent}%` }} />
                  </div>
                  <small>{topic.total} quiz answers and flashcard reviews</small>
                </li>
              ))}
            </ul>
          ) : (
            <p className="analytics-empty-chart">No weak topics yet. Keep practicing to build your analytics.</p>
          )}
        </article>
      </section>
    </div>
  );
}
